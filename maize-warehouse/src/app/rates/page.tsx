import { sql } from "@/lib/db";
import { displayDate, inr } from "@/lib/format";

export default async function RatesPage() {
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
