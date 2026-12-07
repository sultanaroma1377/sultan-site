CREATE OR REPLACE FUNCTION public.validate_checkout_order() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.customer_accounts;
  i jsonb;
  p public.products;
  items jsonb := '[]';
  subtotal numeric := 0;
  discount numeric := 0;
  cost numeric;
  no text;
  request jsonb := NEW.data;
  qty integer;
BEGIN
  SELECT * INTO c FROM public.customer_accounts WHERE id = NEW.customer_id AND auth_user_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Please sign in'; END IF;
  IF c.username LIKE 'customer-%' THEN RAISE EXCEPTION 'Choose your username first'; END IF;
  IF length(trim(COALESCE(request->>'receiverName',''))) NOT BETWEEN 1 AND 100
    OR COALESCE(request->>'receiverPhone','') !~ '^[+0-9 ()-]{7,20}$'
    OR COALESCE(request#>>'{address,pincode}','') !~ '^[0-9]{6}$'
    OR length(trim(COALESCE(request#>>'{address,line1}',''))) NOT BETWEEN 1 AND 300
    OR length(trim(COALESCE(request#>>'{address,state}',''))) NOT BETWEEN 1 AND 100
    OR length(trim(COALESCE(request#>>'{address,city}',''))) NOT BETWEEN 1 AND 100
    OR lower(trim(COALESCE(request#>>'{address,country}',''))) <> 'india'
  THEN RAISE EXCEPTION 'Enter valid receiver and India delivery address details'; END IF;
  IF COALESCE(request->>'receiverWhatsapp','') <> '' AND request->>'receiverWhatsapp' !~ '^[+0-9 ()-]{7,20}$' THEN
    RAISE EXCEPTION 'Invalid WhatsApp number';
  END IF;

  FOR i IN SELECT value FROM jsonb_array_elements(c.data->'cart') WHERE COALESCE((value->>'savedForLater')::boolean,false) = false LOOP
    qty := (i->>'qty')::integer;
    IF qty NOT BETWEEN 1 AND 999 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
    SELECT * INTO p FROM public.products WHERE id = i->>'productId' AND in_stock;
    IF NOT FOUND THEN RAISE EXCEPTION 'An item is no longer available'; END IF;
    SELECT buying_price INTO cost FROM public.product_costs WHERE product_id = p.id;
    items := items || jsonb_build_array(jsonb_build_object('productId',p.id,'name',p.name,'price',p.price,'qty',qty,'buyingPrice',COALESCE(cost,0)));
    subtotal := subtotal + p.price * qty;
  END LOOP;
  IF jsonb_array_length(items) = 0 THEN RAISE EXCEPTION 'Your cart is empty'; END IF;

  SELECT GREATEST(0,(coupon->>'discount')::numeric) INTO discount
  FROM public.storefront_settings s
  CROSS JOIN LATERAL jsonb_array_elements(COALESCE(s.data->'coupons','[]')) coupon
  WHERE s.key = 'catalog'
    AND lower(trim(coupon->>'code')) = lower(trim(request->>'couponCode'))
    AND subtotal >= (coupon->>'minAmount')::numeric
  LIMIT 1;

  no := 'WS' || lpad(nextval('public.shop_order_number_seq')::text,6,'0');
  NEW.data := jsonb_build_object(
    'id',NEW.id,
    'customerId',c.id,
    'orderNo',no,
    'items',items,
    'total',GREATEST(0,subtotal-COALESCE(discount,0)) + 80,
    'shippingCharge',80,
    'address',jsonb_set(request->'address','{country}','"India"'::jsonb,true),
    'receiverName',trim(request->>'receiverName'),
    'receiverPhone',trim(request->>'receiverPhone'),
    'receiverWhatsapp',request->>'receiverWhatsapp',
    'status','pending',
    'createdAt',floor(extract(epoch FROM now())*1000)
  );
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION public.checkout_order(request jsonb) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.customer_accounts;
  o public.customer_orders;
BEGIN
  SELECT * INTO c FROM public.customer_accounts WHERE auth_user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Please sign in'; END IF;
  INSERT INTO public.customer_orders(customer_id,data) VALUES(c.id,request) RETURNING * INTO o;
  UPDATE public.customer_accounts
  SET data = jsonb_set(
    jsonb_set(c.data,'{cart}',COALESCE((SELECT jsonb_agg(i) FROM jsonb_array_elements(c.data->'cart') i WHERE COALESCE((i->>'savedForLater')::boolean,false)),'[]')),
    '{addresses}',
    CASE WHEN EXISTS(SELECT 1 FROM jsonb_array_elements(c.data->'addresses') a WHERE a->>'id' = request#>>'{address,id}')
      THEN c.data->'addresses'
      ELSE (c.data->'addresses') || jsonb_build_array(o.data->'address')
    END
  )
  WHERE id = c.id;
  RETURN public.safe_customer_order(o.data);
END
$$;