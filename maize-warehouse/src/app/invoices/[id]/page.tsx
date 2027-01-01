import { notFound } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { company } from "@/lib/queries";
import { sql } from "@/lib/db";
import { displayDate, inr, kg } from "@/lib/format";

export default async function InvoiceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  const { id } = await params;
  const q = await searchParams;
  const invoice = (await sql<Record<string, unknown>>(
    `select i.*, c.name as customer, c.address, c.city, c.gstin as customer_gstin, c.phone, s.sale_no, s.vehicle_no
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

  return (
    <>
      {q.ok && <div className="notice ok no-print">{q.ok}</div>}
      <div className="page-head no-print">
        <div>
          <h1>{String(invoice.invoice_no)}</h1>
          <p className="lead">Print-ready tax invoice for the customer.</p>
        </div>
        <PrintButton />
      </div>
      <article className="print-sheet card">
        <header>
          <div>
            <h2>{String(firm?.trade_name)}</h2>
            <div>{String(firm?.legal_name)}</div>
            <div>{String(firm?.address)}, {String(firm?.city)} {String(firm?.pincode)}</div>
            <div>GSTIN {String(firm?.gstin)} · {String(firm?.phone)}</div>
          </div>
          <div>
            <strong>Tax invoice</strong>
            <div>{String(invoice.invoice_no)}</div>
            <div>Date {displayDate(invoice.invoice_date)}</div>
            <div>Sale {String(invoice.sale_no)}</div>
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
            <tr><th>Lot</th><th>Grade</th><th>Godown</th><th className="num">Bags</th><th className="num">Weight</th><th className="num">Rate / qtl</th><th className="num">Amount</th></tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={String(line.id)}>
                <td>{String(line.lot_no)}</td>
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
          GST {Number(invoice.gst_rate).toFixed(2)}% {inr(Number(invoice.gst_amount))}<br />
          <strong>Total {inr(Number(invoice.total))}</strong><br />
          Paid {inr(Number(invoice.paid_amount))} · Due {inr(Number(invoice.due_amount))}<br />
          Due date {displayDate(invoice.due_date)}
        </p>
        <p className="muted">Maize grain billed in INR. Vehicle {String(invoice.vehicle_no ?? "—")}.</p>
      </article>
    </>
  );
}
