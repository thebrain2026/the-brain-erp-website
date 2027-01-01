import { releaseLotAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { displayDate } from "@/lib/format";

export default async function QualityPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select qc.*, l.lot_no, l.status, g.name as grade
     from quality_checks qc
     join lots l on l.id = qc.lot_id
     join grades g on g.id = l.grade_id
     order by qc.checked_on desc, qc.id desc`,
  );
  const held = await sql<Record<string, unknown>>(
    "select id, lot_no, moisture_pct from lots where status = 'hold' order by lot_no",
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Quality checks</h1>
          <p className="lead">Moisture, foreign matter, and weevil decide pass, hold, or reject at inward. A held lot is released only after a recheck within the grade limit.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      {held.length > 0 && (
        <form action={releaseLotAction} className="card" style={{ marginBottom: 14 }}>
          <h2>Release a held lot</h2>
          <div className="form-grid">
            <div className="field">
              <label>Lot</label>
              <select name="lotId">{held.map((lot) => <option key={String(lot.id)} value={String(lot.id)}>{String(lot.lot_no)} · {Number(lot.moisture_pct).toFixed(2)}%</option>)}</select>
            </div>
            <div className="field"><label>Recheck moisture %</label><input type="number" name="moisturePct" step="0.01" min={0} required /></div>
            <div className="field"><label>Foreign matter %</label><input type="number" name="foreignMatterPct" step="0.01" min={0} defaultValue={1.2} required /></div>
            <div className="field"><label>Broken %</label><input type="number" name="brokenPct" step="0.01" min={0} defaultValue={1.5} required /></div>
            <div className="field full">
              <label>Recheck remarks</label>
              <input name="remarks" placeholder="Dried and rechecked, moisture within limit" />
            </div>
          </div>
          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn gold" type="submit">Release to available stock</button>
          </div>
        </form>
      )}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Lot</th><th>Grade</th><th className="num">Moisture</th>
              <th className="num">FM</th><th className="num">Broken</th><th>Result</th><th>Inspector</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{displayDate(row.checked_on)}</td>
                <td>{String(row.lot_no)}</td>
                <td>{String(row.grade)}</td>
                <td className="num">{Number(row.moisture_pct).toFixed(2)}%</td>
                <td className="num">{Number(row.foreign_matter_pct).toFixed(2)}%</td>
                <td className="num">{Number(row.broken_pct).toFixed(2)}%</td>
                <td><span className={`badge ${String(row.result)}`}>{String(row.result)}</span></td>
                <td>{String(row.inspector)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
