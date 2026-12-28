// Asistentul din demo. Nu e un model AI: recunoaște subiectul întrebării și calculează
// răspunsul din datele firmelor la care are acces utilizatorul.
// Într-un proiect real, aici ar fi apelul către AI, cu aceleași reguli de acces.
import { CONSULTANTS, FIRMS, LAST, MEETINGS, MONTHS, MONTH_NAMES, type Firm, type FirmId, type Line, type Meeting } from "./data";
import { CASH_DAYS, LIMITS, cashGap, cashLine, clock, costBreakdown, coverage, daysLate, invoicesOf, lateInvoices, liquidity, newLoan, paymentsOf, sum, totals, warnings } from "./finance";
import type { T, Vars } from "./i18n";

export type Source = { label: string; href: string };
export type Answer = {
  text: string;
  table?: { head: string[]; rows: string[][]; total?: string[] };
  quote?: { who: string; text: string; at: string; href: string; meeting: string };
  list?: string[];
  sources: Source[];
  /** scenarii și prognoze: eticheta „Estimare, nu garanție” */
  estimate?: boolean;
  /** nu există informația: propune un consultant */
  unknown?: boolean;
};

/** Întrebările propuse, în ordinea în care impresionează. */
export const SUGGESTIONS = [
  "Situația financiară a grupului",
  "Decizia privind finanțarea camioanelor",
  "Impactul unei scăderi de 10% a prețului la recoltă",
  "Indicatori sub prag",
  "Creanțe restante pe debitor",
  "Previziune de trezorerie la 40 de zile",
  "Structura cheltuielilor operaționale",
  "Capacitate de îndatorare: 1 milion lei pe 5 ani",
  "Hotărârile ultimei ședințe",
  "Expunerea totală la bănci",
  "Acțiuni în curs",
];

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

/**
 * Întrebările în engleză. Fiecare expresie din stânga devine cuvântul din dreapta, pe care asistentul îl caută mai jos.
 * Așa, regulile de răspuns și cele de acces sunt scrise o singură dată.
 */
const ENGLISH: [RegExp, string][] = [
  [/campul|\bfarm/, "campul"], [/silo|grain|storage/, "siloz"], [/\bdrum\b|truck|fleet|transport|haul/, "camioane"], [/ioana/, "ioana"], [/matei/, "matei"],
  [/\binvest(?!ment loan)|stock market|\bshares\b|crypto|bitcoin/, "investesc"], [/weather|\brain/, "vremea"],
  [/receivable|debtor|\bowes?\b|overdue|unpaid|outstanding|invoice|late pay|pays? late/, "creante"],
  [/cash.?flow|cash forecast|treasury|shortfall|run out|next month|enough (cash|money)|\d+.days?\b/, "trezorerie"],
  [/payable|\bdue\b|to pay\b|upcoming payment|obligation/, "obligatii"],
  [/breakdown|structure|opex|where .*(money|costs?|spend)/, "structura"], [/staff|salar|wage|payroll|personnel/, "personal"], [/fuel|diesel|energy|electric/, "combustibil"], [/\brents?\b|\bland lease/, "chirii"],
  [/employee|headcount|how many people/, "angajat"], [/action|to.?do\b|\btasks?\b|deadline/, "actiuni in curs"],
  [/decision|decided|resolution/, "hotarari"], [/\bloan\b|\bcredit\b|borrow|leasing|financing|afford|debt capacity/, "credit"], [/budget|next year|outlook/, "buget"],
  [/summar|meeting|\bsaid\b|\bsay\b/, "sedinta"], [/harvest|crop|sensitivity|scenario|impact|\bif\b.*\d+%/, "recolta"], [/expensive|higher|increase|\brises?\b|goes up/, "creste"],
  [/dscr|debt service/, "dscr"], [/threshold|worr|risk|problem|danger|warning/, "sub prag"], [/\bdebts?\b|\bbanks?\b|exposure|\bloans\b/, "expunere"],
  [/liquid|\bcash\b|in the bank/, "lichid"], [/last year|year.(on|over).year|\byoy\b/, "an la an"],
  [/ebitda|profit|\bearn|\bmade\b/, "ebitda"], [/revenue|sales|turnover|income/, "venituri"], [/cost|expense|\bspen[dt]/, "cheltuieli"],
  [/compare|compan|group|position|overview|how .*doing|situation/, "grup"],
  ...["january", "february", "march", "april", "\\b(in|for|of|during) may", "june", "july", "august", "september", "october", "november", "december"]
    .map((name, i): [RegExp, string] => [new RegExp(`${name}\\b`), i === 4 ? "luna mai" : MONTH_NAMES[i]]),
];
function fromEnglish(q: string) {
  const numbers = q.replace(/(\d),(?=\d{3})/g, "$1").replace(/(\d+)000\b/g, "$1 mii").replace(/(\d)\s*(k|thousand)\b/g, "$1 mii").replace(/(\d)\s*(m|million)\b/g, "$1 milioane")
    .replace(/(\d+)[\s-]*years?\b/g, "$1 ani").replace(/(\d+)\s*percent/g, "$1%").replace(/minute (\d+)/g, "minutul $1").match(/minutul \d+|\d+(\.\d+)?( mii| milioane| ani|%)/g);
  return [...ENGLISH.filter(([words]) => words.test(q)).map(([, word]) => word), ...(numbers ?? [])].join(" ");
}

