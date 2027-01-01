import { AsyncLocalStorage } from "node:async_hooks";
import { addDays, fyLabel, todayIso } from "./format";
import { num, sql, withTx } from "./db";

const actorStore = new AsyncLocalStorage<string>();

export function withActor<T>(actor: string, fn: () => Promise<T>): Promise<T> {
  return actorStore.run(actor, fn);
}

export function actorName(): string {
  return actorStore.getStore() || "Signed-in user";
}

type QueryFn = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;

export async function nextNumber(query: QueryFn, name: string, prefix: string): Promise<string> {
  const rows = await query<{ last_value: number }>(
    `insert into doc_sequences (name, last_value) values ($1, 1)
     on conflict (name) do update set last_value = doc_sequences.last_value + 1
     returning last_value`,
    [name],
  );
  const n = String(rows[0]?.last_value ?? 1).padStart(4, "0");
  return `${prefix}/${fyLabel()}/${n}`;
}

export async function audit(query: QueryFn, action: string, entity: string, entityId: string, detail: string) {
  await query(
    "insert into audit_log (actor, action, entity, entity_id, detail) values ($1, $2, $3, $4, $5)",
    [actorName(), action, entity, entityId, detail],
  );
}

export async function currentRate(gradeId: number, kind: "purchase" | "sale", onDate = todayIso()): Promise<number> {
  const rows = await sql<{ rate_per_qtl: string }>(
    `select rate_per_qtl from rates
     where grade_id = $1 and kind = $2 and effective_from <= $3
     order by effective_from desc limit 1`,
    [gradeId, kind, onDate],
  );
  return num(rows[0]?.rate_per_qtl);
}

export type InwardInput = {
  inwardDate: string;
  supplierId: number;
  vehicleNo: string;
  driverName: string;
  godownId: number;
  gradeId: number;
  bags: number;
  bagWeightKg: number;
  moisturePct: number;
  foreignMatterPct: number;
  brokenPct: number;
  weevil: boolean;
  ratePerQtl: number;
  notes: string;
  weighbridgeGrossKg?: number;
  weighbridgeTareKg?: number;
};

