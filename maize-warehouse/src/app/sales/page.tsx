import Link from "next/link";
import { cancelSaleAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { displayDate, inr } from "@/lib/format";

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select s.*, c.name as customer, i.invoice_no, i.id as invoice_id, i.paid_amount
     from sales s
     join customers c on c.id = s.customer_id
     left join invoices i on i.sale_id = s.id
     order by s.sale_date desc, s.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Sales</h1>
          <p className="lead">A confirmed sale reduces lot stock, writes the ledger, and raises the invoice. Cancel restores stock if no receipt is posted.</p>
        </div>
        <Link className="btn gold" href="/sales/new">New sale</Link>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Sale</th><th>Date</th><th>Customer</th><th>Invoice</th><th className="num">Total</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.sale_no)}</td>
                <td>{displayDate(row.sale_date)}</td>
                <td>{String(row.customer)}</td>
                <td>{row.invoice_id ? <Link href={`/invoices/${row.invoice_id}`}>{String(row.invoice_no)}</Link> : "—"}</td>
                <td className="num">{inr(Number(row.total))}</td>
                <td><span className={`badge ${String(row.status)}`}>{String(row.status)}</span></td>
                <td>
                  {row.status === "confirmed" && Number(row.paid_amount ?? 0) <= 0 && (
                    <form action={cancelSaleAction}>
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
