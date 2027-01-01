import { paymentAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function NewPaymentPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const invoices = await sql<Record<string, unknown>>(
    `select i.id, i.invoice_no, i.due_amount, i.customer_id, c.name
     from invoices i join customers c on c.id = i.customer_id
     where i.status in ('unpaid','partial') order by i.invoice_date`,
  );
  const suppliers = await sql<{ id: number; name: string }>("select id, name from suppliers where active = true order by name");
  const first = invoices[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Record payment</h1>
          <p className="lead">A customer receipt cannot exceed the invoice due. Status moves to partial or paid automatically.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={paymentAction} className="card">
        <div className="form-grid">
          <div className="field"><label>Date</label><input type="date" name="paymentDate" defaultValue={todayIso()} required /></div>
          <div className="field">
            <label>Party type</label>
            <select name="partyType" defaultValue="customer">
              <option value="customer">Customer receipt</option>
              <option value="supplier">Supplier payment</option>
            </select>
          </div>
          <div className="field">
            <label>Open invoice</label>
            <select name="invoiceId" defaultValue={first ? String(first.id) : ""}>
              <option value="">None</option>
              {invoices.map((inv) => (
                <option key={String(inv.id)} value={String(inv.id)}>
                  {String(inv.invoice_no)} · {String(inv.name)} · due {Number(inv.due_amount).toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Customer</label>
            <select name="customerId" defaultValue={first ? String(first.customer_id) : ""}>
              <option value="">None</option>
              {invoices.map((inv) => (
                <option key={`c-${String(inv.id)}`} value={String(inv.customer_id)}>{String(inv.name)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Supplier</label>
            <select name="supplierId">
              <option value="">None</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="field"><label>Amount</label><input type="number" name="amount" min={1} step="0.01" defaultValue={first ? Number(first.due_amount) : 1000} required /></div>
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
    </>
  );
}
