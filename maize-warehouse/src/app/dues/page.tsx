import Link from "next/link";
import { sql } from "@/lib/db";
import { displayDate, inr } from "@/lib/format";

export default async function DuesPage() {
  const customers = await sql<Record<string, unknown>>(
    `select c.id, c.name, c.credit_limit, c.opening_balance,
            coalesce(sum(i.due_amount),0) as invoice_due
     from customers c
     left join invoices i on i.customer_id = c.id and i.status in ('unpaid','partial')
     group by c.id order by (coalesce(sum(i.due_amount),0) + c.opening_balance) desc`,
  );
  const invoices = await sql<Record<string, unknown>>(
    `select i.*, c.name as customer from invoices i join customers c on c.id = i.customer_id
     where i.status in ('unpaid','partial') order by i.due_date`,
  );
  const suppliers = await sql<Record<string, unknown>>(
    `select s.id, s.name, s.opening_balance,
            coalesce((select sum(amount) from inwards where supplier_id = s.id and cancelled = false),0) as purchases,
            coalesce((select sum(amount) from payments where supplier_id = s.id and cancelled = false),0) as paid
     from suppliers s order by s.name`,
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dues</h1>
          <p className="lead">Customer outstanding and supplier payable, including opening balances.</p>
        </div>
      </div>
      <div className="grid-2">
        <div className="table-card">
          <table>
            <thead><tr><th>Customer</th><th className="num">Outstanding</th><th className="num">Credit limit</th></tr></thead>
            <tbody>
              {customers.map((row) => (
                <tr key={String(row.id)}>
                  <td>{String(row.name)}</td>
                  <td className="num">{inr(Number(row.invoice_due) + Number(row.opening_balance))}</td>
                  <td className="num">{inr(Number(row.credit_limit))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-card">
          <table>
            <thead><tr><th>Supplier</th><th className="num">Payable</th></tr></thead>
            <tbody>
              {suppliers.map((row) => (
                <tr key={String(row.id)}>
                  <td>{String(row.name)}</td>
                  <td className="num">{inr(Number(row.opening_balance) + Number(row.purchases) - Number(row.paid))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="table-card" style={{ marginTop: 14 }}>
        <table>
          <thead><tr><th>Invoice</th><th>Customer</th><th>Due date</th><th className="num">Due</th><th>Status</th></tr></thead>
          <tbody>
            {invoices.map((row) => (
              <tr key={String(row.id)}>
                <td><Link href={`/invoices/${row.id}`}>{String(row.invoice_no)}</Link></td>
                <td>{String(row.customer)}</td>
                <td>{displayDate(row.due_date)}</td>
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
