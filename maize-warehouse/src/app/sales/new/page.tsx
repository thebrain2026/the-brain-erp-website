import { SaleForm } from "@/components/SaleForm";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function NewSalePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const today = todayIso();
  const [customers, lots, rates] = await Promise.all([
    sql<{ id: number; name: string }>("select id, name from customers where active = true order by name"),
    sql<{
      id: number; lot_no: string; grade_id: number; grade: string; godown: string; remaining_bags: number; remaining_kg: string; bag_weight_kg: string;
    }>(
      `select l.id, l.lot_no, l.grade_id, g.name as grade, d.name as godown, l.remaining_bags, l.remaining_kg, l.bag_weight_kg
       from lots l join grades g on g.id = l.grade_id join godowns d on d.id = l.godown_id
       where l.status = 'available' and l.remaining_bags > 0
       order by l.lot_no`,
    ),
    sql<{ grade_id: number; rate_per_qtl: string }>(
      `select distinct on (grade_id) grade_id, rate_per_qtl
       from rates
       where kind = 'sale' and effective_from <= $1
       order by grade_id, effective_from desc`,
      [today],
    ),
  ]);
  const rateByGrade = new Map(rates.map((row) => [Number(row.grade_id), Number(row.rate_per_qtl)]));
  const withRates = lots.map((lot) => ({
    id: lot.id,
    lot_no: lot.lot_no,
    grade: lot.grade,
    godown: lot.godown,
    remaining_bags: Number(lot.remaining_bags),
    remaining_kg: Number(lot.remaining_kg),
    bag_weight_kg: Number(lot.remaining_bags) > 0 ? Number(lot.remaining_kg) / Number(lot.remaining_bags) : Number(lot.bag_weight_kg) || 50,
    rate: rateByGrade.get(lot.grade_id) ?? 0,
  }));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>New sale</h1>
          <p className="lead">Only available lots can be sold. Each line uses that lot’s remaining kg per bag, and the same lot cannot be added twice.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <SaleForm customers={customers} lots={withRates} today={today} />
    </>
  );
}
