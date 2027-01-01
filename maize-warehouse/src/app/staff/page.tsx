import { sql } from "@/lib/db";

export default async function StaffPage() {
  const rows = await sql<Record<string, unknown>>("select * from staff order by id");
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Staff and roles</h1>
          <p className="lead">Warehouse roles for the floor: admin, manager, storekeeper, accountant, and viewer.</p>
        </div>
      </div>
      <div className="table-card">
        <table>
          <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.name)}</td>
                <td>{String(row.role)}</td>
                <td>{String(row.phone ?? "")}</td>
                <td>{row.active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
