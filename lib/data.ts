// Toate datele din demo. Firmele, oamenii și cifrele sunt inventate.
// Sumele sunt în mii de lei. Datele calendaristice se socotesc față de azi, în lib/calendar.ts.
import type { Text } from "./i18n";
import { LAST, MONTHS, WINDOW, YEAR, YEARS, calendarMonth, fromToday, monthAfter, nameOfMonth, nextDay, toWindow, addDays, workday } from "./calendar";

export type FirmId = "campul" | "silozuri" | "drum";

export type Firm = {
  id: FirmId;
  name: string;
  kind: string;
  color: string;
  /** cuvinte după care asistentul recunoaște firma într-o întrebare */
  words: string[];
  /** ultimele 12 luni încheiate, de la cea mai veche */
  revenue: number[];
  costs: number[];
  lastYear: { revenue: number; profit: number };
  cash: number;
  currentAssets: number;
  currentDebts: number;
  loans: number;
  /** rate și dobânzi plătite în ultimele 12 luni */
  loanPayments: number;
  /** cât din venituri vine din vânzarea recoltei */
  harvestShare?: number;
  employees: number;
  /** cât la sută din cheltuieli merge pe fiecare categorie, în ordinea din COSTS */
  costShares: number[];
  loanList: { name: string; left: number; until: number }[];
  /** cu cât schimbă bugetul veniturile (0,05 = +5%) */
  planGrowth: number;
};

export const COSTS = ["Cheltuieli de personal", "Combustibil și energie", "Materii prime și materiale", "Mentenanță", "Arendă și chirii", "Asigurări și alte cheltuieli"];

export const FIRMS: Firm[] = [
  {
    id: "campul", name: "Câmpul Nou", kind: "Fermă, 1.150 ha", color: "var(--campul)", words: ["campul", "ferma", "agricol"],
    revenue: toWindow([420, 380, 510, 620, 700, 980, 2150, 2600, 1480, 900, 640, 450]),
    costs: toWindow([510, 540, 690, 760, 720, 810, 1240, 1390, 980, 690, 560, 590]),
    lastYear: { revenue: 10980, profit: 2190 },
    cash: 1240, currentAssets: 4100, currentDebts: 2350, loans: 3850, loanPayments: 756, harvestShare: 0.66,
    employees: 23, costShares: [16, 17, 36, 9, 16, 6], planGrowth: 0,
    loanList: [{ name: "Credit de investiții, utilaje", left: 2350, until: YEAR + 5 }, { name: "Credit ipotecar, teren agricol", left: 1500, until: YEAR + 10 }],
  },
  {
    id: "silozuri", name: "Trei Silozuri", kind: "Depozitare cereale", color: "var(--silozuri)", words: ["siloz", "depozit"],
    revenue: toWindow([310, 295, 330, 340, 335, 360, 520, 610, 580, 470, 430, 390]),
    costs: toWindow([250, 248, 262, 270, 268, 290, 365, 410, 398, 345, 322, 318]),
    lastYear: { revenue: 4610, profit: 1105 },
    cash: 610, currentAssets: 1480, currentDebts: 1020, loans: 2100, loanPayments: 444,
    employees: 14, costShares: [30, 28, 4, 17, 11, 10], planGrowth: 0.05,
    loanList: [{ name: "Credit de investiții, siloz", left: 1650, until: YEAR + 7 }, { name: "Credit de investiții, uscător", left: 450, until: YEAR + 3 }],
  },
  {
    id: "drum", name: "Drum Drept", kind: "Transport marfă, 14 camioane", color: "var(--drum)", words: ["drum", "transport", "camioane"],
    revenue: toWindow([560, 545, 590, 610, 605, 640, 780, 820, 760, 690, 655, 640]),
    costs: toWindow([545, 552, 571, 598, 612, 634, 731, 770, 742, 688, 667, 657]),
    lastYear: { revenue: 7480, profit: 290 },
    cash: 180, currentAssets: 1310, currentDebts: 1420, loans: 1640, loanPayments: 420,
    employees: 19, costShares: [31, 38, 2, 13, 6, 10], planGrowth: 0,
    loanList: [{ name: "Leasing financiar, camioane", left: 1240, until: YEAR + 4 }, { name: "Linie de credit, capital de lucru", left: 400, until: YEAR + 1 }],
  },
];

