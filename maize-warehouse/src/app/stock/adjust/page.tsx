import { adjustAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function AdjustPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const lots = await sql<Record<string, unknown>>(
    `select l.id, l.lot_no, l.remaining_bags, l.remaining_kg, d.name as godown
     from lots l join godowns d on d.id = l.godown_id
     where l.status in ('available','hold','exhausted')
     order by l.lot_no`,
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Stock adjustment</h1>
          <p className="lead">Correct a physical count. Use a negative number for shortage and a positive number for excess.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={adjustAction} className="card">
        <div className="form-grid">
          <div className="field"><label>Date</label><input type="date" name="adjustDate" defaultValue={todayIso()} required /></div>
          <div className="field">
            <label>Lot</label>
            <select name="lotId">{lots.map((lot) => <option key={String(lot.id)} value={String(lot.id)}>{String(lot.lot_no)} · {String(lot.godown)} · {String(lot.remaining_bags)} bags</option>)}</select>
          </div>
          <div className="field"><label>Bag change</label><input type="number" name="bagsDelta" defaultValue={0} required /></div>
          <div className="field"><label>Kg change</label><input type="number" name="kgDelta" step="0.01" defaultValue={0} required /></div>
          <div className="field full"><label>Reason</label><input name="reason" placeholder="Physical count shortage" required /></div>
        </div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn gold" type="submit">Post adjustment</button>
        </div>
      </form>
    </>
  );
}
