import Link from "next/link";
import { sql } from "@/lib/db";
import { displayDate, inr } from "@/lib/format";

export default async function InvoicesPage() {
  const rows = await sql<Record<string, unknown>>(
    `select i.*, c.name as customer from invoices i join customers c on c.id = i.customer_id
     order by i.invoice_date desc, i.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Invoices</h1>
          <p className="lead">Invoice numbers, GST, paid amount, and due are calculated when the sale is posted.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Invoice</th><th>Date</th><th>Customer</th><th className="num">Total</th><th className="num">Due</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td><Link href={`/invoices/${row.id}`}>{String(row.invoice_no)}</Link></td>
                <td>{displayDate(row.invoice_date)}</td>
                <td>{String(row.customer)}</td>
                <td className="num">{inr(Number(row.total))}</td>
                <td className="num">{inr(Number(row.due_amount))}</td>
                <td><span className={`badge ${String(row.status)}`}>{String(row.status)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
