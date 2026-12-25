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
};

export const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie"];
export const SHORT_MONTHS = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov"];

export const FIRMS: Firm[] = [
  {
    id: "campul", name: "Câmpul Nou", kind: "Fermă, 1.150 ha", color: "#8a2350", words: ["campul", "ferma", "agricol"],
    revenue: [420, 380, 510, 620, 700, 980, 2150, 2600, 1480, 900, 640],
    costs: [510, 540, 690, 760, 720, 810, 1240, 1390, 980, 690, 560],
    lastYear: { revenue: 10450, profit: 2130 },
    cash: 1240, currentAssets: 4100, currentDebts: 2350, loans: 3850, loanPayments: 690, harvestShare: 0.72,
  },
  {
    id: "silozuri", name: "Trei Silozuri", kind: "Depozitare cereale", color: "#d9692b", words: ["siloz", "depozit"],
    revenue: [310, 295, 330, 340, 335, 360, 520, 610, 580, 470, 430],
    costs: [250, 248, 262, 270, 268, 290, 365, 410, 398, 345, 322],
    lastYear: { revenue: 4220, profit: 1010 },
    cash: 610, currentAssets: 1480, currentDebts: 1020, loans: 2100, loanPayments: 410,
  },
  {
    id: "drum", name: "Drum Drept", kind: "Transport marfă, 14 camioane", color: "#3f7fbf", words: ["drum", "transport", "camioane"],
    revenue: [560, 545, 590, 610, 605, 640, 780, 820, 760, 690, 655],
    costs: [545, 552, 571, 598, 612, 634, 731, 770, 742, 688, 667],
    lastYear: { revenue: 6980, profit: 420 },
    cash: 180, currentAssets: 1310, currentDebts: 1420, loans: 1640, loanPayments: 380,
  },
];

export const firmById = (id: FirmId) => FIRMS.find((f) => f.id === id)!;

/* ---------- oameni ---------- */

export type User = { id: string; name: string; role: string; firms: FirmId[] };

export const USERS: User[] = [
  { id: "andrei", name: "Andrei Marin", role: "Proprietar, trei firme", firms: ["campul", "silozuri", "drum"] },
  { id: "elena", name: "Elena Stan", role: "Contabilă la Trei Silozuri", firms: ["silozuri"] },
];

export const CONSULTANTS = { ioana: "Ioana Văleanu", matei: "Matei Dobrin" };

/* ---------- ședințe ---------- */

export type Line = { at: number; who: string; text: string; topic?: "credit" | "prognoza" };
export type Task = { text: string; due: string; firm: FirmId };
export type Meeting = {
  id: string; title: string; date: string; firms: FirmId[]; length: number;
  summary: string; decisions: string[]; tasks: Task[]; lines: Line[];
};

const t = (m: number, s = 0) => m * 60 + s;
const { ioana, matei } = CONSULTANTS;

