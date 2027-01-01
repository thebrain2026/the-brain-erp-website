import Link from "next/link";
import { searchAll } from "@/lib/queries";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = q.trim() ? await searchAll(q.trim()) : null;
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Search</h1>
          <p className="lead">Find a lot, GRN, invoice, customer, or supplier.</p>
        </div>
      </div>
      <form className="card" action="/search" style={{ marginBottom: 14 }}>
        <div className="field">
          <label>Search</label>
          <input name="q" defaultValue={q} placeholder="Lot number, invoice, party name…" />
        </div>
        <div className="actions" style={{ marginTop: 12 }}><button className="btn" type="submit">Search</button></div>
      </form>
      {results && (
        <div className="grid-2">
          <ResultCard title="Lots" rows={results.lots.map((r) => ({ href: "/stock", label: `${r.lot_no} · ${r.status}` }))} />
          <ResultCard title="Invoices" rows={results.invoices.map((r) => ({ href: `/invoices/${r.id}`, label: `${r.invoice_no} · ${r.status}` }))} />
          <ResultCard title="Customers" rows={results.customers.map((r) => ({ href: "/customers", label: `${r.code} · ${r.name}` }))} />
          <ResultCard title="Suppliers" rows={results.suppliers.map((r) => ({ href: "/suppliers", label: `${r.code} · ${r.name}` }))} />
          <ResultCard title="Sales" rows={results.sales.map((r) => ({ href: "/sales", label: String(r.sale_no) }))} />
          <ResultCard title="Inward" rows={results.inwards.map((r) => ({ href: "/inward", label: String(r.grn_no) }))} />
        </div>
      )}
    </>
  );
}

function ResultCard({ title, rows }: { title: string; rows: Array<{ href: string; label: string }> }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {rows.length ? rows.map((row) => <div key={row.label}><Link href={row.href}>{row.label}</Link></div>) : <p className="muted">No match</p>}
    </div>
  );
}
