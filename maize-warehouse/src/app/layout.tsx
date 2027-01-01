import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";
import { readViewer, staffRole, viewerLabel } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maize Warehouse — The Brain",
  description: "Professional maize warehouse, stock, sales, invoices, and dues.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await readViewer();
  const role = viewer ? await staffRole(viewer) : null;
  if (!viewer) {
    return (
      <html lang="en">
        <body>
          <main className="content">
            <h1>Maize Warehouse</h1>
            <p className="lead">Sign in to open the warehouse.</p>
          </main>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body>
        <div className="shell">
          <Sidebar />
          <div className="main">
            <header className="topbar no-print">
              <form className="search" action="/search">
                <input name="q" placeholder="Search lots, GRN, invoices, customers…" />
              </form>
              <div className="who">{viewerLabel(viewer)} · {role} · FY 2026-27 · INR</div>
            </header>
            <div className="content">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
