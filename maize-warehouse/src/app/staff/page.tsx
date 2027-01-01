import { staffAction } from "@/app/actions";
import { sql } from "@/lib/db";

export default async function StaffPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; edit?: string }>;
}) {
  const q = await searchParams;
  const rows = await sql<Record<string, unknown>>("select * from staff order by id");
  const edit = rows.find((row) => String(row.id) === q.edit);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Staff and roles</h1>
          <p className="lead">Match a sign-in email to a role. Storekeeper posts stock, accountant posts payments, viewer can only look.</p>
        </div>
      </div>
      {q.ok && <div className="notice ok">{q.ok}</div>}
      {q.error && <div className="notice error">{q.error}</div>}
      <form action={staffAction} className="card" style={{ marginBottom: 14 }}>
        <h2>{edit ? `Edit ${String(edit.name)}` : "Add staff"}</h2>
        {edit && <input type="hidden" name="id" value={String(edit.id)} />}
        <div className="form-grid">
          <div className="field"><label>Name</label><input name="name" defaultValue={String(edit?.name ?? "")} required /></div>
          <div className="field">
            <label>Role</label>
            <select name="role" defaultValue={String(edit?.role ?? "storekeeper")}>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="storekeeper">Storekeeper</option>
              <option value="accountant">Accountant</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="field"><label>Phone</label><input name="phone" defaultValue={String(edit?.phone ?? "")} /></div>
          <div className="field"><label>Sign-in email</label><input name="email" type="email" defaultValue={String(edit?.email ?? "")} /></div>
          <div className="field"><label><input type="checkbox" name="active" defaultChecked={edit ? Boolean(edit.active) : true} /> Active</label></div>
        </div>
        <div className="actions" style={{ marginTop: 12 }}>
          <button className="btn gold" type="submit">Save staff</button>
        </div>
      </form>
      <div className="table-card">
        <table>
          <thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Phone</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td>{String(row.name)}</td>
                <td>{String(row.role)}</td>
                <td>{String(row.email ?? "—")}</td>
                <td>{String(row.phone ?? "")}</td>
                <td>{row.active ? "Active" : "Inactive"}</td>
                <td><a href={`/staff?edit=${row.id}`}>Edit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