export async function createInward(input: InwardInput) {
  if (input.bags <= 0) throw new Error("Bags must be greater than zero.");
  if (input.bagWeightKg <= 0) throw new Error("Bag weight must be greater than zero.");
  if (input.moisturePct < 0 || input.moisturePct > 40) throw new Error("Moisture must be between 0 and 40%.");
  if (input.ratePerQtl <= 0) throw new Error("Purchase rate must be greater than zero.");

  return withTx(async (query) => {
    const grade = (await query<{ max_moisture: string; max_foreign_matter: string; name: string }>(
      "select name, max_moisture, max_foreign_matter from grades where id = $1",
      [input.gradeId],
    ))[0];
    if (!grade) throw new Error("Grade not found.");

    const settings = (await query<{ grn_prefix: string }>("select grn_prefix from company_settings where id = 1"))[0];
    const bagKg = input.bags * input.bagWeightKg;
    const weighGross = Number(input.weighbridgeGrossKg || 0);
    const weighTare = Number(input.weighbridgeTareKg || 0);
    const weighed = weighGross > 0 && weighTare >= 0 && weighGross > weighTare;
    const grossKg = weighed ? weighGross - weighTare : bagKg;
    const netKg = grossKg;
    if (netKg <= 0) throw new Error("Net weight must be greater than zero.");
    const lotBagWeight = Math.round((netKg / input.bags) * 1000) / 1000;
    const amount = Math.round((netKg / 100) * input.ratePerQtl * 100) / 100;

    let result: "pass" | "hold" | "reject" = "pass";
    if (input.weevil || input.moisturePct > num(grade.max_moisture) + 2 || input.foreignMatterPct > num(grade.max_foreign_matter) + 1.5) {
      result = "reject";
    } else if (input.moisturePct > num(grade.max_moisture) || input.foreignMatterPct > num(grade.max_foreign_matter)) {
      result = "hold";
    }

    const lotStatus = result === "pass" ? "available" : result === "hold" ? "hold" : "rejected";
    const grnNo = await nextNumber(query, "GRN", settings?.grn_prefix ?? "GRN");
    const lotSeq = await query<{ last_value: number }>(
      `insert into doc_sequences (name, last_value) values ('LOT', 1)
       on conflict (name) do update set last_value = doc_sequences.last_value + 1
       returning last_value`,
    );
    const lotNo = `L-${input.inwardDate.slice(2, 4)}${input.inwardDate.slice(5, 7)}-${String(lotSeq[0]?.last_value ?? 1).padStart(2, "0")}`;

    const lot = (await query<{ id: number }>(
      `insert into lots (
         lot_no, grade_id, godown_id, supplier_id, received_on, moisture_pct,
         bags_in, bag_weight_kg, gross_kg, net_kg, remaining_kg, remaining_bags, status, notes
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       returning id`,
      [
        lotNo, input.gradeId, input.godownId, input.supplierId, input.inwardDate, input.moisturePct,
        input.bags, lotBagWeight, grossKg, netKg,
        result === "reject" ? 0 : netKg,
        result === "reject" ? 0 : input.bags,
        lotStatus, input.notes || null,
      ],
    ))[0];

    await query(
      `insert into quality_checks (
         lot_id, checked_on, moisture_pct, foreign_matter_pct, broken_pct, weevil, result, inspector, remarks
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        lot.id, input.inwardDate, input.moisturePct, input.foreignMatterPct, input.brokenPct, input.weevil,
        result, actorName(),
        result === "pass" ? "Auto quality check passed" : result === "hold" ? "Held: quality outside grade limits" : "Rejected: unsafe or infested lot",
      ],
    );

    const inward = (await query<{ id: number }>(
      `insert into inwards (
         grn_no, inward_date, supplier_id, vehicle_no, driver_name, godown_id, grade_id,
         bags, bag_weight_kg, gross_kg, net_kg, moisture_pct, rate_per_qtl, amount, lot_id, quality_result, notes,
         weighbridge_gross_kg, weighbridge_tare_kg
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       returning id`,
      [
        grnNo, input.inwardDate, input.supplierId, input.vehicleNo || null, input.driverName || null,
        input.godownId, input.gradeId, input.bags, input.bagWeightKg, grossKg, netKg, input.moisturePct,
        input.ratePerQtl, amount, lot.id, result, input.notes || null,
        weighed ? weighGross : null, weighed ? weighTare : null,
      ],
    ))[0];

    if (result !== "reject") {
      await query(
        `insert into stock_ledger (
           txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no,
           bags_in, bags_out, kg_in, kg_out, balance_kg
         ) values ($1,$2,$3,$4,'inward','grn',$5,$6,0,$7,0,$7)`,
        [input.inwardDate, lot.id, input.godownId, input.gradeId, grnNo, input.bags, netKg],
      );
    }

    await audit(query, "create", "inward", grnNo, `Received ${input.bags} bags as ${lotNo}, quality ${result}`);
    return { grnNo, lotNo, result, amount, inwardId: inward.id, lotId: lot.id };
  });
}

export type SaleLineInput = { lotId: number; bags: number; ratePerQtl: number };

export async function createSale(input: {
  saleDate: string;
  customerId: number;
  vehicleNo: string;
  notes: string;
  lines: SaleLineInput[];
}) {
  if (!input.lines.length) throw new Error("Add at least one lot to the sale.");
  const seen = new Set<number>();
  for (const line of input.lines) {
    if (seen.has(line.lotId)) throw new Error("The same lot cannot be added twice on one sale.");
    seen.add(line.lotId);
  }
  return withTx(async (query) => {
    const settings = (await query<{
      sale_prefix: string;
      invoice_prefix: string;
      gst_rate: string;
      credit_days: number;
      bag_weight_kg: string;
    }>("select sale_prefix, invoice_prefix, gst_rate, credit_days, bag_weight_kg from company_settings where id = 1"))[0];

    const customer = (await query<{ name: string; credit_limit: string; credit_days: number | null }>(
      "select name, credit_limit, credit_days from customers where id = $1 and active = true",
      [input.customerId],
    ))[0];
    if (!customer) throw new Error("Customer not found.");

    const prepared: Array<{
      lotId: number;
      gradeId: number;
      godownId: number;
      bags: number;
      netKg: number;
      rate: number;
      amount: number;
      remainingKg: number;
      remainingBags: number;
      lotNo: string;
    }> = [];

    for (const line of input.lines) {
      if (line.bags <= 0) throw new Error("Each sale line needs bags greater than zero.");
      if (line.ratePerQtl <= 0) throw new Error("Sale rate must be greater than zero.");
      const lot = (await query<{
        id: number;
        lot_no: string;
        grade_id: number;
        godown_id: number;
        remaining_kg: string;
        remaining_bags: number;
        bag_weight_kg: string;
        status: string;
      }>("select id, lot_no, grade_id, godown_id, remaining_kg, remaining_bags, bag_weight_kg, status from lots where id = $1 for update", [line.lotId]))[0];
      if (!lot) throw new Error("Lot not found.");
      if (lot.status !== "available") throw new Error(`Lot ${lot.lot_no} is ${lot.status} and cannot be sold.`);
      if (line.bags > Number(lot.remaining_bags)) {
        throw new Error(`Lot ${lot.lot_no} has only ${lot.remaining_bags} bags left.`);
      }
      const remainingBags = Number(lot.remaining_bags);
      const remainingKg = num(lot.remaining_kg);
      const netKg = line.bags >= remainingBags
        ? remainingKg
        : Math.round((line.bags * remainingKg / remainingBags) * 1000) / 1000;
      if (netKg <= 0 || netKg - remainingKg > 0.001) {
        throw new Error(`Lot ${lot.lot_no} has only ${remainingKg} kg left.`);
      }
      const amount = Math.round((netKg / 100) * line.ratePerQtl * 100) / 100;
      prepared.push({
        lotId: lot.id,
        gradeId: lot.grade_id,
        godownId: lot.godown_id,
        bags: line.bags,
        netKg,
        rate: line.ratePerQtl,
        amount,
        remainingKg: num(lot.remaining_kg) - netKg,
        remainingBags: Number(lot.remaining_bags) - line.bags,
        lotNo: lot.lot_no,
      });
    }

    const subtotal = prepared.reduce((sum, line) => sum + line.amount, 0);
    const gstRate = num(settings?.gst_rate);
    const gstAmount = Math.round(subtotal * gstRate) / 100;
    const total = Math.round((subtotal + gstAmount) * 100) / 100;

    const dueNow = num((await query<{ due: string }>(
      `select coalesce(sum(due_amount),0) + coalesce((select opening_balance from customers where id = $1),0) as due
       from invoices where customer_id = $1 and status in ('unpaid','partial')`,
      [input.customerId],
    ))[0]?.due);
    if (num(customer.credit_limit) > 0 && dueNow + total > num(customer.credit_limit)) {
      throw new Error(
        `${customer.name} would exceed the credit limit of ₹${num(customer.credit_limit).toLocaleString("en-IN")}.`,
      );
    }

    const saleNo = await nextNumber(query, "SO", settings?.sale_prefix ?? "SO");
    const sale = (await query<{ id: number }>(
      `insert into sales (sale_no, sale_date, customer_id, vehicle_no, status, subtotal, gst_amount, total, notes)
       values ($1,$2,$3,$4,'confirmed',$5,$6,$7,$8) returning id`,
      [saleNo, input.saleDate, input.customerId, input.vehicleNo || null, subtotal, gstAmount, total, input.notes || null],
    ))[0];

    for (const line of prepared) {
      await query(
        `insert into sale_lines (sale_id, lot_id, grade_id, godown_id, bags, net_kg, rate_per_qtl, amount)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [sale.id, line.lotId, line.gradeId, line.godownId, line.bags, line.netKg, line.rate, line.amount],
      );
      const status = line.remainingBags <= 0 || line.remainingKg <= 0.001 ? "exhausted" : "available";
      await query(
        "update lots set remaining_kg = $1, remaining_bags = $2, status = $3 where id = $4",
        [Math.max(0, line.remainingKg), Math.max(0, line.remainingBags), status, line.lotId],
      );
      await query(
        `insert into stock_ledger (
           txn_date, lot_id, godown_id, grade_id, txn_type, ref_type, ref_no,
           bags_in, bags_out, kg_in, kg_out, balance_kg
         ) values ($1,$2,$3,$4,'outward','sale',$5,0,$6,0,$7,$8)`,
        [input.saleDate, line.lotId, line.godownId, line.gradeId, saleNo, line.bags, line.netKg, Math.max(0, line.remainingKg)],
      );
    }

    const invoiceNo = await nextNumber(query, "INV", settings?.invoice_prefix ?? "INV");
    const dueDate = addDays(input.saleDate, Number(customer.credit_days ?? settings?.credit_days ?? 15));
    const invoice = (await query<{ id: number }>(
      `insert into invoices (
         invoice_no, sale_id, invoice_date, customer_id, subtotal, gst_rate, gst_amount, total,
         paid_amount, due_amount, status, due_date
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,0,$8,'unpaid',$9) returning id`,
      [invoiceNo, sale.id, input.saleDate, input.customerId, subtotal, gstRate, gstAmount, total, dueDate],
    ))[0];

    await audit(query, "create", "sale", saleNo, `Sold to ${customer.name}, invoice ${invoiceNo}, ${total}`);
    return { saleNo, invoiceNo, saleId: sale.id, invoiceId: invoice.id, total };
  });
}

