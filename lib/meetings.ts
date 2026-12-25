// Ședințele din demo, de la cea mai nouă la cea mai veche.
import type { FirmId } from "./data";

export const CONSULTANTS = { ioana: "Ioana Văleanu", matei: "Matei Dobrin" };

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
    id: "uscator", title: "Bugetul pentru uscător", date: "2026-12-03", firms: ["silozuri"], length: t(16, 40),
    summary: "Uscătorul de la Trei Silozuri are nevoie de o revizie înainte de sezon. Firma își permite să o plătească din banii ei.",
    decisions: ["Revizia se face în ianuarie, din banii firmei.", "Cerem un preț fix, ca să nu crească pe parcurs."],
    tasks: [
      { text: "Aprobă bugetul de mentenanță la uscător", due: "2027-01-15", firm: "silozuri" },
      { text: "Trimite cele două oferte de preț pentru revizie", due: "2027-01-06", firm: "silozuri" },
    ],
    lines: [
      { at: t(0, 12), who: matei, text: "Avem două oferte pentru uscător. Cea mai bună este de 72 de mii de lei." },
      { at: t(3, 5), who: "Elena Stan", text: "În septembrie s-a oprit două zile și am pierdut o săptămână de recepții." },
      { at: t(5, 0), who: ioana, text: "Aveți 610 mii în cont. Puteți plăti revizia fără să vă atingeți de linia de siguranță." },
      { at: t(8, 25), who: "Andrei Marin", text: "Atunci o facem în ianuarie, când silozurile sunt liniștite." },
      { at: t(11, 50), who: matei, text: "Cereți preț fix. La ultima reparație, factura finală a fost cu o cincime peste ofertă." },
      { at: t(15, 10), who: ioana, topic: "prognoza", text: "Pentru silozuri merg cu cinci la sută în plus la venituri anul viitor. Contractele semnate acoperă deja mare parte." },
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
  {
    id: "septembrie", title: "Clienții care plătesc târziu", date: "2026-09-17", firms: ["drum"], length: t(19, 20),
    summary: "Drum Drept a avut cea mai bună vară din an, dar banii stau la clienți. Trei dintre ei plătesc constant cu întârziere.",
    decisions: ["Trimitem o notificare la 15 zile de întârziere, nu la 60.", "Clienții noi primesc termen de cel mult 45 de zile."],
    tasks: [],
    lines: [
      { at: t(0, 20), who: matei, text: "Iulie și august au adus aproape 100 de mii profit. Problema e că banii nu au ajuns în cont." },
      { at: t(3, 40), who: "Andrei Marin", text: "Mobila Stejar Înalt e cel mai mare client. Nu vreau să îl supăr." },
      { at: t(5, 15), who: ioana, text: "O notificare politicoasă nu supără pe nimeni. Un camion fără motorină, da." },
      { at: t(9, 30), who: matei, text: "Dacă primii trei clienți ar plăti la termen, nu ați mai avea nevoie de linia de credit." },
      { at: t(14, 0), who: ioana, text: "Trimitem notificarea la 15 zile. O pregătim noi, voi doar o aprobați." },
      { at: t(17, 45), who: "Andrei Marin", text: "Bine. Și la clienții noi punem 45 de zile, din contract." },
    ],
  },
  {
    id: "august", title: "Prețul la porumb", date: "2026-08-13", firms: ["campul"], length: t(17, 30),
    summary: "Prețul e peste buget. Ferma vinde acum o parte din recoltă și păstrează restul pentru contractele de primăvară.",
    decisions: ["Vindem acum aproximativ două treimi din recoltă.", "Restul rămâne în siloz până în primăvară."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: ioana, text: "Iulie s-a închis cu 910 mii profit. Este cea mai bună lună de până acum." },
      { at: t(4, 10), who: "Andrei Marin", text: "Mă bate gândul să țin tot porumbul până la primăvară." },
      { at: t(5, 5), who: matei, text: "Este un risc mare. O scădere de zece la sută înseamnă aproape o treime din profitul anului." },
      { at: t(10, 20), who: ioana, text: "Vindeți două treimi acum. Vă acoperiți ratele și cheltuielile, iar cu restul puteți aștepta." },
      { at: t(15, 30), who: "Andrei Marin", text: "Așa facem. Dorm mai liniștit." },
    ],
  },
  {
    id: "iulie", title: "Jumătate de an", date: "2026-07-16", firms: ["campul", "silozuri", "drum"], length: t(26, 15),
    summary: "Primele șase luni arată cum trebuie. Ferma e pe minus pentru că investește în recoltă, silozurile câștigă în fiecare lună.",
    decisions: ["Nu mutăm bani între firme fără un contract de împrumut.", "Ferma păstrează rezerva până după recoltă."],
    tasks: [],
    lines: [
      { at: t(0, 25), who: ioana, text: "Pe șase luni, ferma are un minus de 420 de mii. Nu vă speriați, așa arată fiecare an înainte de recoltă." },
      { at: t(5, 0), who: matei, text: "Silozurile au câștigat în fiecare lună, între 47 și 70 de mii. Sunt cea mai stabilă firmă." },
      { at: t(9, 40), who: "Andrei Marin", text: "Pot să mut bani de la silozuri la transport, până plătesc clienții?" },
      { at: t(10, 15), who: ioana, topic: "credit", text: "Puteți, dar numai cu un contract de împrumut între firme. Altfel aveți probleme la primul control." },
      { at: t(16, 30), who: matei, text: "Transportul a făcut 38 de mii în șase luni. Este prea puțin pentru 14 camioane." },
      { at: t(24, 0), who: "Andrei Marin", text: "Revenim la transport în septembrie, după sezon." },
    ],
  },
  {
    id: "mai", title: "Cât costă un camion pe lună", date: "2026-05-21", firms: ["drum"], length: t(20, 45),
    summary: "Am împărțit cheltuielile pe camion. Două dintre cele 14 merg în pierdere aproape în fiecare lună.",
    decisions: ["Cele două camioane vechi rămân doar pentru curse scurte.", "Prețul pe cursă se recalculează când se scumpește motorina."],
    tasks: [],
    lines: [
      { at: t(0, 10), who: matei, text: "Motorina și energia înseamnă aproape patru lei din zece cheltuiți la Drum Drept." },
      { at: t(4, 50), who: "Andrei Marin", text: "Camioanele vechi consumă mult, știu, dar sunt plătite." },
      { at: t(5, 30), who: matei, text: "Sunt plătite, dar stau în service. Două dintre ele pierd bani aproape în fiecare lună." },
      { at: t(11, 15), who: ioana, text: "Nu le vindeți încă. Puneți-le pe curse scurte și vedem cifrele în toamnă." },
      { at: t(18, 20), who: "Andrei Marin", text: "Și trec în contracte că prețul se schimbă odată cu motorina." },
    ],
  },
  {
    id: "martie", title: "Tarifele de depozitare", date: "2026-03-12", firms: ["silozuri"], length: t(15, 0),
    summary: "Costul energiei a crescut. Trei Silozuri mărește puțin tariful, fără să piardă clienți.",
    decisions: ["Tariful crește cu 4% de la 1 aprilie.", "Clienții vechi sunt anunțați cu 30 de zile înainte."],
    tasks: [],
    lines: [
      { at: t(0, 15), who: ioana, text: "Energia înseamnă peste un sfert din cheltuielile silozurilor. Aici se câștigă sau se pierde." },
      { at: t(4, 0), who: "Elena Stan", text: "Doi clienți au întrebat deja dacă scumpim." },
      { at: t(5, 45), who: matei, text: "Cu patru la sută în plus acoperiți energia și rămâneți sub prețul pieței." },
      { at: t(12, 30), who: "Andrei Marin", text: "Patru la sută, de la 1 aprilie. Îi sun eu pe cei vechi." },
    ],
  },
  {
    id: "ianuarie", title: "Planul pentru 2026", date: "2026-01-22", firms: ["campul", "silozuri", "drum"], length: t(28, 0),
    summary: "Prima ședință împreună. Am stabilit ce urmărim în fiecare lună și ce înseamnă un an bun.",
    decisions: ["Fiecare firmă are raportul ei, plus unul pe toate.", "Urmărim două cifre: lichiditatea și acoperirea ratelor."],
    tasks: [],
    lines: [
      { at: t(0, 30), who: ioana, text: "Vreau să plecați de aici cu două cifre în cap, nu cu douăzeci." },
      { at: t(5, 10), who: ioana, text: "Prima: dacă toți cer banii mâine, îi aveți? A doua: din ce câștigați, puteți plăti ratele?" },
      { at: t(12, 40), who: "Andrei Marin", text: "Până acum aflam cum am stat abia după ce se termina anul." },
      { at: t(13, 30), who: matei, text: "De acum aflați până pe 10 ale lunii următoare." },
      { at: t(25, 10), who: "Andrei Marin", text: "Dacă merge așa, îl aduc și pe fratele meu." },
    ],
  },
];
