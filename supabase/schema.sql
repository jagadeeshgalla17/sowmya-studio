-- ============================================================================
-- Digital Print & Photo Studio — Supabase PostgreSQL & Storage Setup
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. SEQUENCE FOR WALK-IN TOKEN NUMBERS (e.g., SHOP-401, SHOP-402...)
create sequence if not exists public.walkin_token_seq start with 401 increment by 1;

-- 2. ADMIN CHECK HELPER (Strictly restricted to sowmya@studio.com)
create or replace function public.is_studio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'sowmya@studio.com';
$$;

-- 3. PRINT ORDERS TABLE
drop table if exists public.print_orders cascade;

create table public.print_orders (
  id uuid primary key default gen_random_uuid(),
  order_type text not null check (order_type in ('online', 'in_shop')),
  token_number text unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text,
  phone text,
  service_category text not null check (
    service_category in (
      'Xerox & Document Printing',
      'Lamination',
      'Instant Counter Print / Quick Drop',
      'WhatsApp Printing',
      'PVC Card Printing',
      'Custom Photo Frames',
      'Mug Printing',
      'T-Shirt Printing'
    )
  ),
  instructions text,
  file_paths jsonb not null default '[]'::jsonb,
  total_size_bytes bigint not null default 0 check (total_size_bytes >= 0 and total_size_bytes <= 52428800),
  status text not null default 'Pending' check (status in ('Pending', 'Processing', 'Printing', 'Done')),
  created_at timestamptz not null default now()
);

create index idx_print_orders_created_at on public.print_orders (created_at desc);
create index idx_print_orders_order_type on public.print_orders (order_type);
create index idx_print_orders_user_id on public.print_orders (user_id);

alter table public.print_orders enable row level security;

-- 4. RLS POLICIES FOR `print_orders`
-- Logged-in customers can view ONLY their own online orders; sowmya@studio.com can view ALL orders
create policy "Customers view own orders and admin views all"
  on public.print_orders for select
  to authenticated
  using (
    auth.uid() = user_id
    or public.is_studio_admin()
  );

-- Logged-in customers can insert their own online orders
create policy "Logged-in customers can submit online orders"
  on public.print_orders for insert
  to authenticated
  with check (
    order_type = 'online'
    and auth.uid() = user_id
    and total_size_bytes <= 52428800
    and status = 'Pending'
  );

-- Only sowmya@studio.com can update order status
create policy "Only admin can update print orders"
  on public.print_orders for update
  to authenticated
  using (public.is_studio_admin())
  with check (public.is_studio_admin());

-- Only sowmya@studio.com can delete orders
create policy "Only admin can delete print orders"
  on public.print_orders for delete
  to authenticated
  using (public.is_studio_admin());

-- Helper RPC to generate next walk-in token (called by server API using service role)
create or replace function public.next_walkin_token()
returns text
language sql
security definer
as $$
  select 'SHOP-' || nextval('public.walkin_token_seq')::text;
$$;

-- 5. PRIVATE SUPABASE STORAGE BUCKET (`print-orders`)
-- 50 MB (52,428,800 bytes) per-file limit, private bucket (public = false)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'print-orders',
  'print-orders',
  false,
  52428800,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/vnd.adobe.photoshop',
    'application/x-photoshop',
    'application/photoshop',
    'application/psd',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 52428800;

-- Storage RLS Policies for `print-orders`:
-- Note: Unauthenticated /quick-print customers upload via server-generated Signed Upload URLs,
-- so anon users have ZERO direct bucket write/read access!
drop policy if exists "Public can upload raw files to print-orders" on storage.objects;
drop policy if exists "Only authenticated admins can view print-orders files" on storage.objects;
drop policy if exists "Only authenticated admins can delete print-orders files" on storage.objects;
drop policy if exists "Logged-in customers upload to own folder" on storage.objects;
drop policy if exists "Admin views all print-orders files" on storage.objects;
drop policy if exists "Admin deletes print-orders files" on storage.objects;

-- Logged-in customers can upload raw files only into their own `<user_id>/...` folder
create policy "Logged-in customers upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'print-orders'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Only sowmya@studio.com can view/download files from print-orders
create policy "Admin views all print-orders files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'print-orders'
    and public.is_studio_admin()
  );

-- Only sowmya@studio.com can delete files from print-orders
create policy "Admin deletes print-orders files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'print-orders'
    and public.is_studio_admin()
  );
