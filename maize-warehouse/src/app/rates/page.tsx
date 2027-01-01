import { rateAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { displayDate, inr, todayIso } from "@/lib/format";

export default async function RatesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const grades = await sql<{ id: number; name: string }>("select id, name from grades where active = true order by code");
  const rows = await sql<Record<string, unknown>>(
    `select r.*, g.name as grade from rates r join grades g on g.id = r.grade_id
     order by r.effective_from desc, g.code, r.kind`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Rates</h1>
          <p className="lead">Purchase and sale rates per quintal. New documents pick the latest rate on or before the date.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={rateAction} className="card" style={{ marginBottom: 14 }}>
        <h2>Add or update a rate</h2>
        <div className="form-grid">
          <div className="field">
            <label>Grade</label>
            <select name="gradeId">{grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
          </div>
          <div className="field">
            <label>Kind</label>
            <select name="kind" defaultValue="sale">
              <option value="sale">Sale</option>
              <option value="purchase">Purchase</option>
            </select>
          </div>
          <div className="field"><label>Rate / qtl</label><input type="number" name="ratePerQtl" min={1} step="0.01" required /></div>
          <div className="field"><label>Effective from</label><input type="date" name="effectiveFrom" defaultValue={todayIso()} required /></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save rate</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Effective</th><th>Grade</th><th>Kind</th><th className="num">Rate / qtl</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{displayDate(row.effective_from)}</td>
                <td>{String(row.grade)}</td>
                <td>{String(row.kind)}</td>
                <td className="num">{inr(Number(row.rate_per_qtl))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