export const firmById = (id: FirmId) => FIRMS.find((f) => f.id === id)!;

/* ---------- facturi și plăți ---------- */

export type Invoice = { firm: FirmId; client: string; amount: number; due: string };
export const INVOICES: Invoice[] = [
  { firm: "drum", client: "Mobila Stejar Înalt", amount: 245, due: fromToday(-77) },
  { firm: "drum", client: "Materiale Zid Bun", amount: 190, due: fromToday(-68) },
  { firm: "drum", client: "Băuturi Izvor Repede", amount: 165, due: fromToday(-31) },
  { firm: "silozuri", client: "Nutrețuri Valea Mică", amount: 90, due: fromToday(-17) },
  { firm: "campul", client: "Nutrețuri Valea Mică", amount: 210, due: fromToday(-11) },
  { firm: "silozuri", client: "Ferma Lanul Alb", amount: 230, due: fromToday(9) },
  { firm: "campul", client: "Moara Trei Pietre", amount: 320, due: fromToday(15) },
  { firm: "drum", client: "Depozitul Poarta Mare", amount: 140, due: fromToday(18) },
  { firm: "silozuri", client: "Agro Șapte Brazi", amount: 175, due: fromToday(21) },
  { firm: "drum", client: "Legume Grădina Lungă", amount: 95, due: fromToday(24) },
  { firm: "campul", client: "Brutăriile Spicul Nou", amount: 180, due: fromToday(28) },
  { firm: "silozuri", client: "Moara Trei Pietre", amount: 160, due: fromToday(32) },
  { firm: "campul", client: "Uleiuri Floare Dublă", amount: 150, due: fromToday(38) },
  { firm: "drum", client: "Mobila Stejar Înalt", amount: 80, due: fromToday(39) },
  { firm: "silozuri", client: "Uleiuri Floare Dublă", amount: 65, due: fromToday(44) },
  { firm: "drum", client: "Băuturi Izvor Repede", amount: 65, due: fromToday(45) },
];

export type Payment = { firm: FirmId; name: Text; amount: number; due: string };
// Plățile cu zi fixă: ratele pe 5, salariile pe 8, TVA pe 25.
const RATES = nextDay(5);
const WAGES = nextDay(8);
const VAT = nextDay(25);
const wages: Text = ["Salarii, {month}", { month: nameOfMonth(addDays(WAGES, -15)) }];
const fuel = (days: number, text = "Combustibil, {month}"): Text => [text, { month: nameOfMonth(fromToday(days - 10)) }];
export const PAYMENTS: Payment[] = [
  { firm: "drum", name: fuel(7), amount: 165, due: fromToday(7) },
  { firm: "campul", name: "Arendă, tranșa a doua", amount: 260, due: fromToday(8) },
  { firm: "silozuri", name: "Energie", amount: 88, due: fromToday(9) },
  { firm: "campul", name: "Rată credite de investiții", amount: 63, due: RATES },
  { firm: "silozuri", name: "Rată credite de investiții", amount: 37, due: RATES },
  { firm: "drum", name: "Rată leasing financiar", amount: 35, due: RATES },
  { firm: "campul", name: wages, amount: 130, due: WAGES },
  { firm: "silozuri", name: wages, amount: 94, due: WAGES },
  { firm: "drum", name: wages, amount: 185, due: WAGES },
  { firm: "campul", name: "Semințe", amount: 420, due: fromToday(22) },
  { firm: "drum", name: "Asigurări camioane", amount: 48, due: fromToday(25) },
  { firm: "silozuri", name: "Mentenanță uscător", amount: 72, due: fromToday(29) },
  { firm: "campul", name: "TVA", amount: 95, due: VAT },
  { firm: "silozuri", name: "TVA", amount: 41, due: VAT },
  { firm: "drum", name: "TVA", amount: 62, due: VAT },
  { firm: "campul", name: "Îngrășăminte", amount: 310, due: fromToday(36) },
  { firm: "drum", name: fuel(37, "Combustibil, {month}, factura a doua"), amount: 150, due: fromToday(37) },
];

