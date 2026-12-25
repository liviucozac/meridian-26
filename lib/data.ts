// Toate datele din demo. Firmele, oamenii și cifrele sunt inventate.
// Sumele sunt în mii de lei, ianuarie - noiembrie 2026.

export type FirmId = "campul" | "silozuri" | "drum";

export type Firm = {
  id: FirmId;
  name: string;
  kind: string;
  color: string;
  /** cuvinte după care asistentul recunoaște firma într-o întrebare */
  words: string[];
  revenue: number[];
  costs: number[];
  lastYear: { revenue: number; profit: number };
  cash: number;
  currentAssets: number;
  currentDebts: number;
  loans: number;
  /** rate și dobânzi plătite în 2026, până în noiembrie */
  loanPayments: number;
  /** cât din venituri vine din vânzarea recoltei */
  harvestShare?: number;
  employees: number;
  /** cât la sută din cheltuieli merge pe fiecare categorie, în ordinea din COSTS */
  costShares: number[];
  loanList: { name: string; left: number; until: number }[];
  /** cu cât schimbă bugetul pe 2027 veniturile (0,05 = +5%) */
  plan2027: number;
};

export const COSTS = ["Salarii", "Motorină și energie", "Semințe și materiale", "Întreținere", "Arendă și chirii", "Asigurări și altele"];

/** „Astăzi” în demo. Facturile și plățile se socotesc față de ziua asta. */
export const TODAY = "2026-12-21";

export const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie"];
export const SHORT_MONTHS = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov"];

export const FIRMS: Firm[] = [
  {
    id: "campul", name: "Câmpul Nou", kind: "Fermă, 1.150 ha", color: "var(--campul)", words: ["campul", "ferma", "agricol"],
    revenue: [420, 380, 510, 620, 700, 980, 2150, 2600, 1480, 900, 640],
    costs: [510, 540, 690, 760, 720, 810, 1240, 1390, 980, 690, 560],
    lastYear: { revenue: 10450, profit: 2130 },
    cash: 1240, currentAssets: 4100, currentDebts: 2350, loans: 3850, loanPayments: 690, harvestShare: 0.72,
    employees: 23, costShares: [16, 17, 36, 9, 16, 6], plan2027: 0,
    loanList: [{ name: "Tractoare și combină", left: 2350, until: 2031 }, { name: "Teren agricol", left: 1500, until: 2036 }],
  },
  {
    id: "silozuri", name: "Trei Silozuri", kind: "Depozitare cereale", color: "var(--silozuri)", words: ["siloz", "depozit"],
    revenue: [310, 295, 330, 340, 335, 360, 520, 610, 580, 470, 430],
    costs: [250, 248, 262, 270, 268, 290, 365, 410, 398, 345, 322],
    lastYear: { revenue: 4220, profit: 1010 },
    cash: 610, currentAssets: 1480, currentDebts: 1020, loans: 2100, loanPayments: 410,
    employees: 14, costShares: [30, 28, 4, 17, 11, 10], plan2027: 0.05,
    loanList: [{ name: "Silozul nou", left: 1650, until: 2033 }, { name: "Uscător", left: 450, until: 2029 }],
  },
  {
    id: "drum", name: "Drum Drept", kind: "Transport marfă, 14 camioane", color: "var(--drum)", words: ["drum", "transport", "camioane"],
    revenue: [560, 545, 590, 610, 605, 640, 780, 820, 760, 690, 655],
    costs: [545, 552, 571, 598, 612, 634, 731, 770, 742, 688, 667],
    lastYear: { revenue: 6980, profit: 420 },
    cash: 180, currentAssets: 1310, currentDebts: 1420, loans: 1640, loanPayments: 380,
    employees: 19, costShares: [31, 38, 2, 13, 6, 10], plan2027: 0,
    loanList: [{ name: "Leasing camioane", left: 1240, until: 2030 }, { name: "Linie de credit", left: 400, until: 2027 }],
  },
];

export const firmById = (id: FirmId) => FIRMS.find((f) => f.id === id)!;

/* ---------- facturi și plăți ---------- */

export type Invoice = { firm: FirmId; client: string; amount: number; due: string };
export const INVOICES: Invoice[] = [
  { firm: "drum", client: "Mobila Stejar Înalt", amount: 245, due: "2026-10-05" },
  { firm: "drum", client: "Materiale Zid Bun", amount: 190, due: "2026-10-14" },
  { firm: "drum", client: "Băuturi Izvor Repede", amount: 165, due: "2026-11-20" },
  { firm: "silozuri", client: "Nutrețuri Valea Mică", amount: 90, due: "2026-12-04" },
  { firm: "campul", client: "Nutrețuri Valea Mică", amount: 210, due: "2026-12-10" },
  { firm: "silozuri", client: "Ferma Lanul Alb", amount: 230, due: "2026-12-30" },
  { firm: "campul", client: "Moara Trei Pietre", amount: 320, due: "2027-01-05" },
  { firm: "drum", client: "Depozitul Poarta Mare", amount: 140, due: "2027-01-08" },
  { firm: "silozuri", client: "Agro Șapte Brazi", amount: 175, due: "2027-01-11" },
  { firm: "drum", client: "Legume Grădina Lungă", amount: 95, due: "2027-01-14" },
  { firm: "campul", client: "Brutăriile Spicul Nou", amount: 180, due: "2027-01-18" },
  { firm: "silozuri", client: "Moara Trei Pietre", amount: 160, due: "2027-01-22" },
  { firm: "campul", client: "Uleiuri Floare Dublă", amount: 150, due: "2027-01-28" },
  { firm: "drum", client: "Mobila Stejar Înalt", amount: 80, due: "2027-01-29" },
  { firm: "silozuri", client: "Uleiuri Floare Dublă", amount: 65, due: "2027-02-03" },
  { firm: "drum", client: "Băuturi Izvor Repede", amount: 65, due: "2027-02-04" },
];

