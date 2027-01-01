import { settingsAction } from "@/app/actions";
import { company } from "@/lib/queries";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const q = await searchParams;
  const firm = await company();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p className="lead">Company identity, GST, bank, bag weight, credit days, and low-stock threshold used by automation.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={settingsAction} className="card">
        <div className="form-grid">
          <Field name="legalName" label="Legal name" value={firm?.legal_name} />
          <Field name="tradeName" label="Trade name" value={firm?.trade_name} />
          <Field name="address" label="Address" value={firm?.address} />
          <Field name="city" label="City" value={firm?.city} />
          <Field name="state" label="State" value={firm?.state} />
          <Field name="pincode" label="Pincode" value={firm?.pincode} />
          <Field name="phone" label="Phone" value={firm?.phone} />
          <Field name="email" label="Email" value={firm?.email} />
          <Field name="gstin" label="GSTIN" value={firm?.gstin} />
          <Field name="pan" label="PAN" value={firm?.pan} />
          <Field name="hsn" label="HSN" value={firm?.hsn} />
          <Field name="placeOfSupply" label="Place of supply" value={firm?.place_of_supply} />
          <Field name="gstRate" label="GST rate %" value={firm?.gst_rate} type="number" />
          <Field name="bagWeightKg" label="Default bag weight kg" value={firm?.bag_weight_kg} type="number" />
          <Field name="lowStockKg" label="Low stock kg" value={firm?.low_stock_kg} type="number" />
          <Field name="creditDays" label="Default credit days" value={firm?.credit_days} type="number" />
          <Field name="invoicePrefix" label="Invoice prefix" value={firm?.invoice_prefix} />
          <Field name="grnPrefix" label="GRN prefix" value={firm?.grn_prefix} />
          <Field name="salePrefix" label="Sale prefix" value={firm?.sale_prefix} />
          <Field name="receiptPrefix" label="Receipt prefix" value={firm?.receipt_prefix} />
          <Field name="paymentPrefix" label="Payment prefix" value={firm?.payment_prefix} />
          <Field name="bankName" label="Bank" value={firm?.bank_name} />
          <Field name="bankAccount" label="Account number" value={firm?.bank_account} />
          <Field name="ifsc" label="IFSC" value={firm?.ifsc} />
        </div>
        <div className="actions" style={{ marginTop: 14 }}>
          <button className="btn gold" type="submit">Save settings</button>
        </div>
      </form>
    </>
  );
}

function Field({ name, label, value, type = "text" }: { name: string; label: string; value: unknown; type?: string }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input name={name} type={type} step={type === "number" ? "0.01" : undefined} defaultValue={String(value ?? "")} required />
    </div>
  );
}
