import { todayIso } from "./format";
import { num, withTx } from "./db";
import { audit, nextNumber } from "./ops";

type QueryFn = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

function text(value: FormDataEntryValue | string | null | undefined): string {
  return String(value ?? "").trim();
}

export async function saveSettings(input: Record<string, string>) {
  return withTx(async (query) => {
    await query(
      `update company_settings set
         legal_name = $1, trade_name = $2, address = $3, city = $4, state = $5, pincode = $6,
         phone = $7, email = $8, gstin = $9, pan = $10, invoice_prefix = $11, grn_prefix = $12,
         sale_prefix = $13, receipt_prefix = $14, payment_prefix = $15, gst_rate = $16,
         bag_weight_kg = $17, low_stock_kg = $18, credit_days = $19, hsn = $20,
         place_of_supply = $21, bank_name = $22, bank_account = $23, ifsc = $24
       where id = 1`,
      [
        input.legalName, input.tradeName, input.address, input.city, input.state, input.pincode,
        input.phone, input.email, input.gstin, input.pan, input.invoicePrefix, input.grnPrefix,
        input.salePrefix, input.receiptPrefix, input.paymentPrefix, Number(input.gstRate),
        Number(input.bagWeightKg), Number(input.lowStockKg), Number(input.creditDays), input.hsn,
        input.placeOfSupply, input.bankName, input.bankAccount, input.ifsc,
      ],
    );
    await audit(query, "update", "settings", "1", "Company settings updated");
  });
}