export type Payment = { firm: FirmId; name: string; amount: number; due: string };
export const PAYMENTS: Payment[] = [
  { firm: "drum", name: "Motorină, decembrie", amount: 165, due: "2026-12-28" },
  { firm: "campul", name: "Arendă, a doua tranșă", amount: 260, due: "2026-12-29" },
  { firm: "silozuri", name: "Energie, decembrie", amount: 88, due: "2026-12-30" },
  { firm: "campul", name: "Rată utilaje și teren", amount: 63, due: "2027-01-05" },
  { firm: "silozuri", name: "Rată siloz și uscător", amount: 37, due: "2027-01-05" },
  { firm: "drum", name: "Rată camioane", amount: 35, due: "2027-01-05" },
  { firm: "campul", name: "Salarii, decembrie", amount: 130, due: "2027-01-08" },
  { firm: "silozuri", name: "Salarii, decembrie", amount: 94, due: "2027-01-08" },
  { firm: "drum", name: "Salarii, decembrie", amount: 185, due: "2027-01-08" },
  { firm: "campul", name: "Semințe pentru primăvară", amount: 420, due: "2027-01-12" },
  { firm: "drum", name: "Asigurări camioane", amount: 48, due: "2027-01-15" },
  { firm: "silozuri", name: "Revizie uscător", amount: 72, due: "2027-01-19" },
  { firm: "campul", name: "TVA", amount: 95, due: "2027-01-25" },
  { firm: "silozuri", name: "TVA", amount: 41, due: "2027-01-25" },
  { firm: "drum", name: "TVA", amount: 62, due: "2027-01-25" },
  { firm: "campul", name: "Îngrășăminte", amount: 310, due: "2027-01-26" },
  { firm: "drum", name: "Motorină, ianuarie", amount: 150, due: "2027-01-27" },
];

/* ---------- oameni ---------- */

export type User = { id: string; name: string; role: string; firms: FirmId[] };

export const USERS: User[] = [
  { id: "andrei", name: "Andrei Marin", role: "Proprietar, trei firme", firms: ["campul", "silozuri", "drum"] },
  { id: "elena", name: "Elena Stan", role: "Contabilă la Trei Silozuri", firms: ["silozuri"] },
];

/* ---------- documente ---------- */

export type DocKind = "raport" | "trimestru" | "indicatori" | "costuri" | "date" | "facturi" | "credite" | "buget" | "contract";
export type Doc = { id: string; name: string; category: string; firm: FirmId; date: string; kind: DocKind; month: number; format: "PDF" | "Excel" };

export const CATEGORIES = ["Rapoarte lunare", "Analize", "Date financiare", "Credite", "Contracte"];

const pad = (n: number) => String(n).padStart(2, "0");
const doc = (firm: FirmId, id: string, name: string, category: string, date: string, kind: DocKind, format: Doc["format"] = "PDF", month = 10): Doc =>
  ({ id: `${firm}-${id}`, name, category, firm, date, kind, month, format });

export const DOCS: Doc[] = FIRMS.flatMap(({ id }): Doc[] => [
  // Raportul unei luni apare în luna următoare.
  ...MONTHS.map((m, i) => doc(id, `raport-${i + 1}`, `Raport lunar, ${m} 2026`, "Rapoarte lunare", `2026-${pad(i + 2)}-${pad(8 + (i % 3))}`, "raport", "PDF", i)),
  ...[1, 2, 3].map((q) => doc(id, `trimestru-${q}`, `Analiza trimestrului ${q}`, "Analize", `2026-${pad(q * 3 + 1)}-18`, "trimestru", "PDF", q * 3 - 1)),
  doc(id, "analiza", "Analiza indicatorilor", "Analize", "2026-12-09", "indicatori"),
  doc(id, "costuri", "Unde s-au dus banii în 2026", "Analize", "2026-12-14", "costuri"),
  doc(id, "buget", "Buget 2027, prima variantă", "Analize", "2026-12-15", "buget"),
  doc(id, "date", "Venituri și cheltuieli 2026", "Date financiare", "2026-12-07", "date", "Excel"),
  doc(id, "facturi", "Facturi de încasat", "Date financiare", "2026-12-21", "facturi", "Excel"),
  doc(id, "credite", "Situația creditelor", "Credite", "2026-12-11", "credite"),
  doc(id, "contract", "Contract de colaborare", "Contracte", "2026-01-15", "contract"),
]).sort((a, b) => b.date.localeCompare(a.date));

export * from "./meetings";
