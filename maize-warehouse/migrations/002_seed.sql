insert into company_settings (
  id, legal_name, trade_name, address, city, state, pincode, phone, email, gstin, pan,
  invoice_prefix, grn_prefix, sale_prefix, receipt_prefix, payment_prefix,
  gst_rate, bag_weight_kg, low_stock_kg, credit_days
) values (
  1,
  'Annapurna Maize Warehouse',
  'Annapurna Maize',
  'Memari Road, Godown Complex',
  'Burdwan',
  'West Bengal',
  '713101',
  '0342-256-4410',
  'accounts@annapurnamaize.example',
  '19AABCA4410M1Z8',
  'AABCA4410M',
  'INV', 'GRN', 'SO', 'RCPT', 'PAY',
  0, 50, 20000, 15
);

insert into staff (name, role, phone) values
  ('Warehouse Desk', 'admin', '0342-256-4410'),
  ('Rina Das', 'manager', '98301-44101'),
  ('Suman Ghosh', 'storekeeper', '98301-44102'),
  ('Priya Sen', 'accountant', '98301-44103'),
  ('Amit Roy', 'viewer', '98301-44104');

insert into godowns (code, name, location, capacity_kg) values
  ('GDN-A', 'Main Shed', 'Yard 1, Memari Road', 400000),
  ('GDN-B', 'East Godown', 'Yard 2, Memari Road', 250000),
  ('GDN-C', 'Covered Yard', 'North gate, Memari Road', 150000);

insert into grades (code, name, description, max_moisture, max_foreign_matter) values
  ('FAQ', 'FAQ Maize', 'Fair average quality yellow maize for trade and feed', 14.00, 2.00),
  ('GRA', 'Grade A', 'Clean bold grain, low moisture, premium buyers', 12.00, 1.20),
  ('BLD', 'Bold Maize', 'Bold kernels preferred by starch and snack units', 13.00, 1.50),
  ('FED', 'Feed Grade', 'Feed mills and poultry farms, wider moisture band', 16.00, 3.00);

insert into suppliers (code, name, phone, gstin, address, city, opening_balance) values
  ('SUP-01', 'Karim Traders', '97321-11001', '19AAGCK1101P1Z2', 'Katwa Road', 'Burdwan', 0),
  ('SUP-02', 'Mondal Agro', '97321-11002', '19AAGCM1102Q1Z3', 'Kalna Bazar', 'Purba Bardhaman', 18500),
  ('SUP-03', 'Haque and Sons', '97321-11003', '19AAGCH1103R1Z4', 'Lalgola Mandi', 'Murshidabad', 0),
  ('SUP-04', 'Saha Grain House', '97321-11004', '19AAGCS1104S1Z5', 'Krishnanagar', 'Nadia', 9200),
  ('SUP-05', 'Pal Farmers Collective', '97321-11005', null, 'Memari Haat', 'Burdwan', 0);

insert into customers (code, name, phone, gstin, address, city, credit_limit, opening_balance) values
  ('CUS-01', 'Durgapur Feeds Pvt Ltd', '98310-22001', '19AABCD2201T1Z1', 'Durgapur Industrial Area', 'Durgapur', 800000, 0),
  ('CUS-02', 'Asansol Poultry Farm', '98310-22002', '19AABCA2202U1Z2', 'Burnpur Road', 'Asansol', 400000, 12500),
  ('CUS-03', 'Kolkata Grain Company', '98310-22003', '19AABCK2203V1Z3', 'Posta Market', 'Kolkata', 1200000, 0),
  ('CUS-04', 'Memari Cattle Feed', '98310-22004', '19AABCM2204W1Z4', 'Memari Station Road', 'Burdwan', 300000, 0),
  ('CUS-05', 'Nadia Starch Works', '98310-22005', '19AABCN2205X1Z5', 'Ranaghat', 'Nadia', 600000, 0),
  ('CUS-06', 'Howrah Snack Foods', '98310-22006', '19AABCH2206Y1Z6', 'Liluah', 'Howrah', 350000, 4800);

insert into rates (grade_id, kind, rate_per_qtl, effective_from) values
  (1, 'purchase', 2290, '2026-12-01'),
  (2, 'purchase', 2450, '2026-12-01'),
  (3, 'purchase', 2360, '2026-12-01'),
  (4, 'purchase', 1990, '2026-12-01'),
  (1, 'sale', 2530, '2026-12-01'),
  (2, 'sale', 2680, '2026-12-01'),
  (3, 'sale', 2580, '2026-12-01'),
  (4, 'sale', 2180, '2026-12-01'),
  (1, 'sale', 2540, '2027-01-01'),
  (2, 'sale', 2695, '2027-01-01'),
  (3, 'sale', 2590, '2027-01-01'),
  (4, 'sale', 2190, '2027-01-01');

