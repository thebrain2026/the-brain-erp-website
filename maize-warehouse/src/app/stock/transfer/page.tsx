import { transferAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function TransferPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const [lots, godowns] = await Promise.all([
    sql<Record<string, unknown>>(
      `select l.id, l.lot_no, l.remaining_bags, d.name as godown
       from lots l join godowns d on d.id = l.godown_id
       where l.status in ('available','hold') and l.remaining_bags > 0
       order by l.lot_no`,
    ),
    sql<{ id: number; name: string }>("select id, name from godowns where active = true order by name"),
  ]);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Godown transfer</h1>
          <p className="lead">Move bags from one godown to another. A partial transfer splits the lot and keeps the original lot number on the source.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={transferAction} className="card">
        <div className="form-grid">
          <div className="field"><label>Date</label><input type="date" name="transferDate" defaultValue={todayIso()} required /></div>
          <div className="field">
            <label>Lot</label>
            <select name="lotId">{lots.map((lot) => <option key={String(lot.id)} value={String(lot.id)}>{String(lot.lot_no)} · {String(lot.godown)} · {String(lot.remaining_bags)} bags</option>)}</select>
          </div>
          <div className="field">
            <label>To godown</label>
            <select name="toGodownId">{godowns.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
          </div>
          <div className="field"><label>Bags</label><input type="number" name="bags" min={1} defaultValue={10} required /></div>
          <div className="field full"><label>Notes</label><input name="notes" /></div>
        </div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn gold" type="submit">Post transfer</button>
        </div>
      </form>
    </>
  );
}
