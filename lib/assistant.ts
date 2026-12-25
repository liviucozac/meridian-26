// Asistentul din demo. Nu e un model AI: recunoaște subiectul întrebării și calculează
// răspunsul din datele firmelor la care are acces utilizatorul.
// Într-un proiect real, aici ar fi apelul către AI, cu aceleași reguli de acces.
import { CONSULTANTS, FIRMS, LAST, MEETINGS, MONTHS, type Firm, type FirmId, type Line, type Meeting } from "./data";
import { CASH_DAYS, LIMITS, cashGap, cashLine, clock, costBreakdown, coverage, day, daysLate, decimal, invoicesOf, lateInvoices, liquidity, loanMoney, money, newLoan, paymentsOf, percent, sum, totals, warnings } from "./finance";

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

const report = (f: Firm): Source => ({ label: `${f.name}, raport ${MONTHS[LAST]}`, href: `/cont/documente?doc=${f.id}-raport-${LAST + 1}` });
const analysis = (f: Firm): Source => ({ label: `${f.name}, analiza indicatorilor`, href: `/cont/documente?doc=${f.id}-analiza` });
const meetingLink = (m: Meeting, at?: number) => `/cont/sedinte?id=${m.id}${at === undefined ? "" : `&t=${at}`}`;
const meetingSource = (m: Meeting): Source => ({ label: `${m.title}, ${day(m.date, false)}`, href: meetingLink(m) });

function quoteFrom(m: Meeting, line: Line): Answer["quote"] {
  return { who: line.who, text: line.text, at: clock(line.at), href: meetingLink(m, line.at), meeting: `${m.title}, ${day(m.date)}` };
}

const names = (fs: Firm[]) => fs.map((f) => f.name).join(fs.length === 2 ? " și " : ", ");

/**
 * @param selected firmele bifate acum în portal
 * @param allowed firmele la care utilizatorul are dreptul; nimic din afara lor nu poate ajunge în răspuns
 */
