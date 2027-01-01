import { sql } from "@/lib/db";
import { displayDate, kg } from "@/lib/format";

export default async function LedgerPage() {
  const rows = await sql<Record<string, unknown>>(
    `select sl.*, l.lot_no, g.name as grade, d.name as godown
     from stock_ledger sl
     join lots l on l.id = sl.lot_id
     join grades g on g.id = sl.grade_id
     join godowns d on d.id = sl.godown_id
     order by sl.txn_date desc, sl.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Stock ledger</h1>
          <p className="lead">Every inward and sale writes a ledger line and updates lot balance automatically.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Lot</th><th>Grade</th><th>Godown</th><th>Ref</th>
              <th className="num">In</th><th className="num">Out</th><th className="num">Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{displayDate(row.txn_date)}</td>
                <td>{String(row.lot_no)}</td>
                <td>{String(row.grade)}</td>
                <td>{String(row.godown)}</td>
                <td>{String(row.ref_no)}</td>
                <td className="num">{Number(row.kg_in) ? kg(Number(row.kg_in)) : "—"}</td>
                <td className="num">{Number(row.kg_out) ? kg(Number(row.kg_out)) : "—"}</td>
                <td className="num">{kg(Number(row.balance_kg))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