insert into lots (
  lot_no, grade_id, godown_id, supplier_id, received_on, moisture_pct,
  bags_in, bag_weight_kg, gross_kg, net_kg, remaining_kg, remaining_bags, status, notes
) values
  ('L-2612-01', 1, 1, 1, '2026-12-12', 13.20, 800, 50, 40000, 40000, 30000, 600, 'available', 'FAQ yellow, dry lot'),
  ('L-2612-02', 2, 1, 2, '2026-12-14', 11.40, 600, 50, 30000, 30000, 22500, 450, 'available', 'Premium Grade A'),
  ('L-2612-03', 3, 2, 3, '2026-12-16', 12.10, 500, 50, 25000, 25000, 16000, 320, 'available', 'Bold kernels'),
  ('L-2612-04', 4, 2, 4, '2026-12-18', 14.80, 700, 50, 35000, 35000, 24000, 480, 'available', 'Feed mill lot'),
  ('L-2612-05', 1, 1, 1, '2026-12-22', 13.50, 400, 50, 20000, 20000, 14000, 280, 'available', 'Second FAQ arrival'),
  ('L-2612-06', 2, 3, 5, '2026-12-26', 13.10, 300, 50, 15000, 15000, 15000, 300, 'hold', 'Moisture above Grade A limit'),
  ('L-2612-07', 1, 2, 2, '2026-12-28', 13.00, 500, 50, 25000, 25000, 25000, 500, 'available', 'FAQ from Kalna'),
  ('L-2612-08', 4, 3, 3, '2026-12-30', 15.20, 200, 50, 10000, 10000, 10000, 200, 'available', 'Small feed lot');

insert into quality_checks (lot_id, checked_on, moisture_pct, foreign_matter_pct, broken_pct, weevil, result, inspector, remarks) values
  (1, '2026-12-12', 13.20, 1.40, 1.80, false, 'pass', 'Suman Ghosh', 'Within FAQ limits'),
  (2, '2026-12-14', 11.40, 0.80, 1.10, false, 'pass', 'Suman Ghosh', 'Premium sample'),
  (3, '2026-12-16', 12.10, 1.10, 1.40, false, 'pass', 'Suman Ghosh', 'Bold and clean'),
  (4, '2026-12-18', 14.80, 2.10, 2.40, false, 'pass', 'Rina Das', 'Fit for feed'),
  (5, '2026-12-22', 13.50, 1.50, 1.70, false, 'pass', 'Suman Ghosh', 'Acceptable FAQ'),
  (6, '2026-12-26', 13.10, 1.00, 1.20, false, 'hold', 'Rina Das', 'Moisture 13.10% exceeds Grade A 12.00%'),
  (7, '2026-12-28', 13.00, 1.30, 1.60, false, 'pass', 'Suman Ghosh', 'Good FAQ'),
  (8, '2026-12-30', 15.20, 2.40, 2.80, false, 'pass', 'Suman Ghosh', 'Feed grade OK');

insert into inwards (
  grn_no, inward_date, supplier_id, vehicle_no, driver_name, godown_id, grade_id,
  bags, bag_weight_kg, gross_kg, net_kg, moisture_pct, rate_per_qtl, amount, lot_id, quality_result, notes
) values
  ('GRN/26-27/0001', '2026-12-12', 1, 'WB-41-A-2291', 'Bikash Pal', 1, 1, 800, 50, 40000, 40000, 13.20, 2280, 912000, 1, 'pass', 'First December FAQ'),
  ('GRN/26-27/0002', '2026-12-14', 2, 'WB-37-C-1180', 'Nimai Mondal', 1, 2, 600, 50, 30000, 30000, 11.40, 2450, 735000, 2, 'pass', 'Grade A from Kalna'),
  ('GRN/26-27/0003', '2026-12-16', 3, 'WB-57-B-4402', 'Rafiq Haque', 2, 3, 500, 50, 25000, 25000, 12.10, 2360, 590000, 3, 'pass', 'Bold from Lalgola'),
  ('GRN/26-27/0004', '2026-12-18', 4, 'WB-52-D-7715', 'Tapan Saha', 2, 4, 700, 50, 35000, 35000, 14.80, 1980, 693000, 4, 'pass', 'Feed grade Nadia'),
  ('GRN/26-27/0005', '2026-12-22', 1, 'WB-41-A-2291', 'Bikash Pal', 1, 1, 400, 50, 20000, 20000, 13.50, 2300, 460000, 5, 'pass', 'Second FAQ truck'),
  ('GRN/26-27/0006', '2026-12-26', 5, 'WB-41-E-0904', 'Gopal Pal', 3, 2, 300, 50, 15000, 15000, 13.10, 2450, 367500, 6, 'hold', 'Held for drying'),
  ('GRN/26-27/0007', '2026-12-28', 2, 'WB-37-C-1180', 'Nimai Mondal', 2, 1, 500, 50, 25000, 25000, 13.00, 2290, 572500, 7, 'pass', 'FAQ Kalna'),
  ('GRN/26-27/0008', '2026-12-30', 3, 'WB-57-B-4402', 'Rafiq Haque', 3, 4, 200, 50, 10000, 10000, 15.20, 2000, 200000, 8, 'pass', 'Year-end feed lot');

