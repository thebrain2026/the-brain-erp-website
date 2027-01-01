import { PaymentForm } from "@/components/PaymentForm";
import { sql } from "@/lib/db";
import { todayIso } from "@/lib/format";

export default async function NewPaymentPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const q = await searchParams;
  const invoices = await sql<Record<string, unknown>>(
    `select i.id, i.invoice_no, i.due_amount, i.customer_id, c.name
     from invoices i join customers c on c.id = i.customer_id
     where i.status in ('unpaid','partial') order by i.invoice_date`,
  );
  const suppliers = await sql<{ id: number; name: string }>("select id, name from suppliers where active = true order by name");

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Record payment</h1>
          <p className="lead">The customer is locked to the chosen invoice. A receipt cannot exceed the invoice due.</p>
        </div>
      </div>
      {q.error && <div className="notice error">{q.error}</div>}
      <PaymentForm
        today={todayIso()}
        suppliers={suppliers}
        invoices={invoices.map((inv) => ({
          id: Number(inv.id),
          invoice_no: String(inv.invoice_no),
          due_amount: Number(inv.due_amount),
          customer_id: Number(inv.customer_id),
          name: String(inv.name),
        }))}
      />
    </>
  );
}
