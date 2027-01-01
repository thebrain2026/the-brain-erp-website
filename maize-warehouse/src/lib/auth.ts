import { cache } from "react";
import { headers } from "next/headers";
import { getIdentity, type Identity } from "../../cursor/identity";

export type Viewer = Extract<Identity, { verified: true }>;

export const readViewer = cache(async (): Promise<Viewer | null> => {
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") return null;
  return identity;
});

export const requireViewer = cache(async (): Promise<Viewer> => {
  const viewer = await readViewer();
  if (!viewer) {
    throw new Error("Sign in to open the warehouse.");
  }
  return viewer;
});

export function canWrite(viewer: Viewer): boolean {
  if (viewer.stage === "preview") return false;
  if (viewer.appVisibility === "private") return true;
  return viewer.appVisibility === "team" && (viewer.teamRole === "admin" || viewer.teamRole === "member");
}

export type StaffRole = "admin" | "manager" | "storekeeper" | "accountant" | "viewer";

export const staffRole = cache(async (viewer: Viewer): Promise<StaffRole> => {
  if (viewer.email) {
    const { sql } = await import("./db");
    const rows = await sql<{ role: StaffRole }>(
      "select role from staff where active = true and lower(email) = lower($1) limit 1",
      [viewer.email],
    );
    if (rows[0]?.role) return rows[0].role;
  }
  if (viewer.simulated) return "admin";
  return "viewer";
});

export async function requireWriter(area: "stock" | "accounts" | "masters" = "stock"): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!canWrite(viewer)) {
    throw new Error("This sign-in cannot change warehouse records.");
  }
  const role = await staffRole(viewer);
  const allowed =
    role === "admin" ||
    role === "manager" ||
    (area === "stock" && role === "storekeeper") ||
    (area === "accounts" && role === "accountant");
  if (!allowed) {
    throw new Error("This staff role cannot do that warehouse action.");
  }
  return viewer;
}

export function viewerLabel(viewer: Viewer): string {
  return viewer.name.trim() || viewer.email.trim() || "Signed-in user";
}
