import { customerAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { inr } from "@/lib/format";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; edit?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select c.*, coalesce(sum(i.due_amount),0) as due
     from customers c
     left join invoices i on i.customer_id = c.id and i.status in ('unpaid','partial')
     group by c.id order by c.name`,
  );
  const edit = rows.find((row) => String(row.id) === q.edit);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="lead">Buyers, credit limits, credit days, and live outstanding.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={customerAction} className="card" style={{ marginBottom: 14 }}>
        <h2>{edit ? `Edit ${String(edit.name)}` : "Add customer"}</h2>
        {edit && <input type="hidden" name="id" value={String(edit.id)} />}
        <div className="form-grid">
          <div className="field"><label>Code</label><input name="code" defaultValue={String(edit?.code ?? "")} required /></div>
          <div className="field"><label>Name</label><input name="name" defaultValue={String(edit?.name ?? "")} required /></div>
          <div className="field"><label>Phone</label><input name="phone" defaultValue={String(edit?.phone ?? "")} /></div>
          <div className="field"><label>GSTIN</label><input name="gstin" defaultValue={String(edit?.gstin ?? "")} /></div>
          <div className="field"><label>Address</label><input name="address" defaultValue={String(edit?.address ?? "")} /></div>
          <div className="field"><label>City</label><input name="city" defaultValue={String(edit?.city ?? "")} /></div>
          <div className="field"><label>Credit limit</label><input type="number" name="creditLimit" step="0.01" defaultValue={String(edit?.credit_limit ?? 0)} /></div>
          <div className="field"><label>Credit days</label><input type="number" name="creditDays" defaultValue={edit?.credit_days == null ? "" : String(edit.credit_days)} placeholder="Company default" /></div>
          <div className="field"><label>Opening balance</label><input type="number" name="openingBalance" step="0.01" defaultValue={String(edit?.opening_balance ?? 0)} /></div>
          <div className="field"><label><input type="checkbox" name="active" defaultChecked={edit ? Boolean(edit.active) : true} /> Active</label></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save customer</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>City</th><th>Phone</th><th>GSTIN</th><th className="num">Due</th><th className="num">Limit</th><th></th></tr>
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
                <td><a href={`/customers?edit=${row.id}`}>Edit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
