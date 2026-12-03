CREATE TABLE public.products (
 id text PRIMARY KEY,
 name text NOT NULL,
 description text,
 price numeric NOT NULL DEFAULT 0,
 category text,
 image_url text,
 size_image_url text,
 parent_id text,
 base_name text,
 variant_label text,
 in_stock boolean NOT NULL DEFAULT true,
 sort_order integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public product catalog" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE TABLE public.product_costs (product_id text PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE, buying_price numeric NOT NULL DEFAULT 0);
GRANT ALL ON public.product_costs TO service_role;
ALTER TABLE public.product_costs ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.storefront_settings (key text PRIMARY KEY, data jsonb NOT NULL DEFAULT '{}'::jsonb);
GRANT SELECT ON public.storefront_settings TO anon, authenticated;
GRANT ALL ON public.storefront_settings TO service_role;
ALTER TABLE public.storefront_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public storefront settings" ON public.storefront_settings FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.products(id,name,description,price,category,image_url,size_image_url,parent_id,base_name,variant_label,in_stock,sort_order)
SELECT p->>'id',p->>'name',p->>'description',COALESCE((p->>'price')::numeric,0),p->>'category',p->>'image',
 (SELECT v->>'image' FROM public.shop_data s CROSS JOIN LATERAL jsonb_array_elements(COALESCE(s.data->'sheetSync'->'variants','[]'::jsonb)) v WHERE s.key='private' AND v->>'label'=p->>'variantLabel' LIMIT 1),
 p->>'parentId',p->>'baseName',p->>'variantLabel',COALESCE((p->>'inStock')::boolean,true),ordinality::integer
FROM public.shop_data c CROSS JOIN LATERAL jsonb_array_elements(COALESCE(c.data->'products','[]'::jsonb)) WITH ORDINALITY AS x(p,ordinality) WHERE c.key='catalog';
INSERT INTO public.product_costs(product_id,buying_price)
SELECT p->>'id',COALESCE((p->>'buyingPrice')::numeric,0) FROM public.shop_data c CROSS JOIN LATERAL jsonb_array_elements(COALESCE(c.data->'products','[]'::jsonb)) p WHERE c.key='catalog';
INSERT INTO public.storefront_settings(key,data)
SELECT 'catalog',jsonb_build_object('site',COALESCE(c.data->'site','{}'::jsonb),'carousel',COALESCE(c.data->'carousel','[]'::jsonb),'coupons',COALESCE(c.data->'coupons','[]'::jsonb),'sizes',COALESCE((SELECT jsonb_agg(jsonb_build_object('label',v->>'label','image',v->>'image')) FROM public.shop_data s CROSS JOIN LATERAL jsonb_array_elements(COALESCE(s.data->'sheetSync'->'variants','[]'::jsonb)) v WHERE s.key='private'),'[]'::jsonb)) FROM public.shop_data c WHERE c.key='catalog';
UPDATE public.shop_data SET data=data-'products' WHERE key='catalog';
COMMENT ON TABLE public.shop_data IS 'Private settings and legacy non-product catalog data; products are stored in public.products.';
CREATE FUNCTION public.apply_product_changes(upserts jsonb, removed_ids text[]) RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 INSERT INTO public.products(id,name,description,price,category,image_url,size_image_url,parent_id,base_name,variant_label,in_stock,sort_order)
 SELECT id,name,description,price,category,image_url,size_image_url,parent_id,base_name,variant_label,in_stock,sort_order FROM jsonb_to_recordset(upserts) AS p(id text,name text,description text,price numeric,category text,image_url text,size_image_url text,parent_id text,base_name text,variant_label text,in_stock boolean,sort_order integer)
 ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,price=EXCLUDED.price,category=EXCLUDED.category,image_url=EXCLUDED.image_url,size_image_url=EXCLUDED.size_image_url,parent_id=EXCLUDED.parent_id,base_name=EXCLUDED.base_name,variant_label=EXCLUDED.variant_label,in_stock=EXCLUDED.in_stock,sort_order=EXCLUDED.sort_order,updated_at=now();
 INSERT INTO public.product_costs(product_id,buying_price) SELECT p->>'id',(p->>'buying_price')::numeric FROM jsonb_array_elements(upserts) p WHERE p->>'buying_price' IS NOT NULL ON CONFLICT(product_id) DO UPDATE SET buying_price=EXCLUDED.buying_price;
 DELETE FROM public.products WHERE id=ANY(removed_ids);
END; $$;
REVOKE ALL ON FUNCTION public.apply_product_changes(jsonb,text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_product_changes(jsonb,text[]) TO service_role;