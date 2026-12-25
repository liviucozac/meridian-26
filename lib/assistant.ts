// Asistentul din demo. Nu e un model AI: recunoaște subiectul întrebării și calculează
// răspunsul din datele firmelor la care are acces utilizatorul.
// Într-un proiect real, aici ar fi apelul către AI, cu aceleași reguli de acces.
import { CONSULTANTS, FIRMS, MEETINGS, MONTHS, type Firm, type FirmId, type Line, type Meeting } from "./data";
import { LIMITS, cashGap, cashLine, clock, costBreakdown, coverage, day, daysLate, decimal, invoicesOf, lateInvoices, liquidity, money, paymentsOf, percent, sum, totals, warnings } from "./finance";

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
  "Cum stau firmele mele?",
  "Ce am decis despre creditul pentru camioane?",
  "Ce se întâmplă dacă vând recolta cu 10% mai ieftin?",
  "Ce ar trebui să mă îngrijoreze?",
  "Cine îmi datorează bani?",
  "Rămân fără bani luna viitoare?",
  "Pe ce cheltuiesc cel mai mult?",
  "Ce s-a spus la minutul 5?",
  "Câte datorii am în total?",
  "Ce am de făcut până la următoarea ședință?",
  "Ce înseamnă DSCR?",
];

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

