import { inwardAction } from "@/app/actions";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";
import { currentRate } from "@/lib/ops";

export default async function NewInwardPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const [suppliers, godowns, grades] = await Promise.all([
    sql<{ id: number; name: string }>("select id, name from suppliers where active = true order by name"),
    sql<{ id: number; name: string }>("select id, name from godowns where active = true order by name"),
    sql<{ id: number; name: string }>("select id, name from grades where active = true order by name"),
  ]);
  const defaultRate = grades[0] ? await currentRate(grades[0].id, "purchase") : 0;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>New inward</h1>
          <p className="lead">If weighbridge gross and tare are filled, net kg comes from the kanta slip. Otherwise bags × bag weight is used. Moisture against the grade limit sets pass, hold, or reject.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={inwardAction} className="card">
        <div className="form-grid">
          <div className="field"><label>Date</label><input type="date" name="inwardDate" defaultValue={todayIso()} required /></div>
          <div className="field"><label>Supplier</label><select name="supplierId">{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <div className="field"><label>Godown</label><select name="godownId">{godowns.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <div className="field"><label>Grade</label><select name="gradeId">{grades.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <div className="field"><label>Bags</label><input type="number" name="bags" min={1} defaultValue={100} required /></div>
          <div className="field"><label>Bag weight (kg)</label><input type="number" name="bagWeightKg" min={1} step="0.01" defaultValue={50} required /></div>
          <div className="field"><label>Weighbridge gross kg</label><input type="number" name="weighbridgeGrossKg" min={0} step="0.01" placeholder="Loaded truck" /></div>
          <div className="field"><label>Weighbridge tare kg</label><input type="number" name="weighbridgeTareKg" min={0} step="0.01" placeholder="Empty truck" /></div>
          <div className="field"><label>Moisture %</label><input type="number" name="moisturePct" min={0} max={40} step="0.01" defaultValue={13.2} required /></div>
          <div className="field"><label>Foreign matter %</label><input type="number" name="foreignMatterPct" min={0} step="0.01" defaultValue={1.2} /></div>
          <div className="field"><label>Broken %</label><input type="number" name="brokenPct" min={0} step="0.01" defaultValue={1.5} /></div>
          <div className="field"><label>Purchase rate / qtl</label><input type="number" name="ratePerQtl" min={1} step="0.01" defaultValue={defaultRate} required /></div>
          <div className="field"><label>Vehicle</label><input name="vehicleNo" placeholder="WB-41-A-2291" /></div>
          <div className="field"><label>Driver</label><input name="driverName" /></div>
          <div className="field full"><label><input type="checkbox" name="weevil" /> Weevil or live infestation found</label></div>
          <div className="field full"><label>Notes</label><textarea name="notes" rows={3} /></div>
        </div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn gold" type="submit">Post GRN and update stock</button>
        </div>
      </form>
    </>
  );
}
