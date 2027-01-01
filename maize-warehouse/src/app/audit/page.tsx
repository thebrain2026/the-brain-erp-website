import { sql } from "@/lib/db";

export default async function AuditPage() {
  const rows = await sql<Record<string, unknown>>("select * from audit_log order by id desc limit 200");
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Audit trail</h1>
          <p className="lead">Every inward, sale, payment, and lot release is written here.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Entity</th><th>Detail</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.at).replace("T", " ").slice(0, 19)}</td>
                <td>{String(row.actor)}</td>
                <td>{String(row.action)}</td>
                <td>{String(row.entity)} {String(row.entity_id ?? "")}</td>
                <td>{String(row.detail ?? "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
