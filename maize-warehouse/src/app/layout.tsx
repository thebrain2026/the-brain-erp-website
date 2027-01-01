import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Maize Warehouse — The Brain",
  description: "Professional maize warehouse, stock, sales, invoices, and dues.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
              <div className="who">Warehouse Desk · FY 2026-27 · INR</div>
            </header>
            <div className="content">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