insert into sales (sale_no, sale_date, customer_id, vehicle_no, status, subtotal, gst_amount, total, notes) values
  ('SO/26-27/0001', '2026-12-20', 1, 'WB-39-F-3310', 'confirmed', 252000, 0, 252000, 'FAQ to Durgapur Feeds'),
  ('SO/26-27/0002', '2026-12-23', 2, 'WB-38-G-2044', 'confirmed', 201000, 0, 201000, 'Grade A poultry lot'),
  ('SO/26-27/0003', '2026-12-27', 3, 'WB-01-H-8821', 'confirmed', 232200, 0, 232200, 'Bold for Kolkata trade'),
  ('SO/26-27/0004', '2026-12-29', 4, 'WB-41-J-1508', 'confirmed', 239800, 0, 239800, 'Feed to Memari mill'),
  ('SO/26-27/0005', '2026-12-31', 1, 'WB-39-F-3310', 'confirmed', 151800, 0, 151800, 'Year-end FAQ despatch');

insert into sale_lines (sale_id, lot_id, grade_id, godown_id, bags, net_kg, rate_per_qtl, amount) values
  (1, 1, 1, 1, 200, 10000, 2520, 252000),
  (2, 2, 2, 1, 150, 7500, 2680, 201000),
  (3, 3, 3, 2, 180, 9000, 2580, 232200),
  (4, 4, 4, 2, 220, 11000, 2180, 239800),
  (5, 5, 1, 1, 120, 6000, 2530, 151800);

insert into invoices (
  invoice_no, sale_id, invoice_date, customer_id, subtotal, gst_rate, gst_amount, total,
  paid_amount, due_amount, status, due_date
) values
  ('INV/26-27/0001', 1, '2026-12-20', 1, 252000, 0, 0, 252000, 252000, 0, 'paid', '2027-01-04'),
  ('INV/26-27/0002', 2, '2026-12-23', 2, 201000, 0, 0, 201000, 100000, 101000, 'partial', '2027-01-07'),
  ('INV/26-27/0003', 3, '2026-12-27', 3, 232200, 0, 0, 232200, 0, 232200, 'unpaid', '2027-01-11'),
  ('INV/26-27/0004', 4, '2026-12-29', 4, 239800, 0, 0, 239800, 239800, 0, 'paid', '2027-01-13'),
  ('INV/26-27/0005', 5, '2026-12-31', 1, 151800, 0, 0, 151800, 0, 151800, 'unpaid', '2027-01-15');

insert into payments (payment_no, payment_date, party_type, customer_id, supplier_id, invoice_id, inward_id, amount, mode, reference, notes) values
  ('RCPT/26-27/0001', '2026-12-21', 'customer', 1, null, 1, null, 252000, 'neft', 'NEFT-882190', 'Full settlement INV/26-27/0001'),
  ('RCPT/26-27/0002', '2026-12-28', 'customer', 2, null, 2, null, 100000, 'upi', 'UPI-441028', 'Part payment INV/26-27/0002'),
  ('RCPT/26-27/0003', '2026-12-30', 'customer', 4, null, 4, null, 239800, 'rtgs', 'RTGS-330129', 'Full settlement INV/26-27/0004'),
  ('PAY/26-27/0001', '2026-12-15', 'supplier', null, 1, null, 1, 912000, 'neft', 'NEFT-110215', 'Paid GRN/26-27/0001'),
  ('PAY/26-27/0002', '2026-12-18', 'supplier', null, 2, null, 2, 400000, 'cheque', 'CHQ-229014', 'Part payment GRN/26-27/0002'),
  ('PAY/26-27/0003', '2026-12-20', 'supplier', null, 3, null, 3, 590000, 'rtgs', 'RTGS-118016', 'Paid GRN/26-27/0003');

insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg) values
  ('2026-12-12', 1, 1, 1, 'inward', 'grn', 'GRN/26-27/0001', 800, 0, 40000, 0, 40000),
  ('2026-12-14', 2, 1, 2, 'inward', 'grn', 'GRN/26-27/0002', 600, 0, 30000, 0, 30000),
  ('2026-12-16', 3, 2, 3, 'inward', 'grn', 'GRN/26-27/0003', 500, 0, 25000, 0, 25000),
  ('2026-12-18', 4, 2, 4, 'inward', 'grn', 'GRN/26-27/0004', 700, 0, 35000, 0, 35000),
  ('2026-12-20', 1, 1, 1, 'outward', 'sale', 'SO/26-27/0001', 0, 200, 0, 10000, 30000),
  ('2026-12-22', 5, 1, 1, 'inward', 'grn', 'GRN/26-27/0005', 400, 0, 20000, 0, 20000),
  ('2026-12-23', 2, 1, 2, 'outward', 'sale', 'SO/26-27/0002', 0, 150, 0, 7500, 22500),
  ('2026-12-26', 6, 3, 2, 'inward', 'grn', 'GRN/26-27/0006', 300, 0, 15000, 0, 15000),
  ('2026-12-27', 3, 2, 3, 'outward', 'sale', 'SO/26-27/0003', 0, 180, 0, 9000, 16000),
  ('2026-12-28', 7, 2, 1, 'inward', 'grn', 'GRN/26-27/0007', 500, 0, 25000, 0, 25000),
  ('2026-12-29', 4, 2, 4, 'outward', 'sale', 'SO/26-27/0004', 0, 220, 0, 11000, 24000),
  ('2026-12-30', 8, 3, 4, 'inward', 'grn', 'GRN/26-27/0008', 200, 0, 10000, 0, 10000),
  ('2026-12-31', 5, 1, 1, 'outward', 'sale', 'SO/26-27/0005', 0, 120, 0, 6000, 14000);

insert into doc_sequences (name, last_value) values
  ('GRN', 8),
  ('SO', 5),
  ('INV', 5),
  ('RCPT', 3),
  ('PAY', 3),
  ('LOT', 8);

insert into audit_log (actor, action, entity, entity_id, detail) values
  ('Warehouse Desk', 'seed', 'system', 'demo', 'Demo maize warehouse loaded for FY 2026-27'),
  ('Suman Ghosh', 'create', 'inward', 'GRN/26-27/0001', 'Received 800 bags FAQ from Karim Traders'),
  ('Rina Das', 'hold', 'lot', 'L-2612-06', 'Grade A lot held for moisture 13.10%'),
  ('Priya Sen', 'create', 'invoice', 'INV/26-27/0001', 'Invoice raised for Durgapur Feeds'),
  ('Priya Sen', 'create', 'payment', 'RCPT/26-27/0001', 'NEFT received from Durgapur Feeds');

select setval(pg_get_serial_sequence('staff', 'id'), (select max(id) from staff));
select setval(pg_get_serial_sequence('godowns', 'id'), (select max(id) from godowns));
select setval(pg_get_serial_sequence('grades', 'id'), (select max(id) from grades));
select setval(pg_get_serial_sequence('suppliers', 'id'), (select max(id) from suppliers));
select setval(pg_get_serial_sequence('customers', 'id'), (select max(id) from customers));
select setval(pg_get_serial_sequence('rates', 'id'), (select max(id) from rates));
select setval(pg_get_serial_sequence('lots', 'id'), (select max(id) from lots));
select setval(pg_get_serial_sequence('quality_checks', 'id'), (select max(id) from quality_checks));
select setval(pg_get_serial_sequence('inwards', 'id'), (select max(id) from inwards));
select setval(pg_get_serial_sequence('sales', 'id'), (select max(id) from sales));
select setval(pg_get_serial_sequence('sale_lines', 'id'), (select max(id) from sale_lines));
select setval(pg_get_serial_sequence('invoices', 'id'), (select max(id) from invoices));
select setval(pg_get_serial_sequence('payments', 'id'), (select max(id) from payments));
select setval(pg_get_serial_sequence('stock_ledger', 'id'), (select max(id) from stock_ledger));
select setval(pg_get_serial_sequence('audit_log', 'id'), (select max(id) from audit_log));
