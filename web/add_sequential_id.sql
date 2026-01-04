-- RUN THIS IN SUPABASE SQL EDITOR

-- 1. Create a sequence that cycles from 1 to 999
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq
    START 1
    MINVALUE 1
    MAXVALUE 999
    CYCLE;

-- 2. Add the order_number column with the sequence as default
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_number INTEGER DEFAULT nextval('public.order_number_seq');

-- 3. (Optional) Backfill existing orders
UPDATE public.orders 
SET order_number = nextval('public.order_number_seq') 
WHERE order_number IS NULL;
