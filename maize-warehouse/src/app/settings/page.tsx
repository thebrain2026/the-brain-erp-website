import { company } from "@/lib/queries";
import { inr, kg } from "@/lib/format";

export default async function SettingsPage() {
  const firm = await company();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="lead">Company identity, GST, bag weight, credit days, and low-stock threshold used by automation.</p>
        </div>
      </div>
      <div className="card">
        <div className="form-grid">
          <Info label="Legal name" value={String(firm?.legal_name)} />
          <Info label="Trade name" value={String(firm?.trade_name)} />
          <Info label="Address" value={`${firm?.address}, ${firm?.city}, ${firm?.state} ${firm?.pincode}`} />
          <Info label="GSTIN" value={String(firm?.gstin)} />
          <Info label="Phone" value={String(firm?.phone)} />
          <Info label="Email" value={String(firm?.email)} />
          <Info label="GST rate" value={`${Number(firm?.gst_rate).toFixed(2)}%`} />
          <Info label="Bag weight" value={kg(Number(firm?.bag_weight_kg))} />
          <Info label="Low stock line" value={kg(Number(firm?.low_stock_kg))} />
          <Info label="Credit days" value={String(firm?.credit_days)} />
          <Info label="Invoice prefix" value={String(firm?.invoice_prefix)} />
          <Info label="Currency" value={inr(0).replace("0.00", "INR")} />
        </div>
      </div>
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <div>{value}</div>
    </div>
  );
}
