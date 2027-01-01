import { godownAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { kg } from "@/lib/format";

export default async function GodownsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; edit?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select d.*, coalesce(sum(l.remaining_kg),0) as stock_kg, coalesce(sum(l.remaining_bags),0) as bags
     from godowns d
     left join lots l on l.godown_id = d.id and l.status in ('available','hold')
     group by d.id order by d.code`,
  );
  const edit = rows.find((row) => String(row.id) === q.edit);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Godowns</h1>
          <p className="lead">Location-wise capacity and current maize holding.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={godownAction} className="card" style={{ marginBottom: 14 }}>
        <h2>{edit ? `Edit ${String(edit.name)}` : "Add godown"}</h2>
        {edit && <input type="hidden" name="id" value={String(edit.id)} />}
        <div className="form-grid">
          <div className="field"><label>Code</label><input name="code" defaultValue={String(edit?.code ?? "")} required /></div>
          <div className="field"><label>Name</label><input name="name" defaultValue={String(edit?.name ?? "")} required /></div>
          <div className="field"><label>Location</label><input name="location" defaultValue={String(edit?.location ?? "")} required /></div>
          <div className="field"><label>Capacity kg</label><input type="number" name="capacityKg" defaultValue={String(edit?.capacity_kg ?? 100000)} required /></div>
          <div className="field"><label><input type="checkbox" name="active" defaultChecked={edit ? Boolean(edit.active) : true} /> Active</label></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save godown</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Location</th><th className="num">Capacity</th><th className="num">Stock</th><th className="num">Fill</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const fill = Number(row.capacity_kg) ? (Number(row.stock_kg) / Number(row.capacity_kg)) * 100 : 0;
              return (
                <tr key={String(row.id)}>
                  <td>{String(row.code)}</td>
                  <td>{String(row.name)}</td>
                  <td>{String(row.location)}</td>
                  <td className="num">{kg(Number(row.capacity_kg))}</td>
                  <td className="num">{kg(Number(row.stock_kg))}</td>
                  <td className="num">{fill.toFixed(1)}%</td>
                  <td><a href={`/godowns?edit=${row.id}`}>Edit</a></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
