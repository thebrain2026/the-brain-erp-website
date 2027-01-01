import { num, sql } from "./db";
import { todayIso } from "./format";

export async function company() {
  return (await sql<Record<string, unknown>>("select * from company_settings where id = 1"))[0];
}

export async function dashboard() {
  const today = todayIso();
  const [
    stockRows,
    availableRows,
    holdRows,
    monthRows,
    fyRows,
    dueRows,
    todayInRows,
    todayOutRows,
    byGrade,
    byGodown,
    recent,
  ] = await Promise.all([
    sql<{ kg: string; bags: string; lots: string }>(
      `select coalesce(sum(remaining_kg),0) as kg, coalesce(sum(remaining_bags),0) as bags, count(*) as lots
       from lots where status in ('available','hold')`,
    ),
    sql<{ kg: string }>("select coalesce(sum(remaining_kg),0) as kg from lots where status = 'available'"),
    sql<{ kg: string; lots: string }>(
      "select coalesce(sum(remaining_kg),0) as kg, count(*) as lots from lots where status = 'hold'",
    ),
    sql<{ total: string; count: string }>(
      `select coalesce(sum(total),0) as total, count(*) as count from sales
       where status = 'confirmed' and sale_date >= date_trunc('month', $1::date)`,
      [today],
    ),
    sql<{ total: string; count: string }>(
      `select coalesce(sum(total),0) as total, count(*) as count from sales
       where status = 'confirmed' and sale_date >= (
         case when extract(month from $1::date) >= 4
           then make_date(extract(year from $1::date)::int, 4, 1)
           else make_date(extract(year from $1::date)::int - 1, 4, 1)
         end
       )`,
      [today],
    ),
    sql<{ due: string; invoices: string }>(
      `select coalesce(sum(due_amount),0) as due, count(*) as invoices
       from invoices where status in ('unpaid','partial')`,
    ),
    sql<{ kg: string }>(
      "select coalesce(sum(net_kg),0) as kg from inwards where inward_date = $1 and cancelled = false",
      [today],
    ),
    sql<{ kg: string }>(
      `select coalesce(sum(sl.net_kg),0) as kg from sale_lines sl
       join sales s on s.id = sl.sale_id where s.sale_date = $1 and s.status = 'confirmed'`,
      [today],
    ),
    sql<{ name: string; code: string; kg: string; bags: string }>(
      `select g.name, g.code, coalesce(sum(l.remaining_kg),0) as kg, coalesce(sum(l.remaining_bags),0) as bags
       from grades g left join lots l on l.grade_id = g.id and l.status in ('available','hold')
       group by g.id order by g.code`,
    ),
    sql<{ name: string; code: string; kg: string; capacity_kg: string }>(
      `select d.name, d.code, d.capacity_kg, coalesce(sum(l.remaining_kg),0) as kg
       from godowns d left join lots l on l.godown_id = d.id and l.status in ('available','hold')
       group by d.id order by d.code`,
    ),
    sql<Record<string, unknown>>(
      `select txn_date, txn_type, ref_no, kg_in, kg_out, balance_kg, l.lot_no
       from stock_ledger sl join lots l on l.id = sl.lot_id
       order by sl.id desc limit 8`,
    ),
  ]);
  const stock = stockRows[0];
  const available = availableRows[0];
  const hold = holdRows[0];
  const monthSales = monthRows[0];
  const fySales = fyRows[0];
  const dues = dueRows[0];
  const todayIn = todayInRows[0];
  const todayOut = todayOutRows[0];
  return {
    stockKg: num(stock?.kg),
    stockBags: num(stock?.bags),
    lots: num(stock?.lots),
    availableKg: num(available?.kg),
    holdKg: num(hold?.kg),
    holdLots: num(hold?.lots),
    monthSales: num(monthSales?.total),
    monthSaleCount: num(monthSales?.count),
    fySales: num(fySales?.total),
    fySaleCount: num(fySales?.count),
    dues: num(dues?.due),
    dueInvoices: num(dues?.invoices),
    todayIn: num(todayIn?.kg),
    todayOut: num(todayOut?.kg),
    byGrade: byGrade.map((r) => ({ ...r, kg: num(r.kg), bags: num(r.bags) })),
    byGodown: byGodown.map((r) => ({ ...r, kg: num(r.kg), capacity_kg: num(r.capacity_kg) })),
    recent,
  };
}

