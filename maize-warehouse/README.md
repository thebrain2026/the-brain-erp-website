# Maize Warehouse

Professional warehouse and sales software for a maize godown. Stock is kept by lot, grade, moisture, bags, and weight, then sold to customers with invoices, payments, and dues.

This folder is the sellable product. The marketing site at the repository root is unchanged.

## Run locally with PostgreSQL

```bash
cd maize-warehouse
npm install
# Create a database, then:
export DATABASE_URL=postgres://USER:PASSWORD@127.0.0.1:5432/maize_warehouse
npm run db:setup
npm run dev
```

Open http://127.0.0.1:4310

For daily desk use, build once and run the production server. It serves the same pages with a smaller JavaScript bundle and no per-route compile:

```bash
npm run build
npm start
```

If `DATABASE_URL` is unset, the app uses a local PGlite database and applies the same migrations, including demo seed data.

## Demo

Locally the desk opens as the simulated viewer **Dev Viewer**. A published private copy uses the signed-in Grok Build viewer. Seed data covers December 2026 inward, sales, invoices, payments, a held Grade A lot, and open dues.

## What it automates

- GRN, lot, sale, invoice, receipt, and payment numbers
- Quality result from moisture, foreign matter, and weevil
- Stock ledger and remaining bags/kg on every inward and sale
- Invoice from sale, due date from credit days, due after payment
- Dashboard KPIs, low-stock and overdue alerts
- Credit-limit check before a sale is posted
- Weighbridge net weight, godown transfer, stock adjustment, and opening stock
- Cancel GRN, sale, invoice, or payment with stock and due restored
- Editable masters, India business date, tax invoice print, and staff roles
