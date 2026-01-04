-- RUN THIS IN SUPABASE SQL EDITOR to enable Realtime

-- 1. Enable replication for the orders table
alter publication supabase_realtime add table orders;

-- 2. Verify it's added (Optional, just returns the list)
select * from pg_publication_tables where pubname = 'supabase_realtime';
