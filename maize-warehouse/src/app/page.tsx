import Link from "next/link";
import { alerts, dashboard } from "@/lib/queries";
import { displayDate, inr, kg, qty } from "@/lib/format";

export default async function DashboardPage() {
  const [data, notes] = await Promise.all([dashboard(), alerts()]);
  const maxGrade = Math.max(...data.byGrade.map((g) => g.kg), 1);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Warehouse dashboard</h1>
          <p className="lead">Live maize stock, today’s movement, sales, and dues for Annapurna Maize Warehouse.</p>
        </div>
        <div className="actions">
          <Link className="btn gold" href="/inward/new">New inward</Link>
          <Link className="btn" href="/sales/new">New sale</Link>
        </div>
      </div>

      <section className="kpis">
        <article className="kpi"><span>Stock on hand</span><strong>{kg(data.stockKg)}</strong><em>{qty(data.stockBags)} bags · {qty(data.lots)} lots</em></article>
        <article className="kpi"><span>Available to sell</span><strong>{kg(data.availableKg)}</strong><em>{kg(data.holdKg)} on hold</em></article>
        <article className="kpi"><span>Sales this FY</span><strong>{inr(data.fySales)}</strong><em>{qty(data.fySaleCount)} invoices · {inr(data.monthSales)} this month</em></article>
        <article className="kpi"><span>Customer dues</span><strong>{inr(data.dues)}</strong><em>{qty(data.dueInvoices)} open invoices</em></article>
        <article className="kpi"><span>Today inward</span><strong>{kg(data.todayIn)}</strong><em>India business date</em></article>
        <article className="kpi"><span>Today outward</span><strong>{kg(data.todayOut)}</strong><em>Confirmed sales</em></article>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>Stock by grade</h2>
          <div className="bars">
            {data.byGrade.map((g) => (
              <div className="bar-row" key={g.code}>
                <span>{g.name}</span>
                <div className="bar"><i style={{ width: `${(g.kg / maxGrade) * 100}%` }} /></div>
                <span className="money">{kg(g.kg)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h2>Godown occupancy</h2>
          <div className="bars">
            {data.byGodown.map((d) => {
              const pct = d.capacity_kg ? (d.kg / d.capacity_kg) * 100 : 0;
              return (
                <div className="bar-row" key={d.code}>
                  <span>{d.name}</span>
                  <div className="bar"><i style={{ width: `${Math.min(pct, 100)}%` }} /></div>
                  <span className="money">{pct.toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="grid-2" style={{ marginTop: 14 }}>
        <div className="table-card">
          <table>
            <thead>
              <tr><th>Date</th><th>Lot</th><th>Ref</th><th>Type</th><th className="num">In</th><th className="num">Out</th></tr>
            </thead>
            <tbody>
              {data.recent.map((row, i) => (
                <tr key={i}>
                  <td>{displayDate(row.txn_date)}</td>
                  <td>{String(row.lot_no)}</td>
                  <td>{String(row.ref_no)}</td>
                  <td><span className={`badge ${String(row.txn_type)}`}>{String(row.txn_type)}</span></td>
                  <td className="num">{Number(row.kg_in) ? kg(Number(row.kg_in)) : "—"}</td>
                  <td className="num">{Number(row.kg_out) ? kg(Number(row.kg_out)) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Alerts</h2>
          <div className="alert-list">
            {notes.slice(0, 6).map((note) => (
              <Link className={`alert ${note.level}`} href={note.href} key={note.title}>
                <strong>{note.title}</strong>
                <div className="muted">{note.detail}</div>
              </Link>
            ))}
            {!notes.length && <p className="muted">No alerts. Stock, dues, and quality are within limits.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
