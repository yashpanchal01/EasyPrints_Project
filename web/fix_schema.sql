-- RUN THIS IN SUPABASE SQL EDITOR TO FIX EVERYTHING
-- This will safely verify and add any missing columns

-- 1. Ensure 'short_id' exists (for the A7X9 codes)
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS short_id text;

-- 2. Ensure sequence exists (for 1, 2, 3...)
CREATE SEQUENCE IF NOT EXISTS public.order_number_seq 
START 1 MINVALUE 1 MAXVALUE 999 CYCLE;

-- 3. Ensure 'order_number' exists and uses the sequence
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS order_number INTEGER DEFAULT nextval('public.order_number_seq');

-- 4. Fill in any blanks
UPDATE public.orders SET short_id = 'OLD' WHERE short_id IS NULL;
UPDATE public.orders SET order_number = nextval('public.order_number_seq') WHERE order_number IS NULL;