export async function saveCustomer(input: {
  id?: number;
  code: string;
  name: string;
  phone: string;
  gstin: string;
  address: string;
  city: string;
  creditLimit: number;
  creditDays: number | null;
  openingBalance: number;
  active: boolean;
}) {
  if (!input.code || !input.name) throw new Error("Customer code and name are required.");
  return withTx(async (query) => {
    if (input.id) {
      await query(
        `update customers set code=$1, name=$2, phone=$3, gstin=$4, address=$5, city=$6,
           credit_limit=$7, credit_days=$8, opening_balance=$9, active=$10 where id=$11`,
        [input.code, input.name, input.phone || null, input.gstin || null, input.address || null, input.city || null,
          input.creditLimit, input.creditDays, input.openingBalance, input.active, input.id],
      );
      await audit(query, "update", "customer", input.code, input.name);
      return input.id;
    }
    const row = (await query<{ id: number }>(
      `insert into customers (code, name, phone, gstin, address, city, credit_limit, credit_days, opening_balance, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
      [input.code, input.name, input.phone || null, input.gstin || null, input.address || null, input.city || null,
        input.creditLimit, input.creditDays, input.openingBalance, input.active],
    ))[0];
    await audit(query, "create", "customer", input.code, input.name);
    return row.id;
  });
}

export async function saveSupplier(input: {
  id?: number;
  code: string;
  name: string;
  phone: string;
  gstin: string;
  address: string;
  city: string;
  openingBalance: number;
  active: boolean;
}) {
  if (!input.code || !input.name) throw new Error("Supplier code and name are required.");
  return withTx(async (query) => {
    if (input.id) {
      await query(
        `update suppliers set code=$1, name=$2, phone=$3, gstin=$4, address=$5, city=$6, opening_balance=$7, active=$8 where id=$9`,
        [input.code, input.name, input.phone || null, input.gstin || null, input.address || null, input.city || null,
          input.openingBalance, input.active, input.id],
      );
      await audit(query, "update", "supplier", input.code, input.name);
      return input.id;
    }
    const row = (await query<{ id: number }>(
      `insert into suppliers (code, name, phone, gstin, address, city, opening_balance, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8) returning id`,
      [input.code, input.name, input.phone || null, input.gstin || null, input.address || null, input.city || null,
        input.openingBalance, input.active],
    ))[0];
    await audit(query, "create", "supplier", input.code, input.name);
    return row.id;
  });
}

export async function saveGrade(input: {
  id?: number;
  code: string;
  name: string;
  description: string;
  maxMoisture: number;
  maxForeignMatter: number;
  active: boolean;
}) {
  if (!input.code || !input.name) throw new Error("Grade code and name are required.");
  return withTx(async (query) => {
    if (input.id) {
      await query(
        `update grades set code=$1, name=$2, description=$3, max_moisture=$4, max_foreign_matter=$5, active=$6 where id=$7`,
        [input.code, input.name, input.description || null, input.maxMoisture, input.maxForeignMatter, input.active, input.id],
      );
      await audit(query, "update", "grade", input.code, input.name);
      return input.id;
    }
    const row = (await query<{ id: number }>(
      `insert into grades (code, name, description, max_moisture, max_foreign_matter, active)
       values ($1,$2,$3,$4,$5,$6) returning id`,
      [input.code, input.name, input.description || null, input.maxMoisture, input.maxForeignMatter, input.active],
    ))[0];
    await audit(query, "create", "grade", input.code, input.name);
    return row.id;
  });
}

export async function saveGodown(input: {
  id?: number;
  code: string;
  name: string;
  location: string;
  capacityKg: number;
  active: boolean;
}) {
  if (!input.code || !input.name) throw new Error("Godown code and name are required.");
  if (input.capacityKg <= 0) throw new Error("Godown capacity must be greater than zero.");
  return withTx(async (query) => {
    if (input.id) {
      await query(
        `update godowns set code=$1, name=$2, location=$3, capacity_kg=$4, active=$5 where id=$6`,
        [input.code, input.name, input.location, input.capacityKg, input.active, input.id],
      );
      await audit(query, "update", "godown", input.code, input.name);
      return input.id;
    }
    const row = (await query<{ id: number }>(
      `insert into godowns (code, name, location, capacity_kg, active) values ($1,$2,$3,$4,$5) returning id`,
      [input.code, input.name, input.location, input.capacityKg, input.active],
    ))[0];
    await audit(query, "create", "godown", input.code, input.name);
    return row.id;
  });
}

export async function saveRate(input: { gradeId: number; kind: "purchase" | "sale"; ratePerQtl: number; effectiveFrom: string }) {
  if (input.ratePerQtl <= 0) throw new Error("Rate must be greater than zero.");
  return withTx(async (query) => {
    await query(
      `insert into rates (grade_id, kind, rate_per_qtl, effective_from) values ($1,$2,$3,$4)
       on conflict (grade_id, kind, effective_from) do update set rate_per_qtl = excluded.rate_per_qtl`,
      [input.gradeId, input.kind, input.ratePerQtl, input.effectiveFrom],
    );
    await audit(query, "create", "rate", `${input.kind}-${input.gradeId}`, `${input.ratePerQtl} from ${input.effectiveFrom}`);
  });
}

export async function saveStaff(input: {
  id?: number;
  name: string;
  role: string;
  phone: string;
  email: string;
  active: boolean;
}) {
  if (!input.name) throw new Error("Staff name is required.");
  const roles = ["admin", "manager", "storekeeper", "accountant", "viewer"];
  if (!roles.includes(input.role)) throw new Error("Choose a valid staff role.");
  return withTx(async (query) => {
    if (input.id) {
      await query(
        "update staff set name=$1, role=$2, phone=$3, email=$4, active=$5 where id=$6",
        [input.name, input.role, input.phone || null, input.email || null, input.active, input.id],
      );
      await audit(query, "update", "staff", String(input.id), `${input.name} · ${input.role}`);
      return input.id;
    }
    const row = (await query<{ id: number }>(
      "insert into staff (name, role, phone, email, active) values ($1,$2,$3,$4,$5) returning id",
      [input.name, input.role, input.phone || null, input.email || null, input.active],
    ))[0];
    await audit(query, "create", "staff", String(row.id), `${input.name} · ${input.role}`);
    return row.id;
  });
}

export async function createOpeningStock(input: {
  receivedOn: string;
  godownId: number;
  gradeId: number;
  supplierId?: number;
  bags: number;
  bagWeightKg: number;
  moisturePct: number;
  notes: string;
}) {
  if (input.bags <= 0) throw new Error("Bags must be greater than zero.");
  if (input.bagWeightKg <= 0) throw new Error("Bag weight must be greater than zero.");
  return withTx(async (query) => {
    const netKg = input.bags * input.bagWeightKg;
    const lotSeq = await query<{ last_value: number }>(
      `insert into doc_sequences (name, last_value) values ('LOT', 1)
       on conflict (name) do update set last_value = doc_sequences.last_value + 1
       returning last_value`,
    );
    const lotNo = `L-${input.receivedOn.slice(2, 4)}${input.receivedOn.slice(5, 7)}-${String(lotSeq[0]?.last_value ?? 1).padStart(2, "0")}`;
    const lot = (await query<{ id: number }>(
      `insert into lots (
         lot_no, grade_id, godown_id, supplier_id, received_on, moisture_pct,
         bags_in, bag_weight_kg, gross_kg, net_kg, remaining_kg, remaining_bags, status, notes
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9,$9,$7,'available',$10) returning id`,
      [lotNo, input.gradeId, input.godownId, input.supplierId || null, input.receivedOn, input.moisturePct,
        input.bags, input.bagWeightKg, netKg, input.notes || "Opening stock"],
    ))[0];
    await query(
      `insert into stock_ledger (
         txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no,
         bags_in, bags_out, kg_in, kg_out, balance_kg
       ) values ($1,$2,$3,$4,'inward','opening',$5,$6,0,$7,0,$7)`,
      [input.receivedOn, lot.id, input.godownId, input.gradeId, lotNo, input.bags, netKg],
    );
    await audit(query, "create", "opening", lotNo, `Opening stock ${input.bags} bags`);
    return lotNo;
  });
}

export async function transferLot(input: {
  transferDate: string;
  lotId: number;
  toGodownId: number;
  bags: number;
  notes: string;
}) {
  if (input.bags <= 0) throw new Error("Transfer bags must be greater than zero.");
  return withTx(async (query) => {
    const lot = (await query<{
      id: number; lot_no: string; grade_id: number; godown_id: number; remaining_kg: string;
      remaining_bags: number; bag_weight_kg: string; status: string; moisture_pct: string;
      supplier_id: number | null; received_on: string; bags_in: number; gross_kg: string; net_kg: string;
    }>("select * from lots where id = $1 for update", [input.lotId]))[0];
    if (!lot) throw new Error("Lot not found.");
    if (!["available", "hold"].includes(lot.status)) throw new Error("Only live lots can be transferred.");
    if (lot.godown_id === input.toGodownId) throw new Error("Choose a different destination godown.");
    if (input.bags > Number(lot.remaining_bags)) throw new Error(`Lot ${lot.lot_no} has only ${lot.remaining_bags} bags left.`);
    const dest = (await query<{ id: number; name: string }>("select id, name from godowns where id = $1 and active = true", [input.toGodownId]))[0];
    if (!dest) throw new Error("Destination godown not found.");

    const remainingBags = Number(lot.remaining_bags);
    const remainingKg = num(lot.remaining_kg);
    const bagWeight = remainingBags > 0 ? remainingKg / remainingBags : num(lot.bag_weight_kg) || 50;
    const netKg = input.bags >= remainingBags
      ? remainingKg
      : Math.round((input.bags * remainingKg / remainingBags) * 1000) / 1000;
    if (netKg <= 0 || netKg - remainingKg > 0.001) throw new Error(`Lot ${lot.lot_no} has only ${remainingKg} kg left.`);

    const settings = (await query<{ grn_prefix: string }>("select grn_prefix from company_settings where id = 1"))[0];
    const transferNo = await nextNumber(query, "TRF", "TRF");
    void settings;

    const leftBags = remainingBags - input.bags;
    const leftKg = remainingKg - netKg;
    let destLotId = lot.id;
    let destLotNo = lot.lot_no;

    if (leftBags <= 0 || leftKg <= 0.001) {
      await query("update lots set godown_id = $1 where id = $2", [input.toGodownId, lot.id]);
    } else {
      await query(
        "update lots set remaining_kg = $1, remaining_bags = $2 where id = $3",
        [leftKg, leftBags, lot.id],
      );
      const lotSeq = await query<{ last_value: number }>(
        `insert into doc_sequences (name, last_value) values ('LOT', 1)
         on conflict (name) do update set last_value = doc_sequences.last_value + 1
         returning last_value`,
      );
      destLotNo = `${lot.lot_no}-T${String(lotSeq[0]?.last_value ?? 1).padStart(2, "0")}`;
      const created = (await query<{ id: number }>(
        `insert into lots (
           lot_no, grade_id, godown_id, supplier_id, received_on, moisture_pct,
           bags_in, bag_weight_kg, gross_kg, net_kg, remaining_kg, remaining_bags, status, notes
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9,$9,$7,$10,$11) returning id`,
        [destLotNo, lot.grade_id, input.toGodownId, lot.supplier_id, lot.received_on, lot.moisture_pct,
          input.bags, bagWeight, netKg, lot.status, `Split from ${lot.lot_no} by ${transferNo}`],
      ))[0];
      destLotId = created.id;
    }

    await query(
      `insert into stock_transfers (transfer_no, transfer_date, lot_id, from_godown_id, to_godown_id, bags, net_kg, notes)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [transferNo, input.transferDate, lot.id, lot.godown_id, input.toGodownId, input.bags, netKg, input.notes || null],
    );
    await query(
      `insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg)
       values ($1,$2,$3,$4,'transfer','transfer',$5,0,$6,0,$7,$8)`,
      [input.transferDate, lot.id, lot.godown_id, lot.grade_id, transferNo, input.bags, netKg, Math.max(0, remainingKg)],
    );
    await query(
      `insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg)
       values ($1,$2,$3,$4,'transfer','transfer',$5,$6,0,$7,0,$7)`,
      [input.transferDate, destLotId, input.toGodownId, lot.grade_id, transferNo, input.bags, netKg],
    );
    await audit(query, "create", "transfer", transferNo, `${input.bags} bags of ${lot.lot_no} to ${dest.name} as ${destLotNo}`);
    return { transferNo, destLotNo };
  });
}

export async function adjustStock(input: {
  adjustDate: string;
  lotId: number;
  bagsDelta: number;
  kgDelta: number;
  reason: string;
}) {
  if (!input.reason.trim()) throw new Error("Enter the reason for the stock adjustment.");
  if (!input.bagsDelta && !input.kgDelta) throw new Error("Enter a bag or kg change.");
  return withTx(async (query) => {
    const lot = (await query<{
      lot_no: string; grade_id: number; godown_id: number; remaining_kg: string; remaining_bags: number; status: string;
    }>("select lot_no, grade_id, godown_id, remaining_kg, remaining_bags, status from lots where id = $1 for update", [input.lotId]))[0];
    if (!lot) throw new Error("Lot not found.");
    if (!["available", "hold", "exhausted"].includes(lot.status)) throw new Error("This lot cannot be adjusted.");
    const bags = Number(lot.remaining_bags) + input.bagsDelta;
    const kg = num(lot.remaining_kg) + input.kgDelta;
    if (bags < 0 || kg < -0.001) throw new Error("Adjustment cannot take stock below zero.");
    const status = bags <= 0 || kg <= 0.001 ? "exhausted" : lot.status === "exhausted" ? "available" : lot.status;
    await query(
      "update lots set remaining_bags = $1, remaining_kg = $2, status = $3 where id = $4",
      [Math.max(0, bags), Math.max(0, kg), status, input.lotId],
    );
    const adjustNo = await nextNumber(query, "ADJ", "ADJ");
    await query(
      `insert into stock_adjustments (adjust_no, adjust_date, lot_id, bags_delta, kg_delta, reason)
       values ($1,$2,$3,$4,$5,$6)`,
      [adjustNo, input.adjustDate, input.lotId, input.bagsDelta, input.kgDelta, input.reason],
    );
    await query(
      `insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg)
       values ($1,$2,$3,$4,'adjust','adjust',$5,$6,$7,$8,$9,$10)`,
      [
        input.adjustDate, input.lotId, lot.godown_id, lot.grade_id, adjustNo,
        Math.max(0, input.bagsDelta), Math.max(0, -input.bagsDelta),
        Math.max(0, input.kgDelta), Math.max(0, -input.kgDelta), Math.max(0, kg),
      ],
    );
    await audit(query, "create", "adjust", adjustNo, `${lot.lot_no}: ${input.reason}`);
    return adjustNo;
  });
}

async function reverseLotOut(query: QueryFn, lotId: number, bags: number, kg: number) {
  const lot = (await query<{ remaining_kg: string; remaining_bags: number; status: string }>(
    "select remaining_kg, remaining_bags, status from lots where id = $1 for update",
    [lotId],
  ))[0];
  if (!lot) throw new Error("Lot not found.");
  const remainingBags = Number(lot.remaining_bags) + bags;
  const remainingKg = num(lot.remaining_kg) + kg;
  const status = lot.status === "cancelled" || lot.status === "rejected" ? lot.status : remainingBags > 0 && remainingKg > 0.001 ? (lot.status === "exhausted" ? "available" : lot.status) : lot.status;
  await query(
    "update lots set remaining_bags = $1, remaining_kg = $2, status = $3 where id = $4",
    [remainingBags, remainingKg, status === "exhausted" ? "available" : status, lotId],
  );
}

export async function cancelInward(inwardId: number) {
  return withTx(async (query) => {
    const inward = (await query<{
      id: number; grn_no: string; cancelled: boolean; lot_id: number | null; bags: number; net_kg: string;
      godown_id: number; grade_id: number; inward_date: string; quality_result: string;
    }>("select id, grn_no, cancelled, lot_id, bags, net_kg, godown_id, grade_id, inward_date, quality_result from inwards where id = $1 for update", [inwardId]))[0];
    if (!inward) throw new Error("GRN not found.");
    if (inward.cancelled) throw new Error("This GRN is already cancelled.");
    if (inward.lot_id) {
      const sold = (await query<{ n: string }>("select count(*) as n from sale_lines where lot_id = $1", [inward.lot_id]))[0];
      if (num(sold?.n) > 0) throw new Error("This GRN cannot be cancelled because the lot has already been sold.");
      const moved = (await query<{ n: string }>("select count(*) as n from stock_transfers where lot_id = $1 and cancelled = false", [inward.lot_id]))[0];
      if (num(moved?.n) > 0) throw new Error("This GRN cannot be cancelled because the lot was transferred.");
      const lot = (await query<{ remaining_kg: string; remaining_bags: number; lot_no: string }>(
        "select remaining_kg, remaining_bags, lot_no from lots where id = $1 for update",
        [inward.lot_id],
      ))[0];
      if (lot && inward.quality_result !== "reject") {
        if (Number(lot.remaining_bags) !== Number(inward.bags) || Math.abs(num(lot.remaining_kg) - num(inward.net_kg)) > 0.01) {
          throw new Error("This GRN cannot be cancelled because the lot stock has changed.");
        }
        await query("update lots set remaining_kg = 0, remaining_bags = 0, status = 'cancelled' where id = $1", [inward.lot_id]);
        await query(
          `insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg)
           values ($1,$2,$3,$4,'outward','cancel',$5,0,$6,0,$7,0)`,
          [todayIso(), inward.lot_id, inward.godown_id, inward.grade_id, inward.grn_no, inward.bags, num(inward.net_kg)],
        );
      } else if (lot) {
        await query("update lots set status = 'cancelled' where id = $1", [inward.lot_id]);
      }
    }
    await query("update inwards set cancelled = true where id = $1", [inwardId]);
    await audit(query, "cancel", "inward", inward.grn_no, "GRN cancelled and stock reversed");
    return inward.grn_no;
  });
}

export async function cancelSale(saleId: number) {
  return withTx(async (query) => {
    const sale = (await query<{ id: number; sale_no: string; status: string; sale_date: string }>(
      "select id, sale_no, status, sale_date from sales where id = $1 for update",
      [saleId],
    ))[0];
    if (!sale) throw new Error("Sale not found.");
    if (sale.status === "cancelled") throw new Error("This sale is already cancelled.");
    const invoice = (await query<{ id: number; invoice_no: string; paid_amount: string; status: string }>(
      "select id, invoice_no, paid_amount, status from invoices where sale_id = $1 for update",
      [saleId],
    ))[0];
    if (invoice && num(invoice.paid_amount) > 0.009) {
      throw new Error("Cancel the receipts on this invoice before cancelling the sale.");
    }
    const lines = await query<{ lot_id: number; bags: number; net_kg: string; godown_id: number; grade_id: number }>(
      "select lot_id, bags, net_kg, godown_id, grade_id from sale_lines where sale_id = $1",
      [saleId],
    );
    for (const line of lines) {
      await reverseLotOut(query, line.lot_id, Number(line.bags), num(line.net_kg));
      const lot = (await query<{ remaining_kg: string }>("select remaining_kg from lots where id = $1", [line.lot_id]))[0];
      await query(
        `insert into stock_ledger (txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no, bags_in, bags_out, kg_in, kg_out, balance_kg)
         values ($1,$2,$3,$4,'inward','cancel',$5,$6,0,$7,0,$8)`,
        [todayIso(), line.lot_id, line.godown_id, line.grade_id, sale.sale_no, line.bags, num(line.net_kg), num(lot?.remaining_kg)],
      );
    }
    await query("update sales set status = 'cancelled' where id = $1", [saleId]);
    if (invoice) {
      await query("update invoices set status = 'cancelled', due_amount = 0 where id = $1", [invoice.id]);
    }
    await audit(query, "cancel", "sale", sale.sale_no, `Sale cancelled, stock restored${invoice ? `, ${invoice.invoice_no} cancelled` : ""}`);
    return sale.sale_no;
  });
}

export async function cancelPayment(paymentId: number) {
  return withTx(async (query) => {
    const payment = (await query<{
      id: number; payment_no: string; cancelled: boolean; party_type: string; invoice_id: number | null; amount: string;
    }>("select id, payment_no, cancelled, party_type, invoice_id, amount from payments where id = $1 for update", [paymentId]))[0];
    if (!payment) throw new Error("Payment not found.");
    if (payment.cancelled) throw new Error("This payment is already cancelled.");
    if (payment.party_type === "customer" && payment.invoice_id) {
      const invoice = (await query<{ paid_amount: string; total: string; status: string }>(
        "select paid_amount, total, status from invoices where id = $1 for update",
        [payment.invoice_id],
      ))[0];
      if (!invoice) throw new Error("Invoice not found.");
      if (invoice.status === "cancelled") throw new Error("The invoice is already cancelled.");
      const paid = Math.max(0, num(invoice.paid_amount) - num(payment.amount));
      const due = Math.max(0, num(invoice.total) - paid);
      const status = paid <= 0.009 ? "unpaid" : due <= 0.009 ? "paid" : "partial";
      await query(
        "update invoices set paid_amount = $1, due_amount = $2, status = $3 where id = $4",
        [paid, due, status, payment.invoice_id],
      );
    }
    await query("update payments set cancelled = true where id = $1", [paymentId]);
    await audit(query, "cancel", "payment", payment.payment_no, "Payment cancelled");
    return payment.payment_no;
  });
}

export function formText(formData: FormData, key: string): string {
  return text(formData.get(key));
}
