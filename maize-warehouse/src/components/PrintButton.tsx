"use client";

export function PrintButton() {
  return (
    <button className="btn ghost no-print" type="button" onClick={() => window.print()}>
      Print invoice
    </button>
  );
}