export async function alerts() {
  const today = todayIso();
  const [settings, grades, held, overdue, godowns, credit] = await Promise.all([
    company(),
    sql<{ name: string; kg: string }>(
      `select g.name, coalesce(sum(l.remaining_kg),0) as kg
       from grades g left join lots l on l.grade_id = g.id and l.status = 'available'
       group by g.id`,
    ),
    sql<{ lot_no: string; moisture_pct: string; name: string }>(
      `select l.lot_no, l.moisture_pct, g.name from lots l join grades g on g.id = l.grade_id where l.status = 'hold'`,
    ),
    sql<{ invoice_no: string; due_amount: string; name: string; due_date: string }>(
      `select i.invoice_no, i.due_amount, c.name, i.due_date
       from invoices i join customers c on c.id = i.customer_id
       where i.status in ('unpaid','partial') and i.due_date < $1`,
      [today],
    ),
    sql<{ name: string; kg: string; capacity_kg: string }>(
      `select d.name, d.capacity_kg, coalesce(sum(l.remaining_kg),0) as kg
       from godowns d left join lots l on l.godown_id = d.id and l.status in ('available','hold')
       group by d.id`,
    ),
    sql<{ name: string; due: string; credit_limit: string }>(
      `select c.name, c.credit_limit,
              coalesce(sum(i.due_amount),0) + c.opening_balance as due
       from customers c
       left join invoices i on i.customer_id = c.id and i.status in ('unpaid','partial')
       group by c.id`,
    ),
  ]);
  const low = num(settings?.low_stock_kg);
  const items: Array<{ level: "high" | "medium" | "low"; title: string; detail: string; href: string }> = [];
  for (const g of grades) {
    if (num(g.kg) < low) {
      items.push({
        level: "high",
        title: `${g.name} is below the low-stock line`,
        detail: `${num(g.kg).toLocaleString("en-IN")} kg available, threshold ${low.toLocaleString("en-IN")} kg`,
        href: "/stock",
      });
    }
  }

  for (const lot of held) {
    items.push({
      level: "medium",
      title: `Lot ${lot.lot_no} is on hold`,
      detail: `${lot.name}, moisture ${num(lot.moisture_pct).toFixed(2)}%`,
      href: "/quality",
    });
  }

  for (const inv of overdue) {
    items.push({
      level: "high",
      title: `${inv.invoice_no} is overdue`,
      detail: `${inv.name} owes ₹${num(inv.due_amount).toLocaleString("en-IN")}`,
      href: "/dues",
    });
  }

  for (const d of godowns) {
    const pct = num(d.capacity_kg) ? (num(d.kg) / num(d.capacity_kg)) * 100 : 0;
    if (pct >= 85) {
      items.push({
        level: "medium",
        title: `${d.name} is ${pct.toFixed(0)}% full`,
        detail: `${num(d.kg).toLocaleString("en-IN")} kg of ${num(d.capacity_kg).toLocaleString("en-IN")} kg`,
        href: "/godowns",
      });
    }
  }

  for (const c of credit) {
    if (num(c.credit_limit) > 0 && num(c.due) > num(c.credit_limit) * 0.8) {
      items.push({
        level: "medium",
        title: `${c.name} is near the credit limit`,
        detail: `Outstanding ₹${num(c.due).toLocaleString("en-IN")} of ₹${num(c.credit_limit).toLocaleString("en-IN")}`,
        href: "/customers",
      });
    }
  }

  return items;
}

export async function searchAll(q: string) {
  const like = `%${q}%`;
  const [customers, suppliers, lots, invoices, sales, inwards] = await Promise.all([
    sql("select id, code, name, city from customers where name ilike $1 or code ilike $1 or phone ilike $1 limit 8", [like]),
    sql("select id, code, name, city from suppliers where name ilike $1 or code ilike $1 or phone ilike $1 limit 8", [like]),
    sql("select id, lot_no, status from lots where lot_no ilike $1 limit 8", [like]),
    sql("select id, invoice_no, status from invoices where invoice_no ilike $1 limit 8", [like]),
    sql("select id, sale_no from sales where sale_no ilike $1 limit 8", [like]),
    sql("select id, grn_no from inwards where grn_no ilike $1 or vehicle_no ilike $1 limit 8", [like]),
  ]);
  return { customers, suppliers, lots, invoices, sales, inwards };
}
