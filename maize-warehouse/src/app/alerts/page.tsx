import Link from "next/link";
import { alerts } from "@/lib/queries";

export default async function AlertsPage() {
  const notes = await alerts();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Alerts</h1>
          <p className="lead">Low stock, held lots, overdue invoices, godown fill, and credit pressure.</p>
        </div>
      </div>
      <div className="alert-list">
        {notes.map((note) => (
          <Link className={`alert ${note.level}`} href={note.href} key={note.title + note.detail}>
            <strong>{note.title}</strong>
            <div className="muted">{note.detail}</div>
          </Link>
        ))}
        {!notes.length && <div className="card">No alerts right now.</div>}
      </div>
    </>
  );
}