export const MEETINGS: Meeting[] = [
  {
    id: "decembrie", title: "Ședința lunară, noiembrie", date: "2026-12-10", firms: ["campul", "silozuri", "drum"], length: t(24, 30),
    summary: "Grupul închide anul cu profit bun la fermă și la silozuri. Drum Drept acoperă greu ratele, așa că creditul pentru camioane noi se amână.",
    decisions: ["Nu semnăm creditul pentru camioane până nu avem o a doua ofertă.", "Drum Drept renegociază termenele de plată cu primii cinci clienți."],
    tasks: [
      { text: "Cere a doua ofertă de credit pentru camioane", due: "2027-01-12", firm: "drum" },
      { text: "Trimite lista clienților Drum Drept cu facturi peste 60 de zile", due: "2027-01-08", firm: "drum" },
      { text: "Confirmă prețul din contractele de porumb pentru primăvară", due: "2027-01-20", firm: "campul" },
      { text: "Aprobă bugetul de mentenanță la uscător", due: "2027-01-15", firm: "silozuri" },
    ],
    lines: [
      { at: t(0, 10), who: ioana, text: "Bună ziua, Andrei. Avem trei subiecte: cifrele din noiembrie, creditul pentru camioane și planul pentru primăvară." },
      { at: t(2, 5), who: matei, text: "Ferma a închis bine. Noiembrie e o lună slabă, dar anul e peste cel trecut, și la venituri, și la profit." },
      { at: t(5, 0), who: ioana, text: "La Drum Drept mă uit la numerar. Aveți 180 de mii în cont și facturi de plată de peste un milion. Asta e problema, nu profitul." },
      { at: t(7, 40), who: "Andrei Marin", text: "Știu, clienții mari plătesc la 90 de zile. Și eu plătesc motorina pe loc." },
      { at: t(11, 20), who: matei, text: "De asta zic să renegociem termenele cu primii cinci clienți. Dacă plătesc la 60 de zile, scăpăm de linia de credit." },
      { at: t(14, 15), who: ioana, topic: "credit", text: "Creditul pentru camioane nu îl semnăm acum. Cerem o a doua ofertă și revenim în ianuarie, cu cifrele pe tot anul." },
      { at: t(18, 30), who: matei, topic: "prognoza", text: "Pentru anul viitor mergem pe un scenariu prudent: ferma la același nivel, silozurile cu cinci la sută în plus, transportul pe zero." },
      { at: t(22, 50), who: "Andrei Marin", text: "De acord. Vă trimit lista de facturi până pe 8 ianuarie." },
    ],
  },
  {
    id: "noiembrie", title: "Oferta de credit pentru camioane", date: "2026-11-12", firms: ["drum"], length: t(18, 10),
    summary: "Prima ofertă pentru patru camioane noi. Rata lunară ar depăși ce produce firma acum.",
    decisions: ["Păstrăm oferta ca reper, dar nu o acceptăm."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: matei, text: "Avem prima ofertă: patru camioane, cinci ani, cu avans de 20 la sută." },
      { at: t(4, 30), who: "Andrei Marin", text: "Rata mi se pare mare față de ce rămâne la sfârșitul lunii." },
      { at: t(5, 20), who: matei, text: "Este. Firma produce acum mai puțin de jumătate din cât are de plătit la bancă." },
      { at: t(12, 0), who: ioana, topic: "credit", text: "O ținem ca reper și căutăm ceva mai bun. Nu ne grăbește nimeni." },
    ],
  },
  {
    id: "octombrie", title: "După recoltă", date: "2026-10-15", firms: ["campul", "silozuri"], length: t(21, 0),
    summary: "Recolta s-a vândut peste prețul din buget. Silozurile au fost pline din iulie până în septembrie.",
    decisions: ["O parte din profitul fermei rămâne rezervă pentru semănat.", "Silozurile păstrează tariful până în primăvară."],
    tasks: [],
    lines: [
      { at: t(0, 20), who: ioana, text: "Campania s-a încheiat. Iulie și august au adus aproape jumătate din veniturile fermei pe tot anul." },
      { at: t(5, 10), who: matei, text: "Prețul a fost mai bun decât în buget. Dacă scădea cu zece la sută, profitul scădea cu aproape o treime." },
      { at: t(9, 45), who: "Andrei Marin", text: "Vreau să rămână bani puși deoparte pentru semănat, să nu mai luăm credit în martie." },
      { at: t(16, 30), who: ioana, topic: "prognoza", text: "La silozuri păstrăm tariful. Cererea e bună și pentru anul viitor." },
    ],
  },
];

/* ---------- documente ---------- */

export type DocKind = "raport" | "indicatori" | "date" | "contract";
export type Doc = { id: string; name: string; category: string; firm: FirmId; date: string; kind: DocKind; month: number; format: "PDF" | "Excel" };

export const CATEGORIES = ["Rapoarte lunare", "Analize", "Date financiare", "Contracte"];

export const DOCS: Doc[] = FIRMS.flatMap((f): Doc[] => [
  { id: `${f.id}-raport-11`, name: "Raport lunar, noiembrie 2026", category: "Rapoarte lunare", firm: f.id, date: "2026-12-09", kind: "raport", month: 10, format: "PDF" },
  { id: `${f.id}-raport-10`, name: "Raport lunar, octombrie 2026", category: "Rapoarte lunare", firm: f.id, date: "2026-11-10", kind: "raport", month: 9, format: "PDF" },
  { id: `${f.id}-raport-9`, name: "Raport lunar, septembrie 2026", category: "Rapoarte lunare", firm: f.id, date: "2026-10-12", kind: "raport", month: 8, format: "PDF" },
  { id: `${f.id}-analiza`, name: "Analiza indicatorilor", category: "Analize", firm: f.id, date: "2026-12-09", kind: "indicatori", month: 10, format: "PDF" },
  { id: `${f.id}-date`, name: "Venituri și cheltuieli 2026", category: "Date financiare", firm: f.id, date: "2026-12-07", kind: "date", month: 10, format: "Excel" },
  { id: `${f.id}-contract`, name: "Contract de colaborare", category: "Contracte", firm: f.id, date: "2026-01-15", kind: "contract", month: 0, format: "PDF" },
]).sort((a, b) => b.date.localeCompare(a.date));
