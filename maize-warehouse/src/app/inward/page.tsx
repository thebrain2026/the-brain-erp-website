import Link from "next/link";
import { cancelInwardAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { displayDate, inr, kg } from "@/lib/format";

export default async function InwardPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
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
          <p className="lead">Goods receipt notes create the lot, quality check, and stock ledger in one posting. A wrong GRN can be cancelled if the lot is still untouched.</p>
        </div>
        <Link className="btn gold" href="/inward/new">New inward</Link>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>GRN</th><th>Date</th><th>Supplier</th><th>Lot</th><th>Grade</th>
              <th className="num">Net</th><th className="num">Amount</th><th>Quality</th><th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.grn_no)}{row.cancelled ? <div className="muted">Cancelled</div> : null}</td>
                <td>{displayDate(row.inward_date)}</td>
                <td>{String(row.supplier)}</td>
                <td>{String(row.lot_no ?? "—")}</td>
                <td>{String(row.grade)}</td>
                <td className="num">{kg(Number(row.net_kg))}</td>
                <td className="num">{inr(Number(row.amount))}</td>
                <td><span className={`badge ${row.cancelled ? "cancelled" : String(row.quality_result)}`}>{row.cancelled ? "cancelled" : String(row.quality_result)}</span></td>
                <td>
                  {!row.cancelled && (
                    <form action={cancelInwardAction}>
                      <input type="hidden" name="id" value={String(row.id)} />
                      <button className="btn ghost" type="submit">Cancel</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
