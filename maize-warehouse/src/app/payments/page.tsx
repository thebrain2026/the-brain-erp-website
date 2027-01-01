import Link from "next/link";
import { cancelPaymentAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { displayDate, inr } from "@/lib/format";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select p.*, c.name as customer, s.name as supplier, i.invoice_no
     from payments p
     left join customers c on c.id = p.customer_id
     left join suppliers s on s.id = p.supplier_id
     left join invoices i on i.id = p.invoice_id
     order by p.payment_date desc, p.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Payments</h1>
          <p className="lead">Customer receipts reduce invoice dues. A wrong receipt can be cancelled and the due is restored.</p>
        </div>
        <Link className="btn gold" href="/payments/new">Record payment</Link>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <div className="table-card">
        <table>
          <thead>
            <tr><th>No</th><th>Date</th><th>Party</th><th>Against</th><th>Mode</th><th className="num">Amount</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.payment_no)}{row.cancelled ? <div className="muted">Cancelled</div> : null}</td>
                <td>{displayDate(row.payment_date)}</td>
                <td>{String(row.customer ?? row.supplier ?? "—")}</td>
                <td>{String(row.invoice_no ?? row.party_type)}</td>
                <td>{String(row.mode)}</td>
                <td className="num">{inr(Number(row.amount))}</td>
                <td>
                  {!row.cancelled && (
                    <form action={cancelPaymentAction}>
                      <input type="hidden" name="id" value={String(row.id)} />
                      <button className="btn ghost" type="submit">Cancel</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
