import { sql } from "@/lib/db";
import { inr } from "@/lib/format";

export default async function CustomersPage() {
  const rows = await sql<Record<string, unknown>>(
    `select c.*, coalesce(sum(i.due_amount),0) as due
     from customers c
     left join invoices i on i.customer_id = c.id and i.status in ('unpaid','partial')
     group by c.id order by c.name`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="lead">Buyers, credit limits, and live outstanding.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>City</th><th>Phone</th><th>GSTIN</th><th className="num">Due</th><th className="num">Limit</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.code)}</td>
                <td>{String(row.name)}</td>
                <td>{String(row.city ?? "")}</td>
                <td>{String(row.phone ?? "")}</td>
                <td>{String(row.gstin ?? "—")}</td>
                <td className="num">{inr(Number(row.due) + Number(row.opening_balance))}</td>
                <td className="num">{inr(Number(row.credit_limit))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
