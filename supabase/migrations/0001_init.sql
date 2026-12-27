-- All access goes through the Next.js server with the secret key.
-- RLS is on with no policies, so public keys can read and write nothing.

create table settings (
  id int primary key default 1 check (id = 1),
  video_url text not null default '',
  whatsapp text not null default '',
  instagram_url text not null default '',
  meta_pixel_id text not null default '',
  coach_bio text not null default '',
  call_minutes int not null default 30 check (call_minutes between 10 and 180),
  notice_hours int not null default 12 check (notice_hours between 0 and 168),
  days_ahead int not null default 14 check (days_ahead between 1 and 60),
  bank_details text not null default '',
  jazzcash_details text not null default '',
  easypaisa_details text not null default ''
);
insert into settings (id) values (1);

-- 0 = Sunday. Minutes since midnight, Pakistan time.
create table weekly_hours (
  weekday int primary key check (weekday between 0 and 6),
  start_min int not null check (start_min between 0 and 1439),
  end_min int not null check (end_min between 1 and 1440),
  check (end_min > start_min)
);

create table blocked_dates (day date primary key);

create table packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  summary text not null default '',
  duration text not null default '',
  price_pkr int check (price_pkr > 0),
  features text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default false,
  sort int not null default 0
);
insert into packages (name, summary, features, sort) values
  ('Package 1', 'Draft: edit the name, price and details, then publish.', '{}', 1),
  ('Package 2', 'Draft: edit the name, price and details, then publish.', '{}', 2),
  ('Package 3', 'Draft: edit the name, price and details, then publish.', '{}', 3);

create table results (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  quote text not null,
  outcome text not null default '',
  created_at timestamptz not null default now()
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'booked'
    check (status in ('booked', 'completed', 'no_show', 'cancelled')),
  name text not null,
  phone text not null,
  city text not null,
  gender text not null,
  goal text not null,
  experience text not null,
  start_when text not null,
  notes text not null default '',
  package_id uuid references packages (id) on delete set null,
  -- Price is copied when the payment link is made, so later price edits don't change it.
  package_name text,
  amount_pkr int,
  payment_status text not null default 'none'
    check (payment_status in ('none', 'requested', 'submitted', 'approved', 'rejected')),
  proof_path text,
  check (ends_at > starts_at),
  -- The real guard against double booking, even if two people submit at once.
  constraint no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&)
    where (status <> 'cancelled')
);
create index on bookings (phone);

-- Rate limiting for login, booking and uploads. Keys hold a hashed IP, never the raw one.
create table attempts (
  id bigint generated always as identity primary key,
  key text not null,
  created_at timestamptz not null default now()
);
create index on attempts (key, created_at);

alter table settings enable row level security;
alter table weekly_hours enable row level security;
alter table blocked_dates enable row level security;
alter table packages enable row level security;
alter table results enable row level security;
alter table bookings enable row level security;
alter table attempts enable row level security;
grant all on settings, weekly_hours, blocked_dates, packages, results, bookings, attempts to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 4194304,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
