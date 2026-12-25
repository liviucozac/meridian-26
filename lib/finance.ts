// Calculele. Portalul, rapoartele și asistentul folosesc aceleași funcții,
// deci o cifră nu poate să difere de la un ecran la altul.
import { COSTS, FIRMS, INVOICES, PAYMENTS, TODAY, type Firm, type FirmId } from "./data";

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

/* ---------- cheltuieli, facturi, bani în cont ---------- */

/** Cheltuielile pe categorii, pentru una sau mai multe firme, de la cea mai mare. */
export function costBreakdown(firms: Firm[], costsOf = (f: Firm) => totals(f).costs) {
  const total = sum(firms.map(costsOf));
  return COSTS.map((name, i) => {
    const amount = sum(firms.map((f) => (costsOf(f) * f.costShares[i]) / 100));
    return { name, amount, share: amount / total };
  }).sort((a, b) => b.amount - a.amount);
}

const DAY = 86_400_000;
const at = (iso: string) => Date.parse(`${iso}T12:00:00Z`);
/** Zile de întârziere față de „astăzi”. Negativ înseamnă că mai e timp. */
export const daysLate = (due: string) => Math.round((at(TODAY) - at(due)) / DAY);
export const invoicesOf = (ids: FirmId[]) => INVOICES.filter((x) => ids.includes(x.firm));
export const lateInvoices = (ids: FirmId[]) => invoicesOf(ids).filter((x) => daysLate(x.due) > 0);
export const paymentsOf = (ids: FirmId[]) => PAYMENTS.filter((x) => ids.includes(x.firm));

export type CashDay = { date: string; balance: number; events: { name: string; amount: number }[] };
export const CASH_DAYS = 40;

/**
 * Banii din conturi, zi cu zi. Facturile la termen se socotesc încasate în ziua scadenței.
 * Cele întârziate intră doar dacă presupunem că sunt plătite pe 4 ianuarie.
 */
export function cashLine(ids: FirmId[], latePay = false): CashDay[] {
  const moves = [
    ...invoicesOf(ids).map((x) => ({ date: daysLate(x.due) > 0 ? (latePay ? "2027-01-04" : "") : x.due, name: x.client, amount: x.amount })),
    ...paymentsOf(ids).map((x) => ({ date: x.due, name: x.name, amount: -x.amount })),
  ];
  let balance = sum(FIRMS.filter((f) => ids.includes(f.id)).map((f) => f.cash));
  return Array.from({ length: CASH_DAYS + 1 }, (_, i) => {
    const date = new Date(at(TODAY) + i * DAY).toISOString().slice(0, 10);
    const events = moves.filter((m) => m.date === date);
    balance += sum(events.map((e) => e.amount));
    return { date, balance, events };
  });
}
/** Prima zi în care contul firmei trece pe minus, dacă există. */
export const cashGap = (id: FirmId, latePay = false) => cashLine([id], latePay).find((d) => d.balance < 0);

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