export function answer(question: string, selected: FirmId[], allowed: FirmId[]): Answer {
  const q = plain(question);
  const unknown = (text = "Informația nu figurează în documentele disponibile. Solicitarea poate fi preluată de un consultant."): Answer => ({ text, sources: [], unknown: true });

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
    return { text: "Asistentul nu emite recomandări de investiții. Pentru o opinie, solicitarea poate fi preluată de un consultant.", sources: [], unknown: true };
  }

  if (has(q, "vremea", "meteo", "ploua")) return unknown();

  /* ---------- ședințe ---------- */
  const minute = q.match(/minutul\s+(\d+)/);
  if (minute) {
    const m = meetings[0];
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    const at = Number(minute[1]) * 60;
    if (at > m.length) return unknown(`Ultima ședință a durat ${Math.round(m.length / 60)} de minute.`);
    const line = [...m.lines].reverse().find((l) => l.at < at + 60) ?? m.lines[0];
    return { text: `Minutul ${minute[1]}, intervenția ${line.who}:`, quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  /* ---------- facturi, plăți, bani în cont ---------- */
  const moneyPage: Source = { label: "Trezorerie, creanțe și obligații", href: "/cont/facturi" };
  const nameOf = (id: FirmId) => FIRMS.find((f) => f.id === id)!.name;
  if (has(q, "creant", "debitor", "datoreaza", "neplatit", "restant", "intarzi", "de incasat", "facturi", "rau platnic", "rau-platnic")) {
    const list = invoicesOf(ids);
    const late = lateInvoices(ids);
    const total = sum(list.map((x) => x.amount));
    return {
      text: `Creanțe totale de ${money(total)}. ${late.length ? `Restante: ${money(sum(late.map((x) => x.amount)))}. Restanța maximă: ${[...late].sort((x, y) => daysLate(y.due) - daysLate(x.due))[0].client}.` : "Nu există creanțe restante."}`,
      table: late.length ? { head: ["Debitor", "Societate", "Sold", "Zile restanță"], rows: late.map((x) => [x.client, nameOf(x.firm), money(x.amount), String(daysLate(x.due))]) } : undefined,
      sources: [moneyPage],
    };
  }
  if (has(q, "trezorerie", "cash-flow", "cash flow", "cashflow", "deficit", "fara bani", "ajung banii", "luna viitoare", "de zile", "imi ajung", "pe minus")) {
    const gaps = firms.map((f) => ({ f, gap: cashGap(f.id), saved: !cashGap(f.id, true) })).filter((x) => x.gap);
    return {
      text: gaps.length
        ? gaps.map(({ f, gap, saved }) => `${f.name}: deficit de numerar estimat din ${day(gap!.date, false)}. ${saved ? "Încasarea creanțelor restante îl elimină integral." : ""}`).join(" ")
        : `Fără deficit de numerar în următoarele ${CASH_DAYS} de zile${one ? `, ${firms[0].name}` : ""}.`,
      table: { head: ["Societate", "Sold curent", `Sold la ${CASH_DAYS} de zile`], rows: firms.map((f) => [f.name, money(f.cash), money(cashLine([f.id]).at(-1)!.balance)]) },
      sources: [moneyPage], estimate: true,
    };
  }
  if (has(q, "obligati", "de platit", "scaden", "ce platesc", "plati")) {
    const list = paymentsOf(ids).sort((x, y) => x.due.localeCompare(y.due));
    return {
      text: `Obligații scadente în următoarele ${CASH_DAYS} de zile: ${money(sum(list.map((x) => x.amount)))}.`,
      table: { head: ["Obligație", "Societate", "Scadență", "Valoare"], rows: list.slice(0, 6).map((x) => [x.name, nameOf(x.firm), day(x.due, false), money(x.amount)]) },
      sources: [moneyPage],
    };
  }
  if (has(q, "structura", "opex", "personal", "combustibil", "cheltuiesc", "unde se duc", "salari", "motorin", "energie", "arend", "chiri", "pe ce ")) {
    const parts = costBreakdown(firms);
    const wanted = has(q, "salari", "personal") ? "Cheltuieli de personal" : has(q, "motorin", "energie", "combustibil") ? "Combustibil și energie" : has(q, "arend", "chiri") ? "Arendă și chirii" : parts[0].name;
    const p = parts.find((x) => x.name === wanted)!;
    return {
      text: `${p === parts[0] ? "Ponderea cea mai mare: " : ""}${p === parts[0] ? wanted.toLowerCase() : wanted}, ${money(p.amount)} în ultimele 12 luni, ${Math.round(p.share * 100)}% din cheltuielile operaționale.`,
      table: { head: ["Categorie", "Valoare", "Pondere"], rows: parts.map((x) => [x.name, money(x.amount), `${Math.round(x.share * 100)}%`]) },
      sources: firms.map((f) => ({ label: `${f.name}, structura cheltuielilor`, href: `/cont/documente?doc=${f.id}-costuri` })),
    };
  }
  if (has(q, "angajat", "cati oameni")) {
    return { text: `Număr de angajați${one ? `, ${firms[0].name}` : ", la nivel de grup"}: ${sum(firms.map((f) => f.employees))}.`, table: { head: ["Societate", "Angajați"], rows: firms.map((f) => [f.name, String(f.employees)]) }, sources: firms.map((f) => ({ label: `${f.name}, structura cheltuielilor`, href: `/cont/documente?doc=${f.id}-costuri` })) };
  }

  if (has(q, "actiuni in curs", "de facut", "sarcin", "termen", "task")) {
    const tasks = meetings.flatMap((m) => m.tasks.map((x) => ({ ...x, m }))).filter((x) => ids.includes(x.firm));
    if (!tasks.length) return { text: "Nicio acțiune în curs pentru societățile selectate.", sources: [] };
    return {
      text: `Acțiuni în curs: ${tasks.length}`,
      list: tasks.sort((a, b) => a.due.localeCompare(b.due)).map((x) => `${x.text}, termen ${day(x.due, false)}`),
      sources: [...new Set(tasks.map((x) => x.m))].map(meetingSource),
    };
  }
  /* ---------- un credit nou, cu suma din întrebare ---------- */
  const asked = q.match(/(\d+(?:[.,]\d+)?)\s*(milioane|milion|mil|de mii|mii)/);
  if (asked && has(q, "credit", "imprumut", "permit", "leasing", "rata", "indatorare", "finantar")) {
    const amount = Number(asked[1].replace(",", ".")) * (asked[2].startsWith("mil") ? 1000 : 1);
    const years = Math.min(15, Math.max(1, Number(q.match(/(\d+)\s*(?:de )?ani/)?.[1] ?? 5)));
    const words = { da: "Sustenabil", limita: "Sub prag", nu: "Nesustenabil" };
    const list = firms.map((f) => ({ f, loan: newLoan(f, amount, years) }));
    const good = list.filter((x) => x.loan.verdict === "da").map((x) => x.f);
    return {
      text: `Principal de ${loanMoney(amount)}, maturitate de ${years} ${years === 1 ? "an" : "ani"}: anuitate lunară de ${loanMoney(list[0].loan.rate)}. ${good.length ? `Finanțare sustenabilă pentru ${names(good)}.` : "Finanțarea nu este sustenabilă la nivelul actual al EBITDA."}`,
      table: { head: ["Societate", "Evaluare", "DSCR post-finanțare"], rows: list.map(({ f, loan }) => [f.name, words[loan.verdict], decimal(loan.cover)]) },
      sources: [{ label: "Simulator de finanțare", href: "/cont/facturi#credit" }, ...firms.map(analysis)], estimate: true,
    };
  }
  if (has(q, "decis", "hotarat", "hotarar") && !has(q, "credit", "imprumut", "leasing", "finantar")) {
    const m = meetings[0];
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    return { text: `${m.title}, hotărâri adoptate:`, list: m.decisions, sources: [meetingSource(m)] };
  }
  if (has(q, "credit", "imprumut", "leasing", "finantar") && !has(q, "credite")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "credit"));
    if (!m) return unknown("Nicio hotărâre privind finanțarea în ședințele accesibile.");
    const line = m.lines.find((l) => l.topic === "credit")!;
    return { text: m.decisions[0], quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  if (has(q, "prognoz", "anul viitor", "buget")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "prognoza"));
    if (!m) return unknown("Nicio previziune bugetară pentru societățile selectate.");
    return { text: "Ipoteze bugetare, conform ultimei ședințe:", quote: quoteFrom(m, m.lines.find((l) => l.topic === "prognoza")!), sources: [meetingSource(m)], estimate: true };
  }
  if (has(q, "rezum", "sedint", "ce a spus", "ce a zis", "ce s-a spus")) {
    const who = Object.values(CONSULTANTS).find((c) => q.includes(plain(c.split(" ")[0])));
    const m = meetings.find((x) => !who || x.lines.some((l) => l.who === who));
    if (!m) return unknown("Nicio ședință înregistrată pentru societățile selectate.");
    if (who) return { text: `Intervenția principală, ${who}:`, quote: quoteFrom(m, m.lines.filter((l) => l.who === who).sort((a, b) => Number(!!b.topic) - Number(!!a.topic))[0]), sources: [meetingSource(m)] };
    return { text: m.summary, list: m.decisions, sources: [meetingSource(m)] };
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
      text: `La o ${up ? "creștere" : "scădere"} a prețului de ${size}%, EBITDA ${f.name} ar ${up ? "crește" : "scădea"} de la ${money(now.profit)} la ${money(next)}. DSCR rezultat: ${decimal(next / f.loanPayments)}, ${next / f.loanPayments < LIMITS.coverage ? "sub prag" : "peste prag"}.`,
      table: {
        head: ["", "Actual", "Scenariu"],
        rows: [["Venituri", money(now.revenue), money(now.revenue + change)], ["Cheltuieli", money(now.costs), money(now.costs)], ["EBITDA", money(now.profit), money(next)]],
      },
      sources: [report(f)], estimate: true,
    };
  }

  /* ---------- cifre ---------- */
  if (has(q, "dscr", "acoper", " rate")) {
    return {
      text: "DSCR: EBITDA raportată la serviciul datoriei. Prag bancar uzual: 1,20.",
      table: { head: ["Societate", "EBITDA, 12 luni", "Serviciul datoriei", "DSCR"], rows: firms.map((f) => [f.name, money(totals(f).profit), money(f.loanPayments), decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "sub prag", "ingrijor", "risc", "problem", "atent", "pericol")) {
    const bad = firms.filter((f) => warnings(f).length);
    if (!bad.length) return { text: `${names(firms)}: toți indicatorii se încadrează în parametri.`, sources: firms.map(analysis) };
    return { text: `${names(bad)}: indicatori sub prag. ${firms.length > bad.length ? "Celelalte societăți se încadrează în parametri." : ""}`.trim(), list: bad.flatMap(warnings), sources: bad.map(analysis) };
  }
  if (has(q, "datori", "indatorat", "banca", "banci", "expuner", "credite")) {
    const total = sum(firms.map((f) => f.loans));
    return {
      text: one ? `${firms[0].name}: datorie financiară de ${money(total)}.` : `Expunere totală de ${money(total)}. Ponderea cea mai mare: ${[...firms].sort((a, b) => b.loans - a.loans)[0].name}.`,
      table: { head: ["Societate", "Sold credite", "Serviciul datoriei"], rows: firms.map((f) => [f.name, money(f.loans), money(f.loanPayments)]), total: one ? undefined : ["Total", money(total), money(sum(firms.map((f) => f.loanPayments)))] },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "lichid", "disponibil", "numerar", "cash", "bani in cont", "bani am")) {
    const weak = firms.filter((f) => liquidity(f) < LIMITS.liquidity);
    return {
      text: `Disponibilități de ${money(sum(firms.map((f) => f.cash)))}. ${weak.length ? `${names(weak)}: lichiditate curentă sub 1,00.` : "Lichiditate curentă în parametri."}`,
      table: { head: ["Societate", "Disponibilități", "Lichiditate curentă"], rows: firms.map((f) => [f.name, money(f.cash), decimal(liquidity(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "an trecut", "anul trecut", "an la an", "evolu")) {
    return {
      text: `Evoluție an la an, ultimele 12 luni:`,
      table: { head: ["Societate", "Venituri", "EBITDA curentă", "EBITDA anterioară"], rows: firms.map((f) => [f.name, percent(totals(f).revenue / f.lastYear.revenue - 1), money(totals(f).profit), money(f.lastYear.profit)]) },
      sources: firms.map(report),
    };
  }
  const month = MONTHS.findIndex((m) => (m === "mai" ? /\b(in|din|luna|pe) mai\b/.test(q) : q.includes(m)));
  if (has(q, "ebitda", "profit", "am castigat", "castigul", "castigam", "venit", "vanzari", "cifra de afaceri", "cheltui", "cost") || month >= 0) {
    const pick = (f: Firm) => (month >= 0 ? { revenue: f.revenue[month], costs: f.costs[month], profit: f.revenue[month] - f.costs[month] } : totals(f));
    const total = firms.map(pick).reduce((a, b) => ({ revenue: a.revenue + b.revenue, costs: a.costs + b.costs, profit: a.profit + b.profit }));
    const when = month >= 0 ? `în ${MONTHS[month]}` : "în ultimele 12 luni";
    const what = has(q, "venit", "vanzari", "cifra de afaceri") ? `Venituri operaționale de ${money(total.revenue)}` : has(q, "cheltui", "cost") ? `Cheltuieli operaționale de ${money(total.costs)}` : `EBITDA ${total.profit < 0 ? "negativă " : ""}de ${money(Math.abs(total.profit))}`;
    return {
      text: `${what} ${when}${one ? `, ${firms[0].name}` : ", agregat"}.`,
      table: {
        head: ["Societate", "Venituri", "Cheltuieli", "EBITDA"],
        rows: firms.map((f) => { const p = pick(f); return [f.name, money(p.revenue), money(p.costs), money(p.profit)]; }),
        total: one ? undefined : ["Total", money(total.revenue), money(total.costs), money(total.profit)],
      },
      sources: firms.map(report),
    };
  }
  if (has(q, "cum sta", "compar", "firme", "situati", "sintez", "grup") || visible.length) {
    const best = [...firms].sort((a, b) => coverage(b) - coverage(a));
    const weak = firms.filter((f) => warnings(f).length);
    return {
      text: one
        ? `${firms[0].name}: EBITDA de ${money(totals(firms[0]).profit)} în ultimele 12 luni. ${weak.length ? warnings(firms[0])[0] : "Toți indicatorii se încadrează în parametri."}`
        : `Cea mai solidă poziție: ${best[0].name}. ${weak.length ? `${names(weak)}: indicatori sub prag.` : "Toate societățile se încadrează în parametri."}`,
      table: { head: ["Societate", "Venituri", "EBITDA", "Lichiditate curentă", "DSCR"], rows: firms.map((f) => [f.name, money(totals(f).revenue), money(totals(f).profit), decimal(liquidity(f)), decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  return unknown();
}
