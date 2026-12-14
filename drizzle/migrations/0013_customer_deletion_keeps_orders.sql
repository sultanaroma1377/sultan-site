ALTER TABLE public.customer_orders ALTER COLUMN customer_id DROP NOT NULL;
ALTER TABLE public.customer_orders DROP CONSTRAINT customer_orders_customer_id_fkey;
ALTER TABLE public.customer_orders ADD CONSTRAINT customer_orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customer_accounts(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS customer_orders_customer_id_idx ON public.customer_orders (customer_id);