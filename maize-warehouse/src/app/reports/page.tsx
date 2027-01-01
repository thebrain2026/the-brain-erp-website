import { sql } from "@/lib/db";
import { inr, kg } from "@/lib/format";

export default async function ReportsPage() {
  const stock = await sql<Record<string, unknown>>(
    `select g.name, coalesce(sum(l.remaining_kg),0) as kg, coalesce(sum(l.remaining_bags),0) as bags
     from grades g left join lots l on l.grade_id = g.id and l.status in ('available','hold')
     group by g.id order by g.code`,
  );
  const sales = (await sql<{ total: string; kg: string }>(
    `select coalesce(sum(s.total),0) as total, coalesce(sum(sl.net_kg),0) as kg
     from sales s left join sale_lines sl on sl.sale_id = s.id
     where s.status = 'confirmed'`,
  ))[0];
  const purchases = (await sql<{ total: string; kg: string }>(
    "select coalesce(sum(amount),0) as total, coalesce(sum(net_kg),0) as kg from inwards where cancelled = false",
  ))[0];
  const dues = (await sql<{ due: string }>(
    "select coalesce(sum(due_amount),0) as due from invoices where status in ('unpaid','partial')",
  ))[0];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reports</h1>
          <p className="lead">Stock summary, purchase and sales totals, and open dues.</p>
        </div>
      </div>
      <section className="kpis">
        <article className="kpi"><span>Purchases</span><strong>{inr(Number(purchases?.total))}</strong><em>{kg(Number(purchases?.kg))} received</em></article>
        <article className="kpi"><span>Sales</span><strong>{inr(Number(sales?.total))}</strong><em>{kg(Number(sales?.kg))} despatched</em></article>
        <article className="kpi"><span>Open dues</span><strong>{inr(Number(dues?.due))}</strong><em>Unpaid and partial invoices</em></article>
        <article className="kpi"><span>Closing stock</span><strong>{kg(stock.reduce((s, r) => s + Number(r.kg), 0))}</strong><em>Available and held lots</em></article>
      </section>
      <div className="table-card">
        <table>
          <thead><tr><th>Grade</th><th className="num">Bags</th><th className="num">Weight</th></tr></thead>
          <tbody>
            {stock.map((row) => (
              <tr key={String(row.name)}>
                <td>{String(row.name)}</td>
                <td className="num">{Number(row.bags).toLocaleString("en-IN")}</td>
                <td className="num">{kg(Number(row.kg))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
