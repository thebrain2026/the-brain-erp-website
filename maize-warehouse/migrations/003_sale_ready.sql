alter table company_settings add column if not exists hsn text not null default '10059000';
alter table company_settings add column if not exists place_of_supply text not null default 'West Bengal';
alter table company_settings add column if not exists bank_name text not null default '';
alter table company_settings add column if not exists bank_account text not null default '';
alter table company_settings add column if not exists ifsc text not null default '';

alter table staff add column if not exists email text;
alter table customers add column if not exists credit_days int;
alter table inwards add column if not exists weighbridge_gross_kg numeric(14,3);
alter table inwards add column if not exists weighbridge_tare_kg numeric(14,3);
alter table inwards add column if not exists cancelled boolean not null default false;
alter table payments add column if not exists cancelled boolean not null default false;

alter table lots drop constraint if exists lots_status_check;
alter table lots add constraint lots_status_check check (status in ('available', 'hold', 'exhausted', 'rejected', 'cancelled'));

alter table stock_ledger drop constraint if exists stock_ledger_txn_type_check;
alter table stock_ledger add constraint stock_ledger_txn_type_check check (txn_type in ('inward', 'outward', 'adjust', 'transfer'));

create table if not exists stock_transfers (
  id serial primary key,
  transfer_no text not null unique,
  transfer_date date not null,
  lot_id int not null references lots(id),
  from_godown_id int not null references godowns(id),
  to_godown_id int not null references godowns(id),
  bags int not null,
  net_kg numeric(14,3) not null,
  notes text,
  cancelled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists stock_adjustments (
  id serial primary key,
  adjust_no text not null unique,
  adjust_date date not null,
  lot_id int not null references lots(id),
  bags_delta int not null,
  kg_delta numeric(14,3) not null,
  reason text not null,
  created_at timestamptz not null default now()
);

update company_settings set
  bank_name = case when bank_name = '' then 'State Bank of India, Burdwan' else bank_name end,
  bank_account = case when bank_account = '' then '44102026001' else bank_account end,
  ifsc = case when ifsc = '' then 'SBIN0004410' else ifsc end
where id = 1;

update staff set email = 'dev@example.com' where name = 'Warehouse Desk' and email is null;
update staff set email = 'rina.das@annapurnamaize.example' where name = 'Rina Das' and email is null;
update staff set email = 'suman.ghosh@annapurnamaize.example' where name = 'Suman Ghosh' and email is null;
update staff set email = 'priya.sen@annapurnamaize.example' where name = 'Priya Sen' and email is null;
update staff set email = 'amit.roy@annapurnamaize.example' where name = 'Amit Roy' and email is null;

insert into doc_sequences (name, last_value) values ('TRF', 0), ('ADJ', 0)
on conflict (name) do nothing;
