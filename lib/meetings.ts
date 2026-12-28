// Ședințele din demo. Cele legate de sezon rămân în luna lor, cele recente se mută odată cu ziua de azi.
import { LAST, MONTHS, addDays, fromToday, lastTime, monthAfter, workday } from "./calendar";
import type { FirmId } from "./data";
import type { Text } from "./i18n";

export const CONSULTANTS = { ioana: "Ioana Văleanu", matei: "Matei Dobrin" };

export type Line = { at: number; who: string; text: Text; topic?: "credit" | "prognoza" };
export type Task = { text: string; due: string; firm: FirmId };
export type Meeting = {
  id: string; title: Text; date: string; firms: FirmId[]; length: number;
  summary: string; decisions: string[]; tasks: Task[]; lines: Line[];
};

const t = (m: number, s = 0) => m * 60 + s;
const { ioana, matei } = CONSULTANTS;

/** Ședința lunară e pe 10, după ce se închide luna. Celelalte două recente se leagă de ea. */
const MONTHLY = workday(monthAfter(LAST, 10));
/** Ședințele de sezon sunt mereu mai vechi decât cele recente. */
const RECENT = addDays(MONTHLY, -29);

export const MEETINGS: Meeting[] = ([
  {
    id: "lunara", title: ["Ședința de analiză, {month}", { month: MONTHS[LAST] }], date: MONTHLY, firms: ["campul", "silozuri", "drum"], length: t(24, 30),
    summary: "Câmpul Nou și Trei Silozuri se încadrează în parametri. DSCR-ul Drum Drept este sub prag, motiv pentru care finanțarea camioanelor se amână.",
    decisions: ["Contractarea finanțării pentru camioane se amână până la primirea celei de-a doua oferte.", "Drum Drept renegociază termenele de încasare cu primii cinci debitori."],
    tasks: [
      { text: "Solicitarea celei de-a doua oferte de finanțare pentru camioane", due: fromToday(22), firm: "drum" },
      { text: "Transmiterea creanțelor Drum Drept cu restanță peste 60 de zile", due: fromToday(9), firm: "drum" },
      { text: "Confirmarea prețului în contractele forward la porumb", due: fromToday(30), firm: "campul" },
    ],
    lines: [
      { at: t(0, 10), who: ioana, text: ["Bună ziua, Andrei. Pe ordinea de zi: rezultatele lunii {month}, finanțarea camioanelor și previziunea de trezorerie.", { month: MONTHS[LAST] }] },
      { at: t(2, 5), who: matei, text: "Câmpul Nou înregistrează creștere an la an, atât la venituri, cât și la EBITDA. Marja se menține." },
      { at: t(5, 0), who: ioana, text: "La Drum Drept, riscul este de lichiditate. Disponibilități de 180 de mii, la datorii curente de peste un milion." },
      { at: t(7, 40), who: "Andrei Marin", text: "Clienții mari plătesc la 90 de zile, iar combustibilul se achită la livrare." },
      { at: t(11, 20), who: matei, text: "Propun renegocierea termenelor cu primii cinci debitori. La 60 de zile, necesarul de capital de lucru nu mai impune linia de credit." },
      { at: t(14, 15), who: ioana, topic: "credit", text: "Amânăm finanțarea camioanelor. Solicităm a doua ofertă și revenim luna viitoare, cu DSCR-ul actualizat." },
      { at: t(18, 30), who: matei, topic: "prognoza", text: "Bugetul pornește de la un scenariu conservator: Câmpul Nou constant, Trei Silozuri plus cinci la sută, Drum Drept fără creștere." },
      { at: t(22, 50), who: "Andrei Marin", text: "De acord. Transmit balanța creanțelor săptămâna viitoare." },
    ],
  },
  {
    id: "uscator", title: "Bugetul pentru uscător", date: workday(addDays(MONTHLY, -7)), firms: ["silozuri"], length: t(16, 40),
    summary: "Revizia uscătorului se finanțează din surse proprii, fără impact asupra lichidității curente.",
    decisions: ["Revizia se execută luna viitoare, din surse proprii.", "Contractul de mentenanță se încheie la preț ferm."],
    tasks: [
      { text: "Aprobarea bugetului de mentenanță pentru uscător", due: fromToday(25), firm: "silozuri" },
      { text: "Transmiterea ofertelor de preț pentru revizie", due: fromToday(5), firm: "silozuri" },
    ],
    lines: [
      { at: t(0, 12), who: matei, text: "Avem două oferte pentru revizia uscătorului. Cea mai avantajoasă este de 72 de mii de lei." },
      { at: t(3, 5), who: "Elena Stan", text: "În sezon a fost oprit două zile, cu impact asupra recepțiilor pe o săptămână." },
      { at: t(5, 0), who: ioana, text: "Disponibilitățile sunt de 610 mii. Cheltuiala se acoperă din surse proprii, fără finanțare externă." },
      { at: t(8, 25), who: "Andrei Marin", text: "Atunci o programăm luna viitoare." },
      { at: t(11, 50), who: matei, text: "Recomand preț ferm. La ultima intervenție, abaterea față de ofertă a fost de 20 la sută." },
      { at: t(15, 10), who: ioana, topic: "prognoza", text: "Bugetăm o creștere a veniturilor de cinci la sută. Contractele semnate acoperă deja cea mai mare parte." },
    ],
  },
  {
    id: "credit", title: "Oferta de finanțare pentru camioane", date: workday(addDays(MONTHLY, -28)), firms: ["drum"], length: t(18, 10),
    summary: "Prima ofertă pentru patru camioane. Serviciul datoriei ar depăși EBITDA generată.",
    decisions: ["Oferta se păstrează ca referință, fără acceptare."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: matei, text: "Prima ofertă: leasing financiar pentru patru camioane, maturitate de cinci ani, avans de 20 la sută." },
      { at: t(4, 30), who: "Andrei Marin", text: "Rata mi se pare mare raportat la cash-flow-ul lunar." },
      { at: t(5, 20), who: matei, text: "Este. EBITDA acoperă în prezent sub jumătate din serviciul datoriei." },
      { at: t(12, 0), who: ioana, topic: "credit", text: "O păstrăm ca referință și solicităm condiții mai bune. Nu există presiune de timp." },
    ],
  },
  {
    id: "octombrie", title: "Rezultatele campaniei agricole", date: lastTime("10-15", RECENT), firms: ["campul", "silozuri"], length: t(21, 0),
    summary: "Prețul de valorificare a depășit bugetul. Gradul de ocupare a silozurilor a fost maxim între iulie și septembrie.",
    decisions: ["O parte din EBITDA Câmpul Nou se alocă rezervei pentru campania de primăvară.", "Tariful de depozitare rămâne neschimbat până în primăvară."],
    tasks: [],
    lines: [
      { at: t(0, 20), who: ioana, text: "Campania s-a încheiat. Iulie și august concentrează 40 la sută din veniturile anuale ale Câmpul Nou." },
      { at: t(5, 10), who: matei, text: "Prețul a depășit bugetul. Analiza de sensibilitate arată că o scădere de zece la sută reduce EBITDA cu aproape o treime." },
      { at: t(9, 45), who: "Andrei Marin", text: "Vreau o rezervă pentru semănat, ca să evităm un credit de campanie în martie." },
      { at: t(16, 30), who: ioana, topic: "prognoza", text: "La Trei Silozuri menținem tariful. Cererea contractată susține bugetul." },
    ],
  },
  {
    id: "septembrie", title: "Analiza creanțelor restante", date: lastTime("09-17", RECENT), firms: ["drum"], length: t(19, 20),
    summary: "Rezultat operațional maxim pe timpul verii, dar imobilizat în creanțe. Trei debitori depășesc constant scadența.",
    decisions: ["Notificarea de plată se transmite la 15 zile de restanță, nu la 60.", "Termenul comercial pentru clienții noi este de maximum 45 de zile."],
    tasks: [],
    lines: [
      { at: t(0, 20), who: matei, text: "Iulie și august au generat o EBITDA de aproape 100 de mii, neconvertită încă în numerar." },
      { at: t(3, 40), who: "Andrei Marin", text: "Mobila Stejar Înalt este principalul client. Vreau să protejăm relația comercială." },
      { at: t(5, 15), who: ioana, text: "O notificare de plată este practică standard. Riscul real este concentrarea creanțelor pe trei debitori." },
      { at: t(9, 30), who: matei, text: "Încasarea la scadență de la primii trei debitori ar elimina necesarul de linie de credit." },
      { at: t(14, 0), who: ioana, text: "Stabilim notificarea la 15 zile. O pregătim noi, spre aprobare." },
      { at: t(17, 45), who: "Andrei Marin", text: "De acord. Pentru clienții noi, termen contractual de 45 de zile." },
    ],
  },
  {
    id: "august", title: "Strategia de valorificare a porumbului", date: lastTime("08-13", RECENT), firms: ["campul"], length: t(17, 30),
    summary: "Prețul spot depășește bugetul. Două treimi din producție se valorifică imediat, restul prin contracte forward.",
    decisions: ["Două treimi din producție se valorifică la prețul spot.", "Restul se păstrează în stoc pentru livrare în primăvară."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: ioana, text: "Iulie s-a închis cu o EBITDA de 910 mii, maximul perioadei." },
      { at: t(4, 10), who: "Andrei Marin", text: "Iau în calcul stocarea întregii producții până în primăvară." },
      { at: t(5, 5), who: matei, text: "Expunerea la risc de preț ar fi ridicată. O scădere de zece la sută ar reduce EBITDA anuală cu aproape o treime." },
      { at: t(10, 20), who: ioana, text: "Recomand valorificarea a două treimi acum. Acoperă serviciul datoriei și cheltuielile operaționale, iar expunerea rămâne limitată." },
      { at: t(15, 30), who: "Andrei Marin", text: "De acord, mergem pe această variantă." },
    ],
  },
  {
    id: "iulie", title: "Rezultate semestriale", date: lastTime("07-16", RECENT), firms: ["campul", "silozuri", "drum"], length: t(26, 15),
    summary: "Rezultate conforme cu sezonalitatea. Câmpul Nou înregistrează EBITDA negativă înainte de recoltă, Trei Silozuri generează cash-flow constant.",
    decisions: ["Transferurile intragrup se fac exclusiv în baza unui contract de împrumut.", "Câmpul Nou își menține rezerva de lichiditate până după recoltă."],
    tasks: [],
    lines: [
      { at: t(0, 25), who: ioana, text: "Pe semestrul întâi, Câmpul Nou are o EBITDA negativă de 420 de mii. Este efectul sezonalității, în linie cu anii anteriori." },
      { at: t(5, 0), who: matei, text: "Trei Silozuri a generat lunar o EBITDA între 47 și 70 de mii. Este societatea cu cea mai redusă volatilitate." },
      { at: t(9, 40), who: "Andrei Marin", text: "Pot transfera lichidități de la Trei Silozuri la Drum Drept, până la încasarea creanțelor?" },
      { at: t(10, 15), who: ioana, topic: "credit", text: "Da, exclusiv printr-un contract de împrumut intragrup, în condiții de piață. Altfel apare un risc fiscal." },
      { at: t(16, 30), who: matei, text: "Drum Drept a generat 38 de mii EBITDA în șase luni, insuficient pentru o flotă de 14 camioane." },
      { at: t(24, 0), who: "Andrei Marin", text: "Reluăm analiza Drum Drept în septembrie, după sezon." },
    ],
  },
  {
    id: "mai", title: "Rentabilitatea flotei", date: lastTime("05-21", RECENT), firms: ["drum"], length: t(20, 45),
    summary: "Alocarea costurilor pe vehicul arată o contribuție negativă la două dintre cele 14 camioane.",
    decisions: ["Cele două camioane amortizate se alocă exclusiv curselor scurte.", "Tariful pe cursă se indexează cu prețul combustibilului."],
    tasks: [],
    lines: [
      { at: t(0, 10), who: matei, text: "Combustibilul și energia reprezintă aproape 40 la sută din cheltuielile operaționale ale Drum Drept." },
      { at: t(4, 50), who: "Andrei Marin", text: "Camioanele vechi au un consum ridicat, dar sunt amortizate integral." },
      { at: t(5, 30), who: matei, text: "Costul de mentenanță anulează avantajul. Două dintre ele au contribuție negativă aproape lunar." },
      { at: t(11, 15), who: ioana, text: "Nu recomand cedarea lor acum. Le realocăm pe curse scurte și reevaluăm marja în toamnă." },
      { at: t(18, 20), who: "Andrei Marin", text: "Introduc în contracte o clauză de indexare la combustibil." },
    ],
  },
  {
    id: "martie", title: "Revizuirea tarifelor de depozitare", date: lastTime("03-12", RECENT), firms: ["silozuri"], length: t(15, 0),
    summary: "Creșterea costului cu energia se transferă parțial în tarif, cu menținerea competitivității.",
    decisions: ["Tariful se majorează cu 4% de la 1 aprilie.", "Clienții existenți sunt notificați cu 30 de zile înainte."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: ioana, text: "Energia depășește 25 la sută din cheltuielile operaționale ale Trei Silozuri. Marja depinde de acest cost." },
      { at: t(4, 0), who: "Elena Stan", text: "Doi clienți au solicitat deja informații privind tariful." },
      { at: t(5, 45), who: matei, text: "O majorare de patru la sută acoperă costul energiei și ne menține sub media pieței." },
      { at: t(12, 30), who: "Andrei Marin", text: "Aprobat, patru la sută de la 1 aprilie. Discut personal cu clienții existenți." },
    ],
  },
  {
    id: "prima", title: "Ședința de inițiere", date: workday(fromToday(-430)), firms: ["campul", "silozuri", "drum"], length: t(28, 0),
    summary: "Au fost stabiliți indicatorii de performanță, calendarul de raportare și pragurile de alertă.",
    decisions: ["Raportare individuală pe societate și raportare la nivel de grup.", "Indicatori-cheie: lichiditatea curentă și DSCR."],
    tasks: [],
    lines: [
      { at: t(0, 30), who: ioana, text: "Propun să monitorizăm doi indicatori-cheie, nu douăzeci." },
      { at: t(5, 10), who: ioana, text: "Lichiditatea curentă, pentru obligațiile pe termen scurt, și DSCR, pentru capacitatea de rambursare." },
      { at: t(12, 40), who: "Andrei Marin", text: "Până acum aveam o imagine completă abia la închiderea anului." },
      { at: t(13, 30), who: matei, text: "De acum, raportul de management este disponibil până pe 10 ale lunii următoare." },
      { at: t(25, 10), who: "Andrei Marin", text: "Este exact vizibilitatea de care aveam nevoie." },
    ],
  },
] satisfies Meeting[]).sort((a, b) => b.date.localeCompare(a.date));
