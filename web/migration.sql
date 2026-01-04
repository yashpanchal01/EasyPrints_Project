-- RUN THIS IN SUPABASE SQL EDITOR

-- 1. Add new columns to orders table
alter table public.orders 
add column if not exists payment_status text default 'unpaid',
add column if not exists total_pages integer default 1;

-- 2. Update existing rows (optional, safe)
update public.orders 
set payment_status = 'unpaid' 
where payment_status is null;

update public.orders 
set total_pages = copies
where total_pages is null;
