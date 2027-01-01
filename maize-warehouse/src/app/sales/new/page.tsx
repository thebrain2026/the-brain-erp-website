import { SaleForm } from "@/components/SaleForm";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";
import { currentRate } from "@/lib/ops";

export default async function NewSalePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const customers = await sql<{ id: number; name: string }>("select id, name from customers where active = true order by name");
  const lots = await sql<{
    id: number; lot_no: string; grade_id: number; grade: string; godown: string; remaining_bags: number; remaining_kg: string;
  }>(
    `select l.id, l.lot_no, l.grade_id, g.name as grade, d.name as godown, l.remaining_bags, l.remaining_kg
     from lots l join grades g on g.id = l.grade_id join godowns d on d.id = l.godown_id
     where l.status = 'available' and l.remaining_bags > 0
     order by l.lot_no`,
  );
  const withRates = await Promise.all(
    lots.map(async (lot) => ({
      id: lot.id,
      lot_no: lot.lot_no,
      grade: lot.grade,
      godown: lot.godown,
      remaining_bags: Number(lot.remaining_bags),
      remaining_kg: Number(lot.remaining_kg),
      rate: await currentRate(lot.grade_id, "sale"),
    })),
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>New sale</h1>
          <p className="lead">Only available lots can be sold. Held lots stay blocked until quality releases them.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <SaleForm customers={customers} lots={withRates} today={todayIso()} />
    </>
  );
}
