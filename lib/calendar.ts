// Calendarul demo-ului. Totul pornește de la data de azi, deci site-ul arată mereu la zi:
// ultimele 12 luni încheiate, ședințe recente, facturi și plăți în jurul zilei curente.

const DAY = 86_400_000;
const time = (iso: string) => Date.parse(`${iso}T12:00:00Z`);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Serverul alege ziua și o scrie în <html data-today>, iar browserul o citește de acolo.
 * Așa, pagina trimisă și pagina din browser au mereu aceeași dată.
 */
function readToday() {
  const sent = typeof document === "undefined" ? process.env.M26_TODAY : document.documentElement.dataset.today;
  return sent || new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Bucharest" }).format(new Date());
}
export const TODAY = readToday();
export const YEAR = Number(TODAY.slice(0, 4));

export const addDays = (date: string, days: number) => iso(time(date) + days * DAY);
export const daysBetween = (from: string, to: string) => Math.round((time(to) - time(from)) / DAY);
/** O dată față de azi: fromToday(-7) este acum o săptămână. */
export const fromToday = (days: number) => addDays(TODAY, days);

/** Dacă data cade în weekend, vinerea dinainte. */
export function workday(date: string) {
  const day = new Date(time(date)).getUTCDay();
  return day === 0 ? addDays(date, -2) : day === 6 ? addDays(date, -1) : date;
}
/** Următoarea zi N din lună (de exemplu 25, pentru TVA), cel mai devreme poimâine. */
export function nextDay(n: number) {
  let date = fromToday(2);
  while (Number(date.slice(8)) !== n) date = addDays(date, 1);
  return date;
}
/** Ultima dată când a fost „LL-ZZ”, înainte de o altă dată. */
export function lastTime(monthDay: string, before: string) {
  const year = Number(before.slice(0, 4));
  const date = `${year}-${monthDay}`;
  return workday(date < before ? date : `${year - 1}-${monthDay}`);
}

/** Raportul unei luni apare până pe 10 ale lunii următoare. Până atunci, luna nu e încheiată. */
const back = Number(TODAY.slice(8)) >= 10 ? 1 : 2;
const closed = YEAR * 12 + Number(TODAY.slice(5, 7)) - 1 - back;

/** Ultimele 12 luni încheiate, ca „AAAA-LL”, de la cea mai veche la cea mai nouă. */
export const WINDOW = Array.from({ length: 12 }, (_, i) => {
  const n = closed - 11 + i;
  return `${Math.floor(n / 12)}-${pad((n % 12) + 1)}`;
});
export const LAST = 11;
/** Luna din calendar (0 = ianuarie) pentru o poziție din WINDOW. */
export const calendarMonth = (i: number) => Number(WINDOW[i].slice(5)) - 1;
/** Ziua N din luna de după o lună din WINDOW. */
export function monthAfter(i: number, day: number) {
  const n = closed - 11 + i + 1;
  return `${Math.floor(n / 12)}-${pad((n % 12) + 1)}-${pad(day)}`;
}

export const MONTH_NAMES = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
export const nameOfMonth = (date: string) => MONTH_NAMES[Number(date.slice(5, 7)) - 1];
/** Numele lunilor, în ordinea din WINDOW. */
export const MONTHS = WINDOW.map((m) => nameOfMonth(m));
export const SHORT_MONTHS = MONTHS.map((m) => (m === "noiembrie" ? "nov" : m.slice(0, 3)));
export const YEARS = WINDOW.map((m) => m.slice(0, 4));
/** Rotește 12 valori scrise ianuarie - decembrie în ordinea din WINDOW. */
export const toWindow = (values: number[]) => WINDOW.map((_, i) => values[calendarMonth(i)]);
