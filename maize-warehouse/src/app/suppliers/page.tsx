import { supplierAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { inr } from "@/lib/format";

export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; edit?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select s.*,
            coalesce((select sum(amount) from inwards where supplier_id = s.id and cancelled = false),0) as purchases,
            coalesce((select sum(amount) from payments where supplier_id = s.id and cancelled = false),0) as paid
     from suppliers s order by s.name`,
  );
  const edit = rows.find((row) => String(row.id) === q.edit);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Suppliers</h1>
          <p className="lead">Farmers and traders who send maize into the godowns.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={supplierAction} className="card" style={{ marginBottom: 14 }}>
        <h2>{edit ? `Edit ${String(edit.name)}` : "Add supplier"}</h2>
        {edit && <input type="hidden" name="id" value={String(edit.id)} />}
        <div className="form-grid">
          <div className="field"><label>Code</label><input name="code" defaultValue={String(edit?.code ?? "")} required /></div>
          <div className="field"><label>Name</label><input name="name" defaultValue={String(edit?.name ?? "")} required /></div>
          <div className="field"><label>Phone</label><input name="phone" defaultValue={String(edit?.phone ?? "")} /></div>
          <div className="field"><label>GSTIN</label><input name="gstin" defaultValue={String(edit?.gstin ?? "")} /></div>
          <div className="field"><label>Address</label><input name="address" defaultValue={String(edit?.address ?? "")} /></div>
          <div className="field"><label>City</label><input name="city" defaultValue={String(edit?.city ?? "")} /></div>
          <div className="field"><label>Opening balance</label><input type="number" name="openingBalance" step="0.01" defaultValue={String(edit?.opening_balance ?? 0)} /></div>
          <div className="field"><label><input type="checkbox" name="active" defaultChecked={edit ? Boolean(edit.active) : true} /> Active</label></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save supplier</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>City</th><th>Phone</th><th className="num">Purchases</th><th className="num">Payable</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.code)}</td>
                <td>{String(row.name)}</td>
                <td>{String(row.city ?? "")}</td>
                <td>{String(row.phone ?? "")}</td>
                <td className="num">{inr(Number(row.purchases))}</td>
                <td className="num">{inr(Number(row.opening_balance) + Number(row.purchases) - Number(row.paid))}</td>
                <td><a href={`/suppliers?edit=${row.id}`}>Edit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
