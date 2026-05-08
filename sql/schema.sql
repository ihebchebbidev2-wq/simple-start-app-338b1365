-- ============================================================================
-- HamaElectroSat — Future Supabase / Postgres schema
-- ============================================================================
-- This file is a reference schema for when you migrate the frontend-only
-- admin to a real backend (Lovable Cloud / Supabase).
-- It is NOT executed by the app today.
-- ============================================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. ROLES (admin / customer)
-- ============================================================================
do $$ begin
  create type public.app_role as enum ('admin', 'customer');
exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

create policy "Users can view their own roles"
  on public.user_roles for select to authenticated
  using (auth.uid() = user_id);

create policy "Admins can manage roles"
  on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 2. PROFILES (optional customer profile data)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id);
create policy "Admins read all profiles" on public.profiles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 3. CATEGORIES
-- ============================================================================
create table if not exists public.hamasat_categories (
  id text primary key, -- 'iptv', 'bein', 'android'
  name_fr text not null,
  name_ar text not null,
  name_en text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.hamasat_categories enable row level security;
create policy "Anyone reads categories" on public.hamasat_categories for select using (true);
create policy "Admins manage categories" on public.hamasat_categories for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

insert into public.hamasat_categories (id, name_fr, name_ar, name_en, sort_order) values
  ('iptv',    'Abonnements IPTV', 'اشتراكات IPTV',   'IPTV Subscriptions', 1),
  ('bein',    'Pack beIN Sports', 'باقة beIN Sports','beIN Sports Packs',  2),
  ('android', 'Box Android TV',   'بوكس أندرويد TV', 'Android TV Boxes',   3)
on conflict (id) do nothing;

-- ============================================================================
-- 4. PRODUCTS (multilingual, multi-image, TND prices)
-- ============================================================================
do $$ begin
  create type public.product_badge as enum ('new', 'bestseller', 'promo');
exception when duplicate_object then null; end $$;

create table if not exists public.hamasat_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  category_id text not null references public.hamasat_categories(id),

  -- Multilingual
  name_fr text not null,
  name_ar text not null,
  name_en text not null,
  short_desc_fr text,
  short_desc_ar text,
  short_desc_en text,
  description_fr text,
  description_ar text,
  description_en text,

  -- Pricing (TND, supports millimes via numeric(10,3))
  price numeric(10,3) not null check (price >= 0),
  old_price numeric(10,3) check (old_price is null or old_price >= 0),

  -- Inventory & display
  in_stock boolean not null default true,
  stock_qty int,                       -- optional precise count
  badge public.product_badge,
  rating numeric(2,1) not null default 4.5 check (rating between 0 and 5),
  sort_order int not null default 0,
  is_published boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.hamasat_products (category_id);
create index if not exists products_published_idx on public.hamasat_products (is_published);

alter table public.hamasat_products enable row level security;
create policy "Anyone reads published products" on public.hamasat_products
  for select using (is_published = true or public.has_role(auth.uid(), 'admin'));
create policy "Admins manage products" on public.hamasat_products for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 5. PRODUCT IMAGES (multi-image with order, main = position 0)
-- ============================================================================
create table if not exists public.hamasat_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.hamasat_products(id) on delete cascade,
  url text not null,                  -- public URL from storage bucket
  storage_path text,                  -- key in storage bucket (for delete)
  alt_text text,
  position int not null default 0,    -- 0 = main image
  created_at timestamptz not null default now()
);
create index if not exists product_images_product_idx on public.hamasat_product_images (product_id, position);

alter table public.hamasat_product_images enable row level security;
create policy "Anyone reads product images" on public.hamasat_product_images for select using (true);
create policy "Admins manage product images" on public.hamasat_product_images for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 6. PRODUCT SPECS (key/value pairs, multilingual)
-- ============================================================================
create table if not exists public.hamasat_product_specs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.hamasat_products(id) on delete cascade,
  position int not null default 0,
  key_fr text not null, key_ar text not null, key_en text not null,
  value_fr text not null, value_ar text not null, value_en text not null
);
create index if not exists product_specs_product_idx on public.hamasat_product_specs (product_id, position);

alter table public.hamasat_product_specs enable row level security;
create policy "Anyone reads product specs" on public.hamasat_product_specs for select using (true);
create policy "Admins manage product specs" on public.hamasat_product_specs for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 7. ORDERS
-- ============================================================================
do $$ begin
  create type public.order_status as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cod', 'flouci');
