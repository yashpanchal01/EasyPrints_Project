-- RUN THIS IN SUPABASE SQL EDITOR
-- Add instructions column for storing page ranges or notes
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS instructions text;
