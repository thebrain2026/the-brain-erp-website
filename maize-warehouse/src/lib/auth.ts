import { headers } from "next/headers";
import { getIdentity, type Identity } from "../../cursor/identity";

export type Viewer = Extract<Identity, { verified: true }>;

export async function readViewer(): Promise<Viewer | null> {
  const identity = await getIdentity(await headers());
  if (!identity.verified || identity.kind !== "person") return null;
  return identity;
}

export async function requireViewer(): Promise<Viewer> {
  const viewer = await readViewer();
  if (!viewer) {
    throw new Error("Sign in to open the warehouse.");
  }
  return viewer;
}

export function canWrite(viewer: Viewer): boolean {
  if (viewer.stage === "preview") return false;
  if (viewer.appVisibility === "private") return true;
  return viewer.appVisibility === "team" && (viewer.teamRole === "admin" || viewer.teamRole === "member");
}

export async function requireWriter(): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!canWrite(viewer)) {
    throw new Error("This sign-in cannot change warehouse records.");
  }
  return viewer;
}

export function viewerLabel(viewer: Viewer): string {
  return viewer.name.trim() || viewer.email.trim() || "Signed-in user";
}