export async function recordPayment(input: {
  paymentDate: string;
  partyType: "customer" | "supplier";
  customerId?: number;
  supplierId?: number;
  invoiceId?: number;
  inwardId?: number;
  amount: number;
  mode: string;
  reference: string;
  notes: string;
}) {
  if (input.amount <= 0) throw new Error("Payment amount must be greater than zero.");
  return withTx(async (query) => {
    const settings = (await query<{ receipt_prefix: string; payment_prefix: string }>(
      "select receipt_prefix, payment_prefix from company_settings where id = 1",
    ))[0];

    if (input.partyType === "customer") {
      if (!input.invoiceId || !input.customerId) throw new Error("Choose the customer invoice.");
      const invoice = (await query<{
        invoice_no: string;
        due_amount: string;
        paid_amount: string;
        total: string;
        customer_id: number;
        status: string;
      }>("select invoice_no, due_amount, paid_amount, total, customer_id, status from invoices where id = $1 for update", [input.invoiceId]))[0];
      if (!invoice) throw new Error("Invoice not found.");
      if (invoice.customer_id !== input.customerId) throw new Error("The receipt customer must match the invoice.");
      if (invoice.status === "paid" || invoice.status === "cancelled") throw new Error("This invoice is already closed.");
      if (input.amount - num(invoice.due_amount) > 0.009) {
        throw new Error(`Payment cannot exceed the due amount of ₹${num(invoice.due_amount).toLocaleString("en-IN")}.`);
      }
      const paid = num(invoice.paid_amount) + input.amount;
      const due = Math.max(0, num(invoice.total) - paid);
      const status = due <= 0.009 ? "paid" : "partial";
      await query(
        "update invoices set paid_amount = $1, due_amount = $2, status = $3 where id = $4",
        [paid, due, status, input.invoiceId],
      );
      const paymentNo = await nextNumber(query, "RCPT", settings?.receipt_prefix ?? "RCPT");
      await query(
        `insert into payments (payment_no, payment_date, party_type, customer_id, invoice_id, amount, mode, reference, notes)
         values ($1,$2,'customer',$3,$4,$5,$6,$7,$8)`,
        [paymentNo, input.paymentDate, input.customerId, input.invoiceId, input.amount, input.mode, input.reference || null, input.notes || null],
      );
      await audit(query, "create", "payment", paymentNo, `Received ₹${input.amount} against ${invoice.invoice_no}`);
      return { paymentNo, status, due };
    }

    if (!input.supplierId) throw new Error("Choose the supplier.");
    const paymentNo = await nextNumber(query, "PAY", settings?.payment_prefix ?? "PAY");
    await query(
      `insert into payments (payment_no, payment_date, party_type, supplier_id, inward_id, amount, mode, reference, notes)
       values ($1,$2,'supplier',$3,$4,$5,$6,$7,$8)`,
      [paymentNo, input.paymentDate, input.supplierId, input.inwardId || null, input.amount, input.mode, input.reference || null, input.notes || null],
    );
    await audit(query, "create", "payment", paymentNo, `Paid ₹${input.amount} to supplier`);
    return { paymentNo, status: "posted", due: 0 };
  });
}

