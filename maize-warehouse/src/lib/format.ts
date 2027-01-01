export function inr(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

export function qty(value: number | string | null | undefined, digits = 0): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(Number(value ?? 0));
}

export function kg(value: number | string | null | undefined): string {
  return `${qty(value, 0)} kg`;
}

export function qtl(kgValue: number | string | null | undefined): string {
  return `${qty(Number(kgValue ?? 0) / 100, 2)} qtl`;
}

export function bagsFromKg(kgValue: number, bagWeight = 50): number {
  if (bagWeight <= 0) return 0;
  return Math.round(kgValue / bagWeight);
}

export function isoDate(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return text;
  return parsed.toISOString().slice(0, 10);
}

export function displayDate(value: unknown): string {
  const iso = isoDate(value);
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function fyLabel(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const start = month >= 4 ? year : year - 1;
  const end = String(start + 1).slice(-2);
  return `${String(start).slice(-2)}-${end}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function statusLabel(status: string): string {
  return status.replace(/_/g, " ");
}