/**
 * @param selected firmele bifate acum în portal
 * @param allowed firmele la care utilizatorul are dreptul; nimic din afara lor nu poate ajunge în răspuns
 * @param t limba întrebării și a răspunsului
 */
export function answer(question: string, selected: FirmId[], allowed: FirmId[], t: T): Answer {
  const q = t.lang === "en" ? fromEnglish(plain(question)) : plain(question);
  const unknown = (text = "Informația nu figurează în documentele disponibile. Solicitarea poate fi preluată de un consultant.", vars?: Vars): Answer => ({ text: t(text, vars), sources: [], unknown: true });

  const report = (f: Firm): Source => ({ label: t("{firm}, raport {month}", { firm: f.name, month: MONTHS[LAST] }), href: `/cont/documente?doc=${f.id}-raport-${LAST + 1}` });
  const analysis = (f: Firm): Source => ({ label: t("{firm}, analiza indicatorilor", { firm: f.name }), href: `/cont/documente?doc=${f.id}-analiza` });
  const costs = (f: Firm): Source => ({ label: t("{firm}, structura cheltuielilor", { firm: f.name }), href: `/cont/documente?doc=${f.id}-costuri` });
  const meetingLink = (m: Meeting, at?: number) => `/cont/sedinte?id=${m.id}${at === undefined ? "" : `&t=${at}`}`;
  const meetingSource = (m: Meeting): Source => ({ label: `${t(m.title)}, ${t.day(m.date, false)}`, href: meetingLink(m) });
  const quoteFrom = (m: Meeting, line: Line): Answer["quote"] => ({ who: line.who, text: t(line.text), at: clock(line.at), href: meetingLink(m, line.at), meeting: `${t(m.title)}, ${t.day(m.date)}` });
  const names = (fs: Firm[]) => fs.map((f) => f.name).join(fs.length === 2 ? ` ${t("și")} ` : ", ");
  const heads = (...list: string[]) => list.map((x) => t(x));

  // Regula de acces vine înaintea oricărui alt pas.
  const mentioned = FIRMS.filter((f) => f.words.some((w) => q.includes(w)) && !(f.id === "drum" && has(q, "credit", "finantar") && allowed.includes("drum") && selected.includes("drum")));
  const visible = mentioned.filter((f) => allowed.includes(f.id));
  if (mentioned.length && !visible.length) return unknown("Acces restricționat. Contul nu are drepturi pentru această societate.");
  const firms = visible.length ? visible : FIRMS.filter((f) => selected.includes(f.id) && allowed.includes(f.id));
  if (!firms.length) return unknown("Selectează o societate.");
  const ids = firms.map((f) => f.id);
  const one = firms.length === 1;
  const meetings = MEETINGS.filter((m) => m.firms.some((id) => ids.includes(id)) && m.firms.every((id) => allowed.includes(id)));

  /* ---------- ce nu face ---------- */
  if (has(q, "investesc", "investitii", "actiuni la", "bursa", "crypto", "bitcoin")) {
    return unknown("Asistentul nu emite recomandări de investiții. Pentru o opinie, solicitarea poate fi preluată de un consultant.");
  }

  if (has(q, "vremea", "meteo", "ploua")) return unknown();

  /* ---------- ședințe ---------- */
  const minute = q.match(/minutul\s+(\d+)/);
  if (minute) {
    const m = meetings[0];
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    const at = Number(minute[1]) * 60;
    if (at > m.length) return unknown("Ultima ședință a durat {n} de minute.", { n: Math.round(m.length / 60) });
    const line = [...m.lines].reverse().find((l) => l.at < at + 60) ?? m.lines[0];
    return { text: t("Minutul {n}, intervenția {who}:", { n: minute[1], who: line.who }), quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  /* ---------- facturi, plăți, bani în cont ---------- */
  const moneyPage: Source = { label: t("Trezorerie, creanțe și obligații"), href: "/cont/facturi" };
  const nameOf = (id: FirmId) => FIRMS.find((f) => f.id === id)!.name;
  if (has(q, "creant", "debitor", "datoreaza", "neplatit", "restant", "intarzi", "de incasat", "facturi", "rau platnic", "rau-platnic")) {
    const list = invoicesOf(ids);
    const late = lateInvoices(ids);
    const total = sum(list.map((x) => x.amount));
    return {
      text: `${t("Creanțe totale de {amount}.", { amount: t.money(total) })} ${late.length ? t("Restante: {amount}. Restanța maximă: {client}.", { amount: t.money(sum(late.map((x) => x.amount))), client: [...late].sort((x, y) => daysLate(y.due) - daysLate(x.due))[0].client }) : t("Nu există creanțe restante.")}`,
      table: late.length ? { head: heads("Debitor", "Societate", "Sold", "Zile restanță"), rows: late.map((x) => [x.client, nameOf(x.firm), t.money(x.amount), String(daysLate(x.due))]) } : undefined,
      sources: [moneyPage],
    };
  }
  if (has(q, "trezorerie", "cash-flow", "cash flow", "cashflow", "deficit", "fara bani", "ajung banii", "luna viitoare", "de zile", "imi ajung", "pe minus")) {
    const gaps = firms.map((f) => ({ f, gap: cashGap(f.id), saved: !cashGap(f.id, true) })).filter((x) => x.gap);
    return {
      text: gaps.length
        ? gaps.map(({ f, gap, saved }) => `${t("{firm}: deficit de numerar estimat din {day}.", { firm: f.name, day: t.day(gap!.date, false) })} ${saved ? t("Încasarea creanțelor restante îl elimină integral.") : ""}`).join(" ")
        : `${t("Fără deficit de numerar în următoarele {n} de zile", { n: CASH_DAYS })}${one ? `, ${firms[0].name}` : ""}.`,
      table: { head: [...heads("Societate", "Sold curent"), t("Sold la {n} de zile", { n: CASH_DAYS })], rows: firms.map((f) => [f.name, t.money(f.cash), t.money(cashLine([f.id]).at(-1)!.balance)]) },
      sources: [moneyPage], estimate: true,
    };
  }
  if (has(q, "obligati", "de platit", "scaden", "ce platesc", "plati")) {
    const list = paymentsOf(ids).sort((x, y) => x.due.localeCompare(y.due));
    return {
      text: t("Obligații scadente în următoarele {n} de zile: {amount}.", { n: CASH_DAYS, amount: t.money(sum(list.map((x) => x.amount))) }),
      table: { head: heads("Obligație", "Societate", "Scadență", "Valoare"), rows: list.slice(0, 6).map((x) => [t(x.name), nameOf(x.firm), t.day(x.due, false), t.money(x.amount)]) },
      sources: [moneyPage],
    };
  }
  if (has(q, "structura", "opex", "personal", "combustibil", "cheltuiesc", "unde se duc", "salari", "motorin", "energie", "arend", "chiri", "pe ce ")) {
    const parts = costBreakdown(firms);
    const wanted = has(q, "salari", "personal") ? "Cheltuieli de personal" : has(q, "motorin", "energie", "combustibil") ? "Combustibil și energie" : has(q, "arend", "chiri") ? "Arendă și chirii" : parts[0].name;
    const p = parts.find((x) => x.name === wanted)!;
    return {
      text: t(p === parts[0] ? "Ponderea cea mai mare: {name}, {amount} în ultimele 12 luni, {n}% din cheltuielile operaționale." : "{name}, {amount} în ultimele 12 luni, {n}% din cheltuielile operaționale.", { name: p === parts[0] ? t(wanted).toLowerCase() : t(wanted), amount: t.money(p.amount), n: Math.round(p.share * 100) }),
      table: { head: heads("Categorie", "Valoare", "Pondere"), rows: parts.map((x) => [t(x.name), t.money(x.amount), `${Math.round(x.share * 100)}%`]) },
      sources: firms.map(costs),
    };
  }
  if (has(q, "angajat", "cati oameni")) {
    return { text: t("Număr de angajați, {where}: {n}.", { where: one ? firms[0].name : "la nivel de grup", n: sum(firms.map((f) => f.employees)) }), table: { head: heads("Societate", "Angajați"), rows: firms.map((f) => [f.name, String(f.employees)]) }, sources: firms.map(costs) };
  }

  if (has(q, "actiuni in curs", "de facut", "sarcin", "termen", "task")) {
    const tasks = meetings.flatMap((m) => m.tasks.map((x) => ({ ...x, m }))).filter((x) => ids.includes(x.firm));
    if (!tasks.length) return { text: t("Nicio acțiune în curs pentru societățile selectate."), sources: [] };
    return {
      text: t("Acțiuni în curs: {n}", { n: tasks.length }),
      list: tasks.sort((a, b) => a.due.localeCompare(b.due)).map((x) => t("{task}, termen {day}", { task: x.text, day: t.day(x.due, false) })),
      sources: [...new Set(tasks.map((x) => x.m))].map(meetingSource),
    };
  }
  /* ---------- un credit nou, cu suma din întrebare ---------- */
  const asked = q.match(/(\d+(?:[.,]\d+)?)\s*(milioane|milion|mil|de mii|mii)/);
  if (asked && has(q, "credit", "imprumut", "permit", "leasing", "rata", "indatorare", "finantar")) {
    const amount = Number(asked[1].replace(",", ".")) * (asked[2].startsWith("mil") ? 1000 : 1);
    const years = Math.min(15, Math.max(1, Number(q.match(/(\d+)\s*(?:de )?ani/)?.[1] ?? 5)));
    const words = { da: t("Sustenabil"), limita: t("Sub prag"), nu: t("Nesustenabil") };
    const list = firms.map((f) => ({ f, loan: newLoan(f, amount, years) }));
    const good = list.filter((x) => x.loan.verdict === "da").map((x) => x.f);
    return {
      text: `${t("Principal de {amount}, maturitate de {term}: anuitate lunară de {rate}.", { amount: t.loanMoney(amount), term: t(years === 1 ? "{n} an" : "{n} ani", { n: years }), rate: t.loanMoney(list[0].loan.rate) })} ${good.length ? t("Finanțare sustenabilă pentru {firms}.", { firms: names(good) }) : t("Finanțarea nu este sustenabilă la nivelul actual al EBITDA.")}`,
      table: { head: heads("Societate", "Evaluare", "DSCR post-finanțare"), rows: list.map(({ f, loan }) => [f.name, words[loan.verdict], t.decimal(loan.cover)]) },
      sources: [{ label: t("Simulator de finanțare"), href: "/cont/facturi#credit" }, ...firms.map(analysis)], estimate: true,
    };
  }
  if (has(q, "decis", "hotarat", "hotarar") && !has(q, "credit", "imprumut", "leasing", "finantar")) {
    const m = meetings[0];
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    return { text: t("{meeting}, hotărâri adoptate:", { meeting: t(m.title) }), list: heads(...m.decisions), sources: [meetingSource(m)] };
  }
  if (has(q, "credit", "imprumut", "leasing", "finantar") && !has(q, "credite")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "credit"));
    if (!m) return unknown("Nicio hotărâre privind finanțarea în ședințele accesibile.");
    const line = m.lines.find((l) => l.topic === "credit")!;
    return { text: t(m.decisions[0]), quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  if (has(q, "prognoz", "anul viitor", "buget")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "prognoza"));
    if (!m) return unknown("Nicio previziune bugetară pentru societățile selectate.");
    return { text: t("Ipoteze bugetare, conform ultimei ședințe:"), quote: quoteFrom(m, m.lines.find((l) => l.topic === "prognoza")!), sources: [meetingSource(m)], estimate: true };
  }
  if (has(q, "rezum", "sedint", "ce a spus", "ce a zis", "ce s-a spus")) {
    const who = Object.values(CONSULTANTS).find((c) => q.includes(plain(c.split(" ")[0])));
    const m = meetings.find((x) => !who || x.lines.some((l) => l.who === who));
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    if (who) return { text: t("Intervenția principală, {who}:", { who }), quote: quoteFrom(m, m.lines.filter((l) => l.who === who).sort((a, b) => Number(!!b.topic) - Number(!!a.topic))[0]), sources: [meetingSource(m)] };
    return { text: t(m.summary), list: heads(...m.decisions), sources: [meetingSource(m)] };
  }

  /* ---------- scenarii ---------- */
  if (has(q, "recolt", "ieftin", "scump", "impactul", "sensibilitate") || (has(q, "daca") && /\d+\s*(%|la suta)/.test(q))) {
    const f = firms.find((x) => x.harvestShare);
    if (!f) return unknown(allowed.includes("campul") ? "Scenariul se aplică societății Câmpul Nou." : "Scenariul nu se aplică societăților din acest cont.");
    const size = Math.min(90, Number(q.match(/(\d+)\s*(%|la suta|procente)/)?.[1] ?? 10));
    const up = has(q, "scump", "mai mult", "creste");
    const now = totals(f);
    const change = now.revenue * f.harvestShare! * (size / 100) * (up ? 1 : -1);
    const next = now.profit + change;
    return {
      text: `${t(up ? "La o creștere a prețului de {n}%, EBITDA {firm} ar crește de la {now} la {next}." : "La o scădere a prețului de {n}%, EBITDA {firm} ar scădea de la {now} la {next}.", { n: size, firm: f.name, now: t.money(now.profit), next: t.money(next) })} ${t(next / f.loanPayments < LIMITS.coverage ? "DSCR rezultat: {n}, sub prag." : "DSCR rezultat: {n}, peste prag.", { n: t.decimal(next / f.loanPayments) })}`,
      table: {
        head: heads("", "Actual", "Scenariu"),
        rows: [[t("Venituri"), t.money(now.revenue), t.money(now.revenue + change)], [t("Cheltuieli"), t.money(now.costs), t.money(now.costs)], ["EBITDA", t.money(now.profit), t.money(next)]],
      },
      sources: [report(f)], estimate: true,
    };
  }

  /* ---------- cifre ---------- */
  if (has(q, "dscr", "acoper", " rate")) {
    return {
      text: t("DSCR: EBITDA raportată la serviciul datoriei. Prag bancar uzual: {limit}.", { limit: t.decimal(LIMITS.coverage) }),
      table: { head: heads("Societate", "EBITDA, 12 luni", "Serviciul datoriei", "DSCR"), rows: firms.map((f) => [f.name, t.money(totals(f).profit), t.money(f.loanPayments), t.decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "sub prag", "ingrijor", "risc", "problem", "atent", "pericol")) {
    const bad = firms.filter((f) => warnings(f, t).length);
    if (!bad.length) return { text: t("{firms}: toți indicatorii se încadrează în parametri.", { firms: names(firms) }), sources: firms.map(analysis) };
    return { text: `${t("{firm}: indicatori sub prag.", { firm: names(bad) })} ${firms.length > bad.length ? t("Celelalte societăți se încadrează în parametri.") : ""}`.trim(), list: bad.flatMap((f) => warnings(f, t)), sources: bad.map(analysis) };
  }
  if (has(q, "datori", "indatorat", "banca", "banci", "expuner", "credite")) {
    const total = sum(firms.map((f) => f.loans));
    return {
      text: one ? t("{firm}: datorie financiară de {amount}.", { firm: firms[0].name, amount: t.money(total) }) : t("Expunere totală de {amount}. Ponderea cea mai mare: {firm}.", { amount: t.money(total), firm: [...firms].sort((a, b) => b.loans - a.loans)[0].name }),
      table: { head: heads("Societate", "Sold credite", "Serviciul datoriei"), rows: firms.map((f) => [f.name, t.money(f.loans), t.money(f.loanPayments)]), total: one ? undefined : [t("Total"), t.money(total), t.money(sum(firms.map((f) => f.loanPayments)))] },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "lichid", "disponibil", "numerar", "cash", "bani in cont", "bani am")) {
    const weak = firms.filter((f) => liquidity(f) < LIMITS.liquidity);
    return {
      text: `${t("Disponibilități de {amount}.", { amount: t.money(sum(firms.map((f) => f.cash))) })} ${weak.length ? t("{firms}: lichiditate curentă sub {limit}.", { firms: names(weak), limit: t.decimal(LIMITS.liquidity) }) : t("Lichiditate curentă în parametri.")}`,
      table: { head: heads("Societate", "Disponibilități", "Lichiditate curentă"), rows: firms.map((f) => [f.name, t.money(f.cash), t.decimal(liquidity(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "an trecut", "anul trecut", "an la an", "evolu")) {
    return {
      text: t("Evoluție an la an, ultimele 12 luni:"),
      table: { head: heads("Societate", "Venituri", "EBITDA curentă", "EBITDA anterioară"), rows: firms.map((f) => [f.name, t.percent(totals(f).revenue / f.lastYear.revenue - 1), t.money(totals(f).profit), t.money(f.lastYear.profit)]) },
      sources: firms.map(report),
    };
  }
  const month = MONTHS.findIndex((m) => (m === "mai" ? /\b(in|din|luna|pe) mai\b/.test(q) : q.includes(m)));
  if (has(q, "ebitda", "profit", "am castigat", "castigul", "castigam", "venit", "vanzari", "cifra de afaceri", "cheltui", "cost") || month >= 0) {
    const pick = (f: Firm) => (month >= 0 ? { revenue: f.revenue[month], costs: f.costs[month], profit: f.revenue[month] - f.costs[month] } : totals(f));
    const total = firms.map(pick).reduce((a, b) => ({ revenue: a.revenue + b.revenue, costs: a.costs + b.costs, profit: a.profit + b.profit }));
    const when = month >= 0 ? t("în {month}", { month: MONTHS[month] }) : t("în ultimele 12 luni");
    const what = has(q, "venit", "vanzari", "cifra de afaceri") ? t("Venituri operaționale de {amount}", { amount: t.money(total.revenue) }) : has(q, "cheltui", "cost") ? t("Cheltuieli operaționale de {amount}", { amount: t.money(total.costs) }) : t(total.profit < 0 ? "EBITDA negativă de {amount}" : "EBITDA de {amount}", { amount: t.money(Math.abs(total.profit)) });
    return {
      text: `${what} ${when}, ${one ? firms[0].name : t("agregat")}.`,
      table: {
        head: heads("Societate", "Venituri", "Cheltuieli", "EBITDA"),
        rows: firms.map((f) => { const p = pick(f); return [f.name, t.money(p.revenue), t.money(p.costs), t.money(p.profit)]; }),
        total: one ? undefined : [t("Total"), t.money(total.revenue), t.money(total.costs), t.money(total.profit)],
      },
      sources: firms.map(report),
    };
  }
  if (has(q, "cum sta", "compar", "firme", "situati", "sintez", "grup") || visible.length) {
    const best = [...firms].sort((a, b) => coverage(b) - coverage(a));
    const weak = firms.filter((f) => warnings(f, t).length);
    return {
      text: one
        ? `${t("{firm}: EBITDA de {amount} în ultimele 12 luni.", { firm: firms[0].name, amount: t.money(totals(firms[0]).profit) })} ${weak.length ? warnings(firms[0], t)[0] : t("Toți indicatorii se încadrează în parametri.")}`
        : `${t("Cea mai solidă poziție: {firm}.", { firm: best[0].name })} ${weak.length ? t("{firm}: indicatori sub prag.", { firm: names(weak) }) : t("Toate societățile se încadrează în parametri.")}`,
      table: { head: heads("Societate", "Venituri", "EBITDA", "Lichiditate curentă", "DSCR"), rows: firms.map((f) => [f.name, t.money(totals(f).revenue), t.money(totals(f).profit), t.decimal(liquidity(f)), t.decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  return unknown();
}
