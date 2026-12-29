-- Extra details asked on the booking form.
alter table leads add column age text not null default '', add column weight_kg text not null default '',
  add column train_at text not null default '', add column plan_interest text not null default '';
alter table bookings add column age text not null default '', add column weight_kg text not null default '',
  add column train_at text not null default '', add column plan_interest text not null default '';