export async function releaseLot(lotId: number, remarks: string, moisturePct?: number, foreignMatterPct?: number, brokenPct?: number) {
  return withTx(async (query) => {
    const lot = (await query<{ lot_no: string; status: string; remaining_kg: string; moisture_pct: string; grade_id: number }>(
      "select lot_no, status, remaining_kg, moisture_pct, grade_id from lots where id = $1 for update",
      [lotId],
    ))[0];
    if (!lot) throw new Error("Lot not found.");
    if (lot.status !== "hold") throw new Error("Only lots on hold can be released.");
    const moisture = moisturePct && moisturePct > 0 ? moisturePct : num(lot.moisture_pct);
    const grade = (await query<{ max_moisture: string; max_foreign_matter: string }>(
      "select max_moisture, max_foreign_matter from grades where id = $1",
      [lot.grade_id],
    ))[0];
    const fm = foreignMatterPct ?? 1.2;
    if (grade && (moisture > num(grade.max_moisture) || fm > num(grade.max_foreign_matter))) {
      throw new Error("Recheck is still outside the grade limit. Keep the lot on hold.");
    }
    await query("update lots set status = 'available', moisture_pct = $1 where id = $2", [moisture, lotId]);
    await query(
      `insert into quality_checks (lot_id, checked_on, moisture_pct, foreign_matter_pct, broken_pct, weevil, result, inspector, remarks)
       values ($1,$2,$3,$4,$5,false,'pass',$6,$7)`,
      [lotId, todayIso(), moisture, fm, brokenPct ?? 1.5, actorName(), remarks || "Released after recheck"],
    );
    await audit(query, "release", "lot", lot.lot_no, remarks || "Lot released to available stock");
    return lot.lot_no;
  });
}
