create table if not exists company_settings (
  id int primary key default 1 check (id = 1),
  legal_name text not null,
  trade_name text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  phone text not null,
  email text not null,
  gstin text not null,
  pan text not null,
  invoice_prefix text not null default 'INV',
  grn_prefix text not null default 'GRN',
  sale_prefix text not null default 'SO',
  receipt_prefix text not null default 'RCPT',
  payment_prefix text not null default 'PAY',
  gst_rate numeric(5,2) not null default 0,
  bag_weight_kg numeric(8,2) not null default 50,
  low_stock_kg numeric(14,2) not null default 20000,
  credit_days int not null default 15
);

create table if not exists staff (
  id serial primary key,
  name text not null,
  role text not null check (role in ('admin', 'manager', 'storekeeper', 'accountant', 'viewer')),
  phone text,
  active boolean not null default true
);

create table if not exists godowns (
  id serial primary key,
  code text not null unique,
  name text not null,
  location text not null,
  capacity_kg numeric(14,2) not null,
  active boolean not null default true
);

create table if not exists grades (
  id serial primary key,
  code text not null unique,
  name text not null,
  description text,
  max_moisture numeric(5,2) not null,
  max_foreign_matter numeric(5,2) not null default 2,
  active boolean not null default true
);

create table if not exists suppliers (
  id serial primary key,
  code text not null unique,
  name text not null,
  phone text,
  gstin text,
  address text,
  city text,
  opening_balance numeric(14,2) not null default 0,
  active boolean not null default true
);

create table if not exists customers (
  id serial primary key,
  code text not null unique,
  name text not null,
  phone text,
  gstin text,
  address text,
  city text,
  credit_limit numeric(14,2) not null default 0,
  opening_balance numeric(14,2) not null default 0,
  active boolean not null default true
);

create table if not exists rates (
  id serial primary key,
  grade_id int not null references grades(id),
  kind text not null check (kind in ('purchase', 'sale')),
  rate_per_qtl numeric(12,2) not null,
  effective_from date not null,
  unique (grade_id, kind, effective_from)
);

create table if not exists lots (
  id serial primary key,
  lot_no text not null unique,
  grade_id int not null references grades(id),
  godown_id int not null references godowns(id),
  supplier_id int references suppliers(id),
  received_on date not null,
  moisture_pct numeric(5,2) not null,
  bags_in int not null,
  bag_weight_kg numeric(8,2) not null default 50,
  gross_kg numeric(14,3) not null,
  net_kg numeric(14,3) not null,
  remaining_kg numeric(14,3) not null,
  remaining_bags int not null,
  status text not null default 'available' check (status in ('available', 'hold', 'exhausted', 'rejected')),
  notes text
);

create table if not exists quality_checks (
  id serial primary key,
  lot_id int not null references lots(id),
  checked_on date not null,
  moisture_pct numeric(5,2) not null,
  foreign_matter_pct numeric(5,2) not null default 1.2,
  broken_pct numeric(5,2) not null default 1.5,
  weevil boolean not null default false,
  result text not null check (result in ('pass', 'hold', 'reject')),
  inspector text not null,
  remarks text
);

create table if not exists inwards (
  id serial primary key,
  grn_no text not null unique,
  inward_date date not null,
  supplier_id int not null references suppliers(id),
  vehicle_no text,
  driver_name text,
  godown_id int not null references godowns(id),
  grade_id int not null references grades(id),
  bags int not null,
  bag_weight_kg numeric(8,2) not null,
  gross_kg numeric(14,3) not null,
  net_kg numeric(14,3) not null,
  moisture_pct numeric(5,2) not null,
  rate_per_qtl numeric(12,2) not null,
  amount numeric(14,2) not null,
  lot_id int references lots(id),
  quality_result text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists sales (
  id serial primary key,
  sale_no text not null unique,
  sale_date date not null,
  customer_id int not null references customers(id),
  vehicle_no text,
  status text not null default 'confirmed' check (status in ('draft', 'confirmed', 'cancelled')),
  subtotal numeric(14,2) not null,
  gst_amount numeric(14,2) not null,
  total numeric(14,2) not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists sale_lines (
  id serial primary key,
  sale_id int not null references sales(id) on delete cascade,
  lot_id int not null references lots(id),
  grade_id int not null references grades(id),
  godown_id int not null references godowns(id),
  bags int not null,
  net_kg numeric(14,3) not null,
  rate_per_qtl numeric(12,2) not null,
  amount numeric(14,2) not null
);

create table if not exists invoices (
  id serial primary key,
  invoice_no text not null unique,
  sale_id int not null unique references sales(id),
  invoice_date date not null,
  customer_id int not null references customers(id),
  subtotal numeric(14,2) not null,
  gst_rate numeric(5,2) not null,
  gst_amount numeric(14,2) not null,
  total numeric(14,2) not null,
  paid_amount numeric(14,2) not null default 0,
  due_amount numeric(14,2) not null,
  status text not null check (status in ('unpaid', 'partial', 'paid', 'cancelled')),
  due_date date not null
);

create table if not exists payments (
  id serial primary key,
  payment_no text not null unique,
  payment_date date not null,
  party_type text not null check (party_type in ('customer', 'supplier')),
  customer_id int references customers(id),
  supplier_id int references suppliers(id),
  invoice_id int references invoices(id),
  inward_id int references inwards(id),
  amount numeric(14,2) not null,
  mode text not null check (mode in ('cash', 'upi', 'neft', 'cheque', 'rtgs')),
  reference text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists stock_ledger (
  id serial primary key,
  txn_date date not null,
  lot_id int not null references lots(id),
  godown_id int not null references godowns(id),
  grade_id int not null references grades(id),
  txn_type text not null check (txn_type in ('inward', 'outward', 'adjust')),
  ref_type text not null,
  ref_no text not null,
  bags_in int not null default 0,
  bags_out int not null default 0,
  kg_in numeric(14,3) not null default 0,
  kg_out numeric(14,3) not null default 0,
  balance_kg numeric(14,3) not null,
  created_at timestamptz not null default now()
);

create table if not exists doc_sequences (
  name text primary key,
  last_value int not null default 0
);

create table if not exists audit_log (
  id serial primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  detail text
);

create index if not exists idx_lots_status on lots(status);
create index if not exists idx_lots_grade on lots(grade_id);
create index if not exists idx_lots_godown on lots(godown_id);
create index if not exists idx_ledger_date on stock_ledger(txn_date);
create index if not exists idx_invoices_status on invoices(status);
create index if not exists idx_sales_date on sales(sale_date);
create index if not exists idx_inwards_date on inwards(inward_date);
