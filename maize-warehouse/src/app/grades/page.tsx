import { gradeAction } from "@/app/actions";
import { sql } from "@/lib/db";

export default async function GradesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; edit?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>("select * from grades order by code");
  const edit = rows.find((row) => String(row.id) === q.edit);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Maize grades</h1>
          <p className="lead">Quality limits used by the automatic inward check.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={gradeAction} className="card" style={{ marginBottom: 14 }}>
        <h2>{edit ? `Edit ${String(edit.name)}` : "Add grade"}</h2>
        {edit && <input type="hidden" name="id" value={String(edit.id)} />}
        <div className="form-grid">
          <div className="field"><label>Code</label><input name="code" defaultValue={String(edit?.code ?? "")} required /></div>
          <div className="field"><label>Name</label><input name="name" defaultValue={String(edit?.name ?? "")} required /></div>
          <div className="field full"><label>Description</label><input name="description" defaultValue={String(edit?.description ?? "")} /></div>
          <div className="field"><label>Max moisture %</label><input type="number" step="0.01" name="maxMoisture" defaultValue={String(edit?.max_moisture ?? 14)} required /></div>
          <div className="field"><label>Max foreign matter %</label><input type="number" step="0.01" name="maxForeignMatter" defaultValue={String(edit?.max_foreign_matter ?? 2)} required /></div>
          <div className="field"><label><input type="checkbox" name="active" defaultChecked={edit ? Boolean(edit.active) : true} /> Active</label></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save grade</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Description</th><th className="num">Max moisture</th><th className="num">Max FM</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.code)}</td>
                <td>{String(row.name)}</td>
                <td>{String(row.description ?? "")}</td>
                <td className="num">{Number(row.max_moisture).toFixed(2)}%</td>
                <td className="num">{Number(row.max_foreign_matter).toFixed(2)}%</td>
                <td><a href={`/grades?edit=${row.id}`}>Edit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
