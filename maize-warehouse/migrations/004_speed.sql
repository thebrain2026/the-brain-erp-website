create index if not exists idx_staff_email_lower on staff (lower(email));
create index if not exists idx_rates_lookup on rates (grade_id, kind, effective_from desc);
create index if not exists idx_inwards_cancelled_date on inwards (cancelled, inward_date);
create index if not exists idx_payments_cancelled on payments (cancelled);
