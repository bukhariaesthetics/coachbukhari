-- Everyone who fills in their details, whether or not they go on to book a call.
create table leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  phone text not null unique,
  city text not null default '',
  gender text not null default '',
  goal text not null default '',
  experience text not null default '',
  start_when text not null default '',
  notes text not null default '',
  source text not null default '',
  stage text not null default 'new' check (stage in ('new', 'booked', 'contacted', 'client', 'lost')),
  admin_note text not null default '',
  booking_id uuid references bookings (id) on delete set null
);
create index on leads (created_at desc);
alter table leads enable row level security;

-- Bring in everyone who has already booked.
insert into leads (created_at, name, phone, city, gender, goal, experience, start_when, notes, stage, booking_id)
select distinct on (phone) created_at, name, phone, city, gender, goal, experience, start_when, notes,
  case when payment_status = 'approved' then 'client' else 'booked' end, id
from bookings order by phone, created_at desc
on conflict (phone) do nothing;
