// Calculele. Portalul, rapoartele și asistentul folosesc aceleași funcții,
// deci o cifră nu poate să difere de la un ecran la altul.
import type { Firm } from "./data";

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Veniturile, cheltuielile și profitul până într-o lună (0 = ianuarie). */
export function totals(f: Firm, until = 10) {
  const revenue = sum(f.revenue.slice(0, until + 1));
  const costs = sum(f.costs.slice(0, until + 1));
  return { revenue, costs, profit: revenue - costs };
}

/** Câți lei are firma pe termen scurt pentru fiecare leu de plătit. Sub 1 e un semn de alarmă. */
export const liquidity = (f: Firm) => f.currentAssets / f.currentDebts;

/** De câte ori acoperă profitul ratele la bancă (DSCR). Băncile cer de obicei peste 1,2. */
export const coverage = (f: Firm) => totals(f).profit / f.loanPayments;

export const LIMITS = { liquidity: 1, coverage: 1.2 };

export function warnings(f: Firm) {
  const list: string[] = [];
  if (coverage(f) < LIMITS.coverage) list.push(`Profitul acoperă ratele doar de ${decimal(coverage(f))} ori. Pragul uzual este ${decimal(LIMITS.coverage)}.`);
  if (liquidity(f) < LIMITS.liquidity) list.push(`Are ${decimal(liquidity(f))} lei disponibili pentru fiecare leu de plătit pe termen scurt.`);
  const { profit } = totals(f);
  if (profit < f.lastYear.profit * 0.7) list.push(`Profitul a scăzut de la ${money(f.lastYear.profit)} la ${money(profit)} față de anul trecut.`);
  return list;
}

/* ---------- formatare ---------- */

const whole = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const two = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const decimal = (n: number) => two.format(n);
/** Primește mii de lei: 2490 -> „2,49 mil. lei”, 145 -> „145.000 lei”. */
export function money(thousands: number) {
  const n = Math.round(thousands);
  return Math.abs(n) >= 1000 ? `${two.format(n / 1000)} mil. lei` : `${whole.format(n * 1000)} lei`;
}
export const lei = (thousands: number) => whole.format(Math.round(thousands * 1000));
export const percent = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 1 }).format(Math.abs(n * 100))}%`;
export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function day(iso: string, year = true) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("ro-RO", { day: "numeric", month: "long", ...(year && { year: "numeric" }) });
}
