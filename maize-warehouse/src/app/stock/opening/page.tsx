import { openingAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function OpeningStockPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const [suppliers, godowns, grades] = await Promise.all([
    sql<{ id: number; name: string }>("select id, name from suppliers where active = true order by name"),
    sql<{ id: number; name: string }>("select id, name from godowns where active = true order by name"),
    sql<{ id: number; name: string }>("select id, name from grades where active = true order by name"),
  ]);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Opening stock</h1>
          <p className="lead">Enter maize already in the godown on day one. This creates a lot and a ledger inward without a purchase GRN.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={openingAction} className="card">
        <div className="form-grid">
          <div className="field"><label>Date</label><input type="date" name="receivedOn" defaultValue={todayIso()} required /></div>
          <div className="field"><label>Godown</label><select name="godownId">{godowns.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
          <div className="field"><label>Grade</label><select name="gradeId">{grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
          <div className="field">
            <label>Supplier (optional)</label>
            <select name="supplierId">
              <option value="">None</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="field"><label>Bags</label><input type="number" name="bags" min={1} defaultValue={100} required /></div>
          <div className="field"><label>Bag weight kg</label><input type="number" name="bagWeightKg" min={1} step="0.01" defaultValue={50} required /></div>
          <div className="field"><label>Moisture %</label><input type="number" name="moisturePct" step="0.01" defaultValue={13.2} required /></div>
          <div className="field full"><label>Notes</label><input name="notes" defaultValue="Opening stock" /></div>
        </div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn gold" type="submit">Add opening lot</button>
        </div>
      </form>
    </>
  );
}