exception when duplicate_object then null; end $$;

create table if not exists public.hamasat_orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,  -- human-friendly e.g. ES-XXXXX
  user_id uuid references auth.users(id) on delete set null, -- null for guest checkout

  -- Customer snapshot (kept on order, even if profile changes)
  customer_full_name text not null,
  customer_email text not null,
  customer_phone text not null,

  -- Shipping address snapshot
  shipping_address text not null,
  shipping_city text not null,
  shipping_governorate text not null,
  shipping_postal text not null,
  shipping_notes text,

  payment_method public.payment_method not null default 'cod',
  status public.order_status not null default 'pending',

  -- Money (TND)
  subtotal numeric(10,3) not null,
  shipping_cost numeric(10,3) not null default 0,
  total numeric(10,3) not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.hamasat_orders (user_id);
create index if not exists orders_status_idx on public.hamasat_orders (status);
create index if not exists orders_created_idx on public.hamasat_orders (created_at desc);

alter table public.hamasat_orders enable row level security;
create policy "Customers see their own orders" on public.hamasat_orders
  for select to authenticated using (auth.uid() = user_id);
create policy "Customers create their own orders" on public.hamasat_orders
  for insert to authenticated with check (auth.uid() = user_id);
create policy "Admins see all orders" on public.hamasat_orders
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update hamasat_orders" on public.hamasat_orders
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete orders" on public.hamasat_orders
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 8. ORDER ITEMS (snapshot of price & name at purchase time)
-- ============================================================================
create table if not exists public.hamasat_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.hamasat_orders(id) on delete cascade,
  product_id uuid references public.hamasat_products(id) on delete set null,
  product_name text not null,         -- snapshot
  product_image text,                 -- snapshot
  unit_price numeric(10,3) not null,  -- TND, snapshot
  quantity int not null check (quantity > 0),
  line_total numeric(10,3) generated always as (unit_price * quantity) stored
);
create index if not exists order_items_order_idx on public.hamasat_order_items (order_id);

alter table public.hamasat_order_items enable row level security;
create policy "Customers read their own order items" on public.hamasat_order_items
  for select to authenticated using (
    exists (select 1 from public.hamasat_orders o where o.id = order_id and o.user_id = auth.uid())
  );
create policy "Customers insert items into their orders" on public.hamasat_order_items
  for insert to authenticated with check (
    exists (select 1 from public.hamasat_orders o where o.id = order_id and o.user_id = auth.uid())
  );
create policy "Admins manage all order items" on public.hamasat_order_items for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 9. CONTACT MESSAGES (from /contact form)
-- ============================================================================
create table if not exists public.hamasat_contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.hamasat_contact_messages enable row level security;
create policy "Anyone can submit contact messages" on public.hamasat_contact_messages
  for insert with check (true);
create policy "Admins read all messages" on public.hamasat_contact_messages
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins update messages" on public.hamasat_contact_messages
  for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete messages" on public.hamasat_contact_messages
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 10. SETTINGS (single-row store / key-value)
-- ============================================================================
create table if not exists public.hamasat_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.hamasat_settings enable row level security;
create policy "Anyone reads public settings" on public.hamasat_settings for select using (true);
create policy "Admins manage settings" on public.hamasat_settings for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

insert into public.hamasat_settings (key, value) values
  ('shipping', '{"flat_rate_tnd": 8, "free_threshold_tnd": 200}'::jsonb),
  ('store',    '{"name": "HamaElectroSat", "currency": "TND", "country": "TN"}'::jsonb)
on conflict (key) do nothing;

-- ============================================================================
-- 11. STORAGE BUCKETS (run after enabling Lovable Cloud)
-- ============================================================================
-- Public bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Public read, admin write
create policy "Public read product images"
  on storage.objects for select using (bucket_id = 'product-images');
create policy "Admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

-- ============================================================================
-- 12. updated_at triggers
-- ============================================================================
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists products_touch on public.hamasat_products;
create trigger products_touch before update on public.hamasat_products
  for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch on public.hamasat_orders;
create trigger orders_touch before update on public.hamasat_orders
  for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ============================================================================
-- DONE
-- ============================================================================
