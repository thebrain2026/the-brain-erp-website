"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Dashboard" },
      { href: "/alerts", label: "Alerts" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    label: "Stock",
    items: [
      { href: "/stock", label: "Lots and stock" },
      { href: "/stock/opening", label: "Opening stock" },
      { href: "/stock/transfer", label: "Godown transfer" },
      { href: "/stock/adjust", label: "Stock adjustment" },
      { href: "/godowns", label: "Godowns" },
      { href: "/ledger", label: "Stock ledger" },
      { href: "/quality", label: "Quality checks" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/inward", label: "Inward / GRN" },
      { href: "/sales", label: "Sales" },
    ],
  },
  {
    label: "Billing",
    items: [
      { href: "/invoices", label: "Invoices" },
      { href: "/payments", label: "Payments" },
      { href: "/dues", label: "Dues" },
    ],
  },
  {
    label: "Parties",
    items: [
      { href: "/customers", label: "Customers" },
      { href: "/suppliers", label: "Suppliers" },
    ],
  },
  {
    label: "Masters",
    items: [
      { href: "/grades", label: "Grades" },
      { href: "/rates", label: "Rates" },
      { href: "/staff", label: "Staff and roles" },
      { href: "/reports", label: "Reports" },
      { href: "/audit", label: "Audit trail" },
      { href: "/settings", label: "Settings" },
    ],
  },
];

export function Sidebar() {
  const path = usePathname();
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">M</div>
        <div>
          <small>The Brain</small>
          <strong>Maize Warehouse</strong>
        </div>
      </div>
      <nav className="nav" aria-label="Master menu">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="nav-group">{group.label}</div>
            {group.items.map((item) => {
              const active = item.href === "/"
                ? path === "/"
                : item.href === "/stock"
                  ? path === "/stock"
                  : path === item.href || path.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href} className={active ? "active" : ""}>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
