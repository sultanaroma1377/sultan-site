CREATE OR REPLACE FUNCTION public.validate_checkout_order()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.customer_accounts; i jsonb; p public.products;
  items jsonb := '[]'; subtotal numeric := 0; discount numeric := 0;
  applied_coupon jsonb; cost numeric; no text; request jsonb := NEW.data; qty integer;
  pay boolean := false; fee numeric := 0; payment_id text;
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
  IF COALESCE(request->>'receiverWhatsapp','') <> '' AND request->>'receiverWhatsapp' !~ '^[+0-9 ()-]{7,20}$' THEN RAISE EXCEPTION 'Invalid WhatsApp number'; END IF;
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
  SELECT coupon INTO applied_coupon
  FROM public.storefront_settings s
  CROSS JOIN LATERAL jsonb_array_elements(COALESCE(s.data->'coupons','[]')) coupon
  WHERE s.key = 'catalog'
    AND trim(COALESCE(request->>'couponCode','')) <> ''
    AND lower(trim(coupon->>'code')) = lower(trim(request->>'couponCode'))
    AND subtotal >= (coupon->>'minAmount')::numeric LIMIT 1;
  IF applied_coupon IS NOT NULL THEN
    discount := LEAST(subtotal, CASE WHEN applied_coupon->>'kind' = 'percent'
      THEN round(subtotal * LEAST(100,GREATEST(0,(applied_coupon->>'discount')::numeric)) / 100)
      ELSE GREATEST(0,(applied_coupon->>'discount')::numeric) END);
  END IF;
  -- Razorpay popup payments: mirrors razorpayOn() and gatewayFee() in src/lib/checkout-rules.ts.
  SELECT COALESCE(s.data#>>'{site,razorpayEnabled}','') = 'true'
  INTO pay FROM public.storefront_settings s WHERE s.key = 'catalog';
  pay := COALESCE(pay,false);
  IF pay THEN
    fee := round(subtotal * 0.0236, 2);
    payment_id := trim(COALESCE(request->>'razorpayPaymentId',''));
    IF payment_id !~ '^pay_[A-Za-z0-9]{6,40}$' THEN RAISE EXCEPTION 'Payment was not completed'; END IF;
    IF EXISTS(SELECT 1 FROM public.customer_orders o WHERE o.data->>'paymentId' = payment_id) THEN RAISE EXCEPTION 'This payment is already used for another order'; END IF;
  END IF;
  no := 'WS' || lpad(nextval('public.shop_order_number_seq')::text,6,'0');
  NEW.data := jsonb_build_object(
    'id',NEW.id,'customerId',c.id,'orderNo',no,'items',items,
    'subtotal',subtotal,'discountAmount',discount,
    'total',GREATEST(0,subtotal-discount) + 80 + fee,'shippingCharge',80,
    'address',jsonb_set(request->'address','{country}','"India"'::jsonb,true),
    'receiverName',trim(request->>'receiverName'),'receiverPhone',trim(request->>'receiverPhone'),
    'receiverWhatsapp',request->>'receiverWhatsapp','status','pending','createdAt',floor(extract(epoch FROM now())*1000)
  ) || CASE WHEN applied_coupon IS NOT NULL THEN jsonb_build_object('coupon',jsonb_build_object(
    'code',trim(applied_coupon->>'code'),
    'kind',CASE WHEN applied_coupon->>'kind' = 'percent' THEN 'percent' ELSE 'amount' END,
    'value',GREATEST(0,(applied_coupon->>'discount')::numeric)
  )) ELSE '{}'::jsonb END
    || CASE WHEN pay THEN jsonb_build_object('gatewayFee',fee,'paymentStatus','paid','paymentId',payment_id) ELSE '{}'::jsonb END;
  RETURN NEW;
END
$$;
CREATE UNIQUE INDEX IF NOT EXISTS customer_orders_payment_unique ON public.customer_orders((data->>'paymentId')) WHERE data->>'paymentId' IS NOT NULL;
