import { sql } from "@/lib/db";
import { inr } from "@/lib/format";

export default async function SuppliersPage() {
  const rows = await sql<Record<string, unknown>>(
    `select s.*,
            coalesce((select sum(amount) from inwards where supplier_id = s.id),0) as purchases,
            coalesce((select sum(amount) from payments where supplier_id = s.id),0) as paid
     from suppliers s order by s.name`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Suppliers</h1>
          <p className="lead">Farmers and traders who send maize into the godowns.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>City</th><th>Phone</th><th className="num">Purchases</th><th className="num">Payable</th></tr>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
