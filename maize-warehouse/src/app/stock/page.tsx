import Link from "next/link";
import { sql } from "@/lib/db";
import { displayDate, kg, qty } from "@/lib/format";

export default async function StockPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const q = await searchParams;
  const lots = await sql<Record<string, unknown>>(
    `select l.*, g.name as grade, d.name as godown, s.name as supplier
     from lots l
     join grades g on g.id = l.grade_id
     join godowns d on d.id = l.godown_id
     left join suppliers s on s.id = l.supplier_id
     order by l.received_on desc, l.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Lots and stock</h1>
          <p className="lead">Each inward creates a lot with grade, moisture, bags, and remaining weight.</p>
        </div>
        <div className="actions">
          <Link className="btn ghost" href="/stock/opening">Opening stock</Link>
          <Link className="btn ghost" href="/stock/transfer">Transfer</Link>
          <Link className="btn" href="/stock/adjust">Adjust</Link>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Lot</th><th>Grade</th><th>Godown</th><th>Received</th>
              <th className="num">Moisture</th><th className="num">Bags left</th><th className="num">Kg left</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {lots.map((lot) => (
              <tr key={String(lot.id)}>
                <td>{String(lot.lot_no)}<div className="muted">{String(lot.supplier ?? "")}</div></td>
                <td>{String(lot.grade)}</td>
                <td>{String(lot.godown)}</td>
                <td>{displayDate(lot.received_on)}</td>
                <td className="num">{Number(lot.moisture_pct).toFixed(2)}%</td>
                <td className="num">{qty(Number(lot.remaining_bags))}</td>
                <td className="num">{kg(Number(lot.remaining_kg))}</td>
                <td><span className={`badge ${String(lot.status)}`}>{String(lot.status)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
