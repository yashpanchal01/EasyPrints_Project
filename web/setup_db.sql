-- RUN THIS IN SUPABASE SQL EDITOR

-- 1. Create a Bucket for Files
insert into storage.buckets (id, name, public)
values ('prints', 'prints', true);

-- 2. Allow public access to 'prints' bucket
create policy "Public Access"
  on storage.objects for insert
  with check ( bucket_id = 'prints' );
  
create policy "Public Read"
  on storage.objects for select
  using ( bucket_id = 'prints' );

-- 3. Create Orders Table
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  file_url text not null,
  file_name text not null,
  color_mode text not null, -- 'bw' or 'color'
  print_type text not null, -- 'single' or 'double'
  copies integer not null default 1,
  total_amount numeric not null,
  status text not null default 'pending', -- pending, printing, ready, completed
  payment_utr text,
  student_phone text not null
);

-- 4. Enable RLS
alter table public.orders enable row level security;

-- 5. Allow anyone to insert orders (Guest Checkout)
create policy "Enable insert for everyone"
on public.orders for insert
to anon
with check (true);

-- 6. Allow read for everyone (Simplicity for MVP Dashboard)
create policy "Enable read for everyone"
on public.orders for select
using (true);

-- 7. Allow update for everyone (Simplicity for Shopkeeper Update without Auth flow yet)
-- WARNING: This allows anyone to update status. Secure this later.
create policy "Enable update for everyone"
on public.orders for update
using (true);
