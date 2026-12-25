// Calculele. Portalul, rapoartele și asistentul folosesc aceleași funcții,
// deci o cifră nu poate să difere de la un ecran la altul.
import { COSTS, FIRMS, INVOICES, PAYMENTS, TODAY, addDays, calendarMonth, daysBetween, fromToday, type Firm, type FirmId } from "./data";

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Veniturile, cheltuielile și profitul din ultimele 12 luni. */
export function totals(f: Firm) {
  const revenue = sum(f.revenue);
  const costs = sum(f.costs);
  return { revenue, costs, profit: revenue - costs };
}
/** Aceleași cifre, din ianuarie până în luna i. Lipsurile din fereastra de 12 luni vin din aceeași lună a anului. */
export function yearToDate(f: Firm, i: number) {
  const inYear = f.revenue.map((_, k) => k).filter((k) => calendarMonth(k) <= calendarMonth(i));
  const revenue = sum(inYear.map((k) => f.revenue[k]));
  const costs = sum(inYear.map((k) => f.costs[k]));
  return { revenue, costs, profit: revenue - costs };
}

/** Câți lei are firma pe termen scurt pentru fiecare leu de plătit. Sub 1 e un semn de alarmă. */
export const liquidity = (f: Firm) => f.currentAssets / f.currentDebts;

/** De câte ori acoperă profitul ratele la bancă (DSCR). Băncile cer de obicei peste 1,2. */
export const coverage = (f: Firm) => totals(f).profit / f.loanPayments;

export const LIMITS = { liquidity: 1, coverage: 1.2 };

export function warnings(f: Firm) {
  const list: string[] = [];
  if (coverage(f) < LIMITS.coverage) list.push(`DSCR de ${decimal(coverage(f))}, sub pragul de ${decimal(LIMITS.coverage)}.`);
  if (liquidity(f) < LIMITS.liquidity) list.push(`Lichiditate curentă de ${decimal(liquidity(f))}, sub pragul de ${decimal(LIMITS.liquidity)}.`);
  const { profit } = totals(f);
  if (profit < f.lastYear.profit * 0.7) list.push(`EBITDA în scădere an la an, de la ${money(f.lastYear.profit)} la ${money(profit)}.`);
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

/** Zile de întârziere față de „astăzi”. Negativ înseamnă că mai e timp. */
export const daysLate = (due: string) => daysBetween(due, TODAY);
export const invoicesOf = (ids: FirmId[]) => INVOICES.filter((x) => ids.includes(x.firm));
export const lateInvoices = (ids: FirmId[]) => invoicesOf(ids).filter((x) => daysLate(x.due) > 0);
export const paymentsOf = (ids: FirmId[]) => PAYMENTS.filter((x) => ids.includes(x.firm));

export type CashDay = { date: string; balance: number; events: { name: string; amount: number }[] };
export const CASH_DAYS = 40;

/**
 * Banii din conturi, zi cu zi. Facturile la termen se socotesc încasate în ziua scadenței.
 * Cele întârziate intră doar dacă presupunem că sunt plătite mâine.
 */
export function cashLine(ids: FirmId[], latePay = false): CashDay[] {
  const moves = [
    ...invoicesOf(ids).map((x) => ({ date: daysLate(x.due) > 0 ? (latePay ? fromToday(1) : "") : x.due, name: x.client, amount: x.amount })),
    ...paymentsOf(ids).map((x) => ({ date: x.due, name: x.name, amount: -x.amount })),
  ];
  let balance = sum(FIRMS.filter((f) => ids.includes(f.id)).map((f) => f.cash));
  return Array.from({ length: CASH_DAYS + 1 }, (_, i) => {
    const date = addDays(TODAY, i);
    const events = moves.filter((m) => m.date === date);
    balance += sum(events.map((e) => e.amount));
    return { date, balance, events };
  });
}
/** Prima zi în care contul firmei trece pe minus, dacă există. */
export const cashGap = (id: FirmId, latePay = false) => cashLine([id], latePay).find((d) => d.balance < 0);

/* ---------- credit nou ---------- */

/** Dobânda anuală folosită în simulări. */
export const INTEREST = 0.08;
const month = INTEREST / 12;

/** Rata lunară, cu rate egale. Suma e în mii de lei. */
export const installment = (amount: number, years: number) => (amount * month) / (1 - (1 + month) ** (-years * 12));

export type Verdict = "da" | "limita" | "nu";
/** Ce se întâmplă cu firma dacă ia un credit nou. */
export function newLoan(f: Firm, amount: number, years: number) {
  const rate = installment(amount, years);
  const profit = totals(f).profit / 12;
  const current = f.loanPayments / 12;
  const cover = profit / (current + rate);
  const verdict: Verdict = cover >= LIMITS.coverage ? "da" : cover >= 1 ? "limita" : "nu";
  // Cea mai mare sumă cu care firma rămâne peste pragul băncilor.
  const room = profit / LIMITS.coverage - current;
  const most = Math.max(0, Math.floor((room * (1 - (1 + month) ** (-years * 12))) / month / 50) * 50);
  return { rate, interest: rate * years * 12 - amount, profit, current, cover, verdict, most };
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
const short = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 });
/** Pentru credite: rate rotunjite la sute de lei și milioane fără zerouri inutile. */
export const loanMoney = (thousands: number) => (thousands >= 1000 ? `${short.format(thousands / 1000)} mil. lei` : `${whole.format(Math.round(thousands * 10) * 100)} lei`);
export const lei = (thousands: number) => whole.format(Math.round(thousands * 1000));
export const percent = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 1 }).format(Math.abs(n * 100))}%`;
export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export function day(iso: string, year = true) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("ro-RO", { day: "numeric", month: "long", ...(year && { year: "numeric" }) });
}
