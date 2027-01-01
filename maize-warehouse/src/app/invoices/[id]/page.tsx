import { notFound } from "next/navigation";
import { cancelSaleAction } from "@/app/actions";
import { PrintButton } from "@/components/PrintButton";
import { company } from "@/lib/queries";
import { sql } from "@/lib/db";
import { amountInWords, displayDate, inr, kg } from "@/lib/format";

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const q = await searchParams;
  const invoice = (await sql<Record<string, unknown>>(
    `select i.*, c.name as customer, c.address, c.city, c.gstin as customer_gstin, c.phone, s.sale_no, s.vehicle_no, s.id as sale_id, s.status as sale_status
     from invoices i
     join customers c on c.id = i.customer_id
     join sales s on s.id = i.sale_id
     where i.id = $1`,
    [id],
  ))[0];
  if (!invoice) notFound();
  const lines = await sql<Record<string, unknown>>(
    `select sl.*, l.lot_no, g.name as grade, d.name as godown
     from sale_lines sl
     join lots l on l.id = sl.lot_id
     join grades g on g.id = sl.grade_id
     join godowns d on d.id = sl.godown_id
     where sl.sale_id = $1`,
    [invoice.sale_id],
  );
  const firm = await company();
  const gstRate = Number(invoice.gst_rate);
  const gstAmount = Number(invoice.gst_amount);
  const intra = String(firm?.state ?? "").toLowerCase() === String(firm?.place_of_supply ?? firm?.state ?? "").toLowerCase();
  const half = Math.round((gstAmount / 2) * 100) / 100;

  return (
    <>
      {q.ok && <div className="notice ok no-print">{q.ok}</div>}
      {q.error && <div className="notice error no-print">{q.error}</div>}
      <div className="page-head no-print">
        <div>
          <h1>{String(invoice.invoice_no)}</h1>
          <p className="lead">Print-ready tax invoice for the customer.</p>
        </div>
        <div className="actions">
          {invoice.sale_status === "confirmed" && Number(invoice.paid_amount) <= 0 && (
            <form action={cancelSaleAction}>
              <input type="hidden" name="id" value={String(invoice.sale_id)} />
              <button className="btn ghost" type="submit">Cancel sale</button>
            </form>
          )}
          <PrintButton />
        </div>
      </div>
      <article className="print-sheet card">
        <header>
          <div>
            <h2>{String(firm?.trade_name)}</h2>
            <div>{String(firm?.legal_name)}</div>
            <div>{String(firm?.address)}, {String(firm?.city)} {String(firm?.pincode)}</div>
            <div>GSTIN {String(firm?.gstin)} · PAN {String(firm?.pan)} · {String(firm?.phone)}</div>
          </div>
          <div>
            <strong>Tax invoice</strong>
            <div>{String(invoice.invoice_no)}</div>
            <div>Date {displayDate(invoice.invoice_date)}</div>
            <div>Sale {String(invoice.sale_no)}</div>
            <div>Place of supply {String(firm?.place_of_supply ?? firm?.state)}</div>
          </div>
        </header>
        <p>
          <strong>Bill to</strong><br />
          {String(invoice.customer)}<br />
          {String(invoice.address ?? "")} {String(invoice.city ?? "")}<br />
          GSTIN {String(invoice.customer_gstin ?? "Unregistered")} · {String(invoice.phone ?? "")}
        </p>
        <table>
          <thead>
            <tr><th>Lot</th><th>HSN</th><th>Grade</th><th>Godown</th><th className="num">Bags</th><th className="num">Weight</th><th className="num">Rate / qtl</th><th className="num">Amount</th></tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={String(line.id)}>
                <td>{String(line.lot_no)}</td>
                <td>{String(firm?.hsn ?? "10059000")}</td>
                <td>{String(line.grade)}</td>
                <td>{String(line.godown)}</td>
                <td className="num">{String(line.bags)}</td>
                <td className="num">{kg(Number(line.net_kg))}</td>
                <td className="num">{inr(Number(line.rate_per_qtl))}</td>
                <td className="num">{inr(Number(line.amount))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ textAlign: "right", marginTop: 16 }}>
          Taxable {inr(Number(invoice.subtotal))}<br />
          {gstRate > 0 && intra ? (
            <>CGST {(gstRate / 2).toFixed(2)}% {inr(half)}<br />SGST {(gstRate / 2).toFixed(2)}% {inr(gstAmount - half)}<br /></>
          ) : gstRate > 0 ? (
            <>IGST {gstRate.toFixed(2)}% {inr(gstAmount)}<br /></>
          ) : (
            <>GST {gstRate.toFixed(2)}% {inr(gstAmount)} · nil-rated maize grain<br /></>
          )}
          <strong>Total {inr(Number(invoice.total))}</strong><br />
          Paid {inr(Number(invoice.paid_amount))} · Due {inr(Number(invoice.due_amount))}<br />
          Due date {displayDate(invoice.due_date)}
        </p>
        <p><strong>Amount in words:</strong> {amountInWords(Number(invoice.total))}</p>
        <p>
          Bank {String(firm?.bank_name ?? "—")}<br />
          Account {String(firm?.bank_account ?? "—")} · IFSC {String(firm?.ifsc ?? "—")}
        </p>
        <p className="muted">Maize grain billed in INR. Vehicle {String(invoice.vehicle_no ?? "—")}.</p>
        <p style={{ marginTop: 28, textAlign: "right" }}>
          For {String(firm?.trade_name)}<br /><br />
          Authorised signatory
        </p>
      </article>
    </>
  );
}
