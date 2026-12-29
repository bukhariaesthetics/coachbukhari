-- Fields for the long-form sales page.
alter table settings
  add column coach_name text not null default 'Coach Bukhari',
  add column coach_quote text not null default '',
  add column coach_photo text not null default '',
  add column hero_badge text not null default '',
  add column spots_total int not null default 0 check (spots_total between 0 and 999),
  add column spots_left int not null default 0 check (spots_left between 0 and 999),
  add column ig_name text not null default '',
  add column ig_posts text not null default '',
  add column ig_followers text not null default '',
  add column ig_following text not null default '';

alter table results
  add column stat text not null default '',
  add column photo_path text not null default '';

alter table packages add column outcomes text[] not null default '{}';

-- Public images shown on the site (coach photo, client results). Payment proofs stay private.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
