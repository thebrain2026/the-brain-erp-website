"use client";

import { useMemo, useState } from "react";
import { paymentAction } from "@/app/actions";

type Invoice = { id: number; invoice_no: string; due_amount: number; customer_id: number; name: string };

export function PaymentForm({
  invoices,
  suppliers,
  today,
}: {
  invoices: Invoice[];
  suppliers: Array<{ id: number; name: string }>;
  today: string;
}) {
  const [partyType, setPartyType] = useState<"customer" | "supplier">("customer");
  const [invoiceId, setInvoiceId] = useState(invoices[0] ? String(invoices[0].id) : "");
  const invoice = useMemo(() => invoices.find((row) => String(row.id) === invoiceId), [invoices, invoiceId]);

  return (
    <form action={paymentAction} className="card">
      <div className="form-grid">
        <div className="field"><label>Date</label><input type="date" name="paymentDate" defaultValue={today} required /></div>
        <div className="field">
          <label>Party type</label>
          <select name="partyType" value={partyType} onChange={(e) => setPartyType(e.target.value === "supplier" ? "supplier" : "customer")}>
            <option value="customer">Customer receipt</option>
            <option value="supplier">Supplier payment</option>
          </select>
        </div>
        {partyType === "customer" ? (
          <>
            <div className="field">
              <label>Open invoice</label>
              <select name="invoiceId" value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)} required>
                <option value="">Choose invoice</option>
                {invoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoice_no} · {inv.name} · due {inv.due_amount.toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Customer</label>
              <input value={invoice?.name ?? ""} readOnly />
              <input type="hidden" name="customerId" value={invoice?.customer_id ?? ""} />
            </div>
          </>
        ) : (
          <div className="field">
            <label>Supplier</label>
            <select name="supplierId" required>
              <option value="">Choose supplier</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}
        <div className="field"><label>Amount</label><input type="number" name="amount" min={1} step="0.01" defaultValue={invoice ? invoice.due_amount : 1000} required /></div>
        <div className="field">
          <label>Mode</label>
          <select name="mode" defaultValue="neft">
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="neft">NEFT</option>
            <option value="rtgs">RTGS</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>
        <div className="field"><label>Reference</label><input name="reference" placeholder="UTR / cheque no" /></div>
        <div className="field full"><label>Notes</label><input name="notes" /></div>
      </div>
      <div className="actions" style={{ marginTop: 14 }}>
        <button className="btn gold" type="submit">Save payment</button>
      </div>
    </form>
  );
}
