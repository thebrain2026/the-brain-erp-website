import { sql } from "@/lib/db";
import { kg } from "@/lib/format";

export default async function GodownsPage() {
  const rows = await sql<Record<string, unknown>>(
    `select d.*, coalesce(sum(l.remaining_kg),0) as stock_kg, coalesce(sum(l.remaining_bags),0) as bags
     from godowns d
     left join lots l on l.godown_id = d.id and l.status in ('available','hold')
     group by d.id order by d.code`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Godowns</h1>
          <p className="lead">Location-wise capacity and current maize holding.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Location</th><th className="num">Capacity</th><th className="num">Stock</th><th className="num">Fill</th></tr>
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
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
