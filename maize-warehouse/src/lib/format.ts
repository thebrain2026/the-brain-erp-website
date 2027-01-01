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
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function fyLabel(date = new Date()): string {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date);
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const start = month >= 4 ? year : year - 1;
  const end = String(start + 1).slice(-2);
  return `${String(start).slice(-2)}-${end}`;
}

export function amountInWords(value: number): string {
  const n = Math.round(Math.abs(value));
  if (n === 0) return "Zero rupees only";
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  const two = (num: number) => (num < 20 ? ones[num] : `${tens[Math.floor(num / 10)]}${num % 10 ? ` ${ones[num % 10]}` : ""}`);
  const three = (num: number) => {
    const hundred = Math.floor(num / 100);
    const rest = num % 100;
    return `${hundred ? `${ones[hundred]} hundred` : ""}${hundred && rest ? " " : ""}${rest ? two(rest) : ""}`.trim();
  };
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts = [
    crore ? `${two(crore)} crore` : "",
    lakh ? `${two(lakh)} lakh` : "",
    thousand ? `${two(thousand)} thousand` : "",
    rest ? three(rest) : "",
  ].filter(Boolean);
  const words = parts.join(" ");
  return `${words.charAt(0).toUpperCase()}${words.slice(1)} rupees only`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function statusLabel(status: string): string {
  return status.replace(/_/g, " ");
}
