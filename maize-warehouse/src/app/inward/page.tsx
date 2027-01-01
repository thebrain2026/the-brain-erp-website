import Link from "next/link";
import { sql } from "@/lib/db";
import { displayDate, inr, kg } from "@/lib/format";

export default async function InwardPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>(
    `select i.*, s.name as supplier, g.name as grade, d.name as godown, l.lot_no
     from inwards i
     join suppliers s on s.id = i.supplier_id
     join grades g on g.id = i.grade_id
     join godowns d on d.id = i.godown_id
     left join lots l on l.id = i.lot_id
     order by i.inward_date desc, i.id desc`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Inward / GRN</h1>
          <p className="lead">Goods receipt notes create the lot, quality check, and stock ledger in one posting.</p>
        </div>
        <Link className="btn gold" href="/inward/new">New inward</Link>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>GRN</th><th>Date</th><th>Supplier</th><th>Lot</th><th>Grade</th>
              <th className="num">Net</th><th className="num">Amount</th><th>Quality</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.grn_no)}</td>
                <td>{displayDate(row.inward_date)}</td>
                <td>{String(row.supplier)}</td>
                <td>{String(row.lot_no ?? "—")}</td>
                <td>{String(row.grade)}</td>
                <td className="num">{kg(Number(row.net_kg))}</td>
                <td className="num">{inr(Number(row.amount))}</td>
                <td><span className={`badge ${String(row.quality_result)}`}>{String(row.quality_result)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
