"use client";

import { useMemo, useState } from "react";
import { saleAction } from "@/app/actions";

type Lot = {
  id: number;
  lot_no: string;
  grade: string;
  godown: string;
  remaining_bags: number;
  remaining_kg: number;
  rate: number;
};

export function SaleForm({
  customers,
  lots,
  today,
}: {
  customers: Array<{ id: number; name: string }>;
  lots: Lot[];
  today: string;
}) {
  const [rows, setRows] = useState([{ lotId: lots[0]?.id ?? 0, bags: 10, rate: lots[0]?.rate ?? 0 }]);

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        const kg = row.bags * 50;
        const amount = (kg / 100) * row.rate;
        return { kg: acc.kg + kg, amount: acc.amount + amount, bags: acc.bags + row.bags };
      },
      { kg: 0, amount: 0, bags: 0 },
    );
  }, [rows]);

  return (
    <form action={saleAction} className="card">
      <div className="form-grid">
        <div className="field">
          <label>Sale date</label>
          <input type="date" name="saleDate" defaultValue={today} required />
        </div>
        <div className="field">
          <label>Customer</label>
          <select name="customerId" required>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Vehicle number</label>
          <input name="vehicleNo" placeholder="WB-41-A-0000" />
        </div>
        <div className="field">
          <label>Notes</label>
          <input name="notes" />
        </div>
      </div>

      <h2 style={{ marginTop: 18 }}>Lots to despatch</h2>
      <div className="line-editor">
        {rows.map((row, index) => (
          <div className="line-row" key={index}>
            <select
              name="lotId"
              value={row.lotId}
              onChange={(e) => {
                const lotId = Number(e.target.value);
                const lot = lots.find((l) => l.id === lotId);
                setRows((prev) => prev.map((r, i) => (i === index ? { ...r, lotId, rate: lot?.rate ?? r.rate } : r)));
              }}
            >
              {lots.map((lot) => (
                <option key={lot.id} value={lot.id}>
                  {lot.lot_no} · {lot.grade} · {lot.godown} · {lot.remaining_bags} bags
                </option>
              ))}
            </select>
            <input
              name="bags"
              type="number"
              min={1}
              value={row.bags}
              onChange={(e) => setRows((prev) => prev.map((r, i) => (i === index ? { ...r, bags: Number(e.target.value) } : r)))}
            />
            <input
              name="ratePerQtl"
              type="number"
              min={1}
              step="0.01"
              value={row.rate}
              onChange={(e) => setRows((prev) => prev.map((r, i) => (i === index ? { ...r, rate: Number(e.target.value) } : r)))}
            />
            <div className="muted">{((row.bags * 50) / 100).toFixed(2)} qtl</div>
            <button type="button" className="btn ghost" onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}>
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="actions" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn ghost"
          onClick={() => setRows((prev) => [...prev, { lotId: lots[0]?.id ?? 0, bags: 10, rate: lots[0]?.rate ?? 0 }])}
        >
          Add lot
        </button>
      </div>
      <p className="lead" style={{ marginTop: 14 }}>
        {totals.bags} bags · {totals.kg.toLocaleString("en-IN")} kg · estimated ₹{totals.amount.toLocaleString("en-IN")}
      </p>
      <button className="btn gold" type="submit" disabled={!lots.length}>Post sale and raise invoice</button>
    </form>
  );
}
