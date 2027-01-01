import { sql } from "@/lib/db";

export default async function GradesPage() {
  const rows = await sql<Record<string, unknown>>("select * from grades order by code");
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Maize grades</h1>
          <p className="lead">Quality limits used by the automatic inward check.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Description</th><th className="num">Max moisture</th><th className="num">Max FM</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.code)}</td>
                <td>{String(row.name)}</td>
                <td>{String(row.description ?? "")}</td>
                <td className="num">{Number(row.max_moisture).toFixed(2)}%</td>
                <td className="num">{Number(row.max_foreign_matter).toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