const report = (f: Firm): Source => ({ label: `${f.name}, raport noiembrie`, href: `/cont/documente?doc=${f.id}-raport-11` });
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
  const unknown = (text = "Nu am această informație în documentele tale. Te poate ajuta un consultant."): Answer => ({ text, sources: [], unknown: true });

  // Regula de acces vine înaintea oricărui alt pas.
  const mentioned = FIRMS.filter((f) => f.words.some((w) => q.includes(w)) && !(f.id === "drum" && has(q, "credit") && allowed.includes("drum") && selected.includes("drum")));
  const visible = mentioned.filter((f) => allowed.includes(f.id));
  if (mentioned.length && !visible.length) return unknown("Nu am nicio informație despre această firmă în contul tău.");
  const firms = visible.length ? visible : FIRMS.filter((f) => selected.includes(f.id) && allowed.includes(f.id));
  if (!firms.length) return unknown("Alege cel puțin o firmă din selectorul de sus.");
  const ids = firms.map((f) => f.id);
  const one = firms.length === 1;
  const meetings = MEETINGS.filter((m) => m.firms.some((id) => ids.includes(id)) && m.firms.every((id) => allowed.includes(id)));

  /* ---------- ce nu face ---------- */
  if (has(q, "investesc", "investitii", "actiuni la", "bursa", "crypto", "bitcoin")) {
    return { text: "Nu dau recomandări de investiții. Îți pot arăta cum stau firmele tale, iar pentru o decizie vorbește cu un consultant.", sources: [], unknown: true };
  }

  if (has(q, "vremea", "meteo", "ploua")) return unknown();

  /* ---------- ședințe ---------- */
  const minute = q.match(/minutul\s+(\d+)/);
  if (minute) {
    const m = meetings[0];
    if (!m) return unknown("Nu ai nicio ședință în cont pentru firmele alese.");
    const at = Number(minute[1]) * 60;
    if (at > m.length) return unknown(`Ultima ședință a durat ${Math.round(m.length / 60)} de minute.`);
    const line = [...m.lines].reverse().find((l) => l.at < at + 60) ?? m.lines[0];
    return { text: `În jurul minutului ${minute[1]} vorbea ${line.who}:`, quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  /* ---------- facturi, plăți, bani în cont ---------- */
  const moneyPage: Source = { label: "Facturi și plăți", href: "/cont/facturi" };
  const nameOf = (id: FirmId) => FIRMS.find((f) => f.id === id)!.name;
  if (has(q, "datoreaza", "neplatit", "restant", "intarzi", "de incasat", "facturi", "rau platnic", "rau-platnic")) {
    const list = invoicesOf(ids);
    const late = lateInvoices(ids);
    const total = sum(list.map((x) => x.amount));
    return {
      text: `Ai de încasat ${money(total)}. ${late.length ? `Din ei, ${money(sum(late.map((x) => x.amount)))} sunt întârziați. Cel mai mult întârzie ${[...late].sort((x, y) => daysLate(y.due) - daysLate(x.due))[0].client}.` : "Nimeni nu e în întârziere."}`,
      table: late.length ? { head: ["Întârziat", "Firma ta", "Suma", "Zile"], rows: late.map((x) => [x.client, nameOf(x.firm), money(x.amount), String(daysLate(x.due))]) } : undefined,
      sources: [moneyPage],
    };
  }
  if (has(q, "fara bani", "ajung banii", "luna viitoare", "de zile", "imi ajung", "pe minus")) {
    const gaps = firms.map((f) => ({ f, gap: cashGap(f.id), saved: !cashGap(f.id, true) })).filter((x) => x.gap);
    return {
      text: gaps.length
        ? gaps.map(({ f, gap, saved }) => `${f.name} ajunge pe minus pe ${day(gap!.date, false)}, dacă nu se schimbă nimic. ${saved ? `Dacă plătesc clienții întârziați, are bani tot timpul.` : ""}`).join(" ")
        : `Nu. ${one ? firms[0].name : "Fiecare firmă aleasă"} are bani în cont până la sfârșitul lunii ianuarie.`,
      table: { head: ["Firma", "Azi", "La 30 ianuarie"], rows: firms.map((f) => [f.name, money(f.cash), money(cashLine([f.id]).at(-1)!.balance)]) },
      sources: [moneyPage], estimate: true,
    };
  }
  if (has(q, "de platit", "scaden", "ce platesc", "plati")) {
    const list = paymentsOf(ids).sort((x, y) => x.due.localeCompare(y.due));
    return {
      text: `Până la sfârșitul lunii ianuarie ai de plătit ${money(sum(list.map((x) => x.amount)))}. Urmează:`,
      table: { head: ["Plata", "Firma", "Data", "Suma"], rows: list.slice(0, 6).map((x) => [x.name, nameOf(x.firm), day(x.due, false), money(x.amount)]) },
      sources: [moneyPage],
    };
  }
  if (has(q, "cheltuiesc", "unde se duc", "salari", "motorin", "energie", "arend", "chiri", "pe ce ")) {
    const parts = costBreakdown(firms);
    const wanted = has(q, "salari") ? "Salarii" : has(q, "motorin", "energie") ? "Motorină și energie" : has(q, "arend", "chiri") ? "Arendă și chirii" : parts[0].name;
    const p = parts.find((x) => x.name === wanted)!;
    return {
      text: `${p === parts[0] && wanted === parts[0].name ? "Cel mai mult se duce pe" : "Pe"} ${wanted.toLowerCase()}: ${money(p.amount)} din ianuarie până în noiembrie, adică ${Math.round(p.share * 100)}% din cheltuieli.`,
      table: { head: ["Pe ce", "Suma", "Din total"], rows: parts.map((x) => [x.name, money(x.amount), `${Math.round(x.share * 100)}%`]) },
      sources: firms.map((f) => ({ label: `${f.name}, unde s-au dus banii`, href: `/cont/documente?doc=${f.id}-costuri` })),
    };
  }
  if (has(q, "angajat", "cati oameni")) {
    return { text: `Ai ${sum(firms.map((f) => f.employees))} de angajați${one ? ` la ${firms[0].name}` : " în total"}.`, table: { head: ["Firma", "Angajați"], rows: firms.map((f) => [f.name, String(f.employees)]) }, sources: firms.map((f) => ({ label: `${f.name}, unde s-au dus banii`, href: `/cont/documente?doc=${f.id}-costuri` })) };
  }

  if (has(q, "de facut", "sarcin", "termen", "task")) {
    const tasks = meetings.flatMap((m) => m.tasks.map((x) => ({ ...x, m }))).filter((x) => ids.includes(x.firm));
    if (!tasks.length) return { text: "Nu ai nimic de făcut pentru firmele alese.", sources: [] };
    return {
      text: tasks.length === 1 ? "Ai un singur lucru de făcut:" : `Ai ${tasks.length} lucruri de făcut:`,
      list: tasks.sort((a, b) => a.due.localeCompare(b.due)).map((x) => `${x.text}, până pe ${day(x.due, false)}`),
      sources: [...new Set(tasks.map((x) => x.m))].map(meetingSource),
    };
  }
  if (has(q, "decis", "hotarat") && !has(q, "credit", "imprumut", "leasing")) {
    const m = meetings[0];
    if (!m) return unknown("Nu ai nicio ședință în cont pentru firmele alese.");
    return { text: `La ultima ședință, ${m.title.charAt(0).toLowerCase()}${m.title.slice(1)}, ați hotărât:`, list: m.decisions, sources: [meetingSource(m)] };
  }
  if (has(q, "credit", "imprumut", "leasing") && !has(q, "credite")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "credit"));
    if (!m) return unknown("Nu s-a discutat niciun credit în ședințele pe care le poți vedea.");
    const line = m.lines.find((l) => l.topic === "credit")!;
    return { text: `Pe scurt: ${m.decisions[0].charAt(0).toLowerCase()}${m.decisions[0].slice(1)}`, quote: quoteFrom(m, line), sources: [meetingSource(m)] };
  }
  if (has(q, "prognoz", "anul viitor", "2027")) {
    const m = meetings.find((x) => x.lines.some((l) => l.topic === "prognoza"));
    if (!m) return unknown("Nu am o prognoză pentru firmele alese.");
    return { text: "Asta s-a stabilit la ultima discuție despre anul viitor:", quote: quoteFrom(m, m.lines.find((l) => l.topic === "prognoza")!), sources: [meetingSource(m)], estimate: true };
  }
  if (has(q, "rezum", "sedint", "ce a spus", "ce a zis", "ce s-a spus")) {
    const who = Object.values(CONSULTANTS).find((c) => q.includes(plain(c.split(" ")[0])));
    const m = meetings.find((x) => !who || x.lines.some((l) => l.who === who));
    if (!m) return unknown("Nu ai nicio ședință în cont pentru firmele alese.");
    if (who) return { text: `Cel mai important lucru spus de ${who} la ultima ședință:`, quote: quoteFrom(m, m.lines.filter((l) => l.who === who).sort((a, b) => Number(!!b.topic) - Number(!!a.topic))[0]), sources: [meetingSource(m)] };
    return { text: m.summary, list: m.decisions, sources: [meetingSource(m)] };
  }

  /* ---------- scenarii ---------- */
  if (has(q, "recolta", "ieftin", "scump") || (has(q, "daca") && /\d+\s*(%|la suta)/.test(q))) {
    const f = firms.find((x) => x.harvestShare);
    if (!f) return unknown(allowed.includes("campul") ? "Pot calcula scenariul pentru Câmpul Nou. Bifează firma în selectorul de sus." : "Firmele din contul tău nu vând recoltă, așa că nu am ce calcula.");
    const size = Math.min(90, Number(q.match(/(\d+)\s*(%|la suta|procente)/)?.[1] ?? 10));
    const up = has(q, "scump", "mai mult", "creste");
    const now = totals(f);
    const change = now.revenue * f.harvestShare! * (size / 100) * (up ? 1 : -1);
    const next = now.profit + change;
    return {
      text: `Cu un preț ${up ? "mai mare" : "mai mic"} cu ${size}%, profitul de la ${f.name} ar fi ${next < 0 ? "o pierdere de " : ""}${money(Math.abs(next))} în loc de ${money(now.profit)}. ${next / f.loanPayments < LIMITS.coverage ? "Ratele la bancă ar fi greu de acoperit." : `Ratele la bancă ar rămâne acoperite de ${decimal(next / f.loanPayments)} ori.`}`,
      table: {
        head: ["", "Acum", "Scenariu"],
        rows: [["Venituri", money(now.revenue), money(now.revenue + change)], ["Cheltuieli", money(now.costs), money(now.costs)], ["Profit operațional", money(now.profit), money(next)]],
      },
      sources: [report(f)], estimate: true,
    };
  }

  /* ---------- cifre ---------- */
  if (has(q, "dscr", "acoper", " rate")) {
    return {
      text: "DSCR arată de câte ori îți acoperă profitul ratele la bancă. La 1 dai băncii tot ce câștigi; băncile vor de obicei peste 1,2.",
      table: { head: ["Firma", "Profit 2026", "Rate plătite", "DSCR"], rows: firms.map((f) => [f.name, money(totals(f).profit), money(f.loanPayments), decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "ingrijor", "risc", "problem", "atent", "pericol")) {
    const bad = firms.filter((f) => warnings(f).length);
    if (!bad.length) return { text: `Niciun indicator sub prag la ${names(firms)}. Lichiditatea și acoperirea ratelor sunt în regulă.`, sources: firms.map(analysis) };
    return { text: `${names(bad)} are nevoie de atenție. ${firms.length > bad.length ? "Restul firmelor sunt în regulă." : ""}`.trim(), list: bad.flatMap(warnings), sources: bad.map(analysis) };
  }
  if (has(q, "datori", "indatorat", "banca", "credite")) {
    const total = sum(firms.map((f) => f.loans));
    return {
      text: one ? `${firms[0].name} are credite de ${money(total)}.` : `Ai credite de ${money(total)} în total. Cel mai mult la ${[...firms].sort((a, b) => b.loans - a.loans)[0].name}.`,
      table: { head: ["Firma", "Credite", "Plătit în 2026"], rows: firms.map((f) => [f.name, money(f.loans), money(f.loanPayments)]), total: one ? undefined : ["Total", money(total), money(sum(firms.map((f) => f.loanPayments)))] },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "lichid", "numerar", "cash", "bani in cont", "bani am")) {
    const weak = firms.filter((f) => liquidity(f) < LIMITS.liquidity);
    return {
      text: `Ai ${money(sum(firms.map((f) => f.cash)))} în conturi. ${weak.length ? `La ${names(weak)} datoriile pe termen scurt sunt mai mari decât ce poți transforma repede în bani.` : "Poți acoperi toate datoriile pe termen scurt."}`,
      table: { head: ["Firma", "Bani în cont", "Lichiditate"], rows: firms.map((f) => [f.name, money(f.cash), decimal(liquidity(f))]) },
      sources: firms.map(analysis),
    };
  }
  if (has(q, "an trecut", "anul trecut", "2025", "evolu")) {
    return {
      text: `Ianuarie - noiembrie, față de aceeași perioadă din 2025:`,
      table: { head: ["Firma", "Venituri", "Profit 2026", "Profit 2025"], rows: firms.map((f) => [f.name, percent(totals(f).revenue / f.lastYear.revenue - 1), money(totals(f).profit), money(f.lastYear.profit)]) },
      sources: firms.map(report),
    };
  }
  const month = MONTHS.findIndex((m) => q.includes(m) || q.includes(m.slice(0, 4) + " "));
  if (has(q, "profit", "am castigat", "castigul", "castigam", "venit", "vanzari", "cifra de afaceri", "cheltui", "cost") || month >= 0) {
    const pick = (f: Firm) => (month >= 0 ? { revenue: f.revenue[month], costs: f.costs[month], profit: f.revenue[month] - f.costs[month] } : totals(f));
    const total = firms.map(pick).reduce((a, b) => ({ revenue: a.revenue + b.revenue, costs: a.costs + b.costs, profit: a.profit + b.profit }));
    const when = month >= 0 ? `în ${MONTHS[month]}` : "din ianuarie până în noiembrie";
    const what = has(q, "venit", "vanzari", "cifra de afaceri") ? `Venituri de ${money(total.revenue)}` : has(q, "cheltui", "cost") ? `Cheltuieli de ${money(total.costs)}` : `${total.profit < 0 ? "Pierdere" : "Profit operațional"} de ${money(Math.abs(total.profit))}`;
    return {
      text: `${what} ${when}${one ? `, la ${firms[0].name}` : ", pe toate firmele alese"}.`,
      table: {
        head: ["Firma", "Venituri", "Cheltuieli", "Profit"],
        rows: firms.map((f) => { const p = pick(f); return [f.name, money(p.revenue), money(p.costs), money(p.profit)]; }),
        total: one ? undefined : ["Total", money(total.revenue), money(total.costs), money(total.profit)],
      },
      sources: firms.map(report),
    };
  }
  if (has(q, "cum sta", "compar", "firme", "situati") || visible.length) {
    const best = [...firms].sort((a, b) => coverage(b) - coverage(a));
    const weak = firms.filter((f) => warnings(f).length);
    return {
      text: one
        ? `${firms[0].name} are profit operațional de ${money(totals(firms[0]).profit)} până în noiembrie. ${weak.length ? warnings(firms[0])[0] : "Toți indicatorii sunt în regulă."}`
        : `${best[0].name} stă cel mai bine. ${weak.length ? `${names(weak)} are nevoie de atenție.` : "Toate sunt în regulă."}`,
      table: { head: ["Firma", "Venituri", "Profit", "Lichiditate", "DSCR"], rows: firms.map((f) => [f.name, money(totals(f).revenue), money(totals(f).profit), decimal(liquidity(f)), decimal(coverage(f))]) },
      sources: firms.map(analysis),
    };
  }
  return unknown();
}