/* ---------- oameni ---------- */

export type User = { id: string; name: string; role: string; firms: FirmId[] };

export const USERS: User[] = [
  { id: "andrei", name: "Andrei Marin", role: "Asociat unic, trei societăți", firms: ["campul", "silozuri", "drum"] },
  { id: "elena", name: "Elena Stan", role: "Contabil-șef, Trei Silozuri", firms: ["silozuri"] },
];

/* ---------- documente ---------- */

export type DocKind = "raport" | "trimestru" | "indicatori" | "costuri" | "date" | "facturi" | "credite" | "buget" | "contract";
/** month: poziția din WINDOW la care se referă documentul */
export type Doc = { id: string; name: Text; category: string; firm: FirmId; date: string; kind: DocKind; month: number; format: "PDF" | "Excel" };

export const CATEGORIES = ["Rapoarte de management", "Analize", "Date financiare", "Finanțare", "Contracte"];
/** Bugetul se face din noiembrie pentru anul care vine. */
export const PLAN_YEAR = Number(fromToday(60).slice(0, 4));

const doc = (firm: FirmId, id: string, name: Text, category: string, date: string, kind: DocKind, format: Doc["format"] = "PDF", month = LAST): Doc =>
  ({ id: `${firm}-${id}`, name, category, firm, date, kind, month, format });

// Un trimestru se poate analiza dacă toate cele trei luni sunt încheiate, iar analiza apare pe 18.
const quarters = WINDOW.flatMap((_, i) => {
  const date = workday(monthAfter(i, 18));
  return i >= 2 && calendarMonth(i) % 3 === 2 && date <= fromToday(0) ? [{ i, date, name: ["Analiza trimestrului {n}, {year}", { n: (calendarMonth(i) + 1) / 3, year: YEARS[i] }] as Text }] : [];
});

export const DOCS: Doc[] = FIRMS.flatMap(({ id }): Doc[] => [
  ...WINDOW.map((_, i) => doc(id, `raport-${i + 1}`, ["Raport de management, {month} {year}", { month: MONTHS[i], year: YEARS[i] }], "Rapoarte de management", workday(monthAfter(i, 10)), "raport", "PDF", i)),
  ...quarters.map((q) => doc(id, `trimestru-${q.i + 1}`, q.name, "Analize", q.date, "trimestru", "PDF", q.i)),
  doc(id, "analiza", "Analiza indicatorilor financiari", "Analize", workday(monthAfter(LAST, 10)), "indicatori"),
  doc(id, "costuri", "Structura cheltuielilor", "Analize", workday(fromToday(-7)), "costuri"),
  doc(id, "buget", ["Buget {year}, versiunea 1", { year: PLAN_YEAR }], "Analize", workday(fromToday(-5)), "buget"),
  doc(id, "date", "Venituri, cheltuieli și EBITDA, 12 luni", "Date financiare", workday(monthAfter(LAST, 9)), "date", "Excel"),
  doc(id, "facturi", "Balanța creanțelor", "Date financiare", fromToday(0), "facturi", "Excel"),
  doc(id, "credite", "Situația datoriei financiare", "Finanțare", workday(fromToday(-10)), "credite"),
  doc(id, "contract", "Contract de consultanță", "Contracte", workday(fromToday(-437)), "contract"),
]).sort((a, b) => b.date.localeCompare(a.date));

export * from "./calendar";
export * from "./meetings";
