// The tour of Meridian 26. How a step works: types.ts.
import { whatsapp } from "@/lib/concept";
import { translator } from "@/lib/i18n";
import type { Hands, Plan } from "./types";

const page = (n: number) => `.side nav a:nth-child(${n})`;
const en = () => document.documentElement.lang === "en";
const LEVER = ".lever-plate[data-open]";
/** On a phone the lever is behind a button: open it, so its handle can be seen moving. */
const openLever = async (h: Hands) => { if (h.phone() && !document.querySelector(LEVER)) await h.press(".lever-open", 1500); };
/** Everyone's companies back on, so each step starts from the whole group. */
const all = async (h: Hands) => { const b = await h.find(".top .pick"); if (b?.getAttribute("aria-pressed") === "false") await h.press(".top .pick"); };

export const PLAN: Plan = {
  id: "meridian26",
  oneColumn: 900,
  hello: {
    title: { en: "Welcome to Meridian 26", ro: "Bine ai venit la Meridian 26" },
    text: { en: "This is a concept for a financial advisory firm: the public site and the account where its clients see their numbers. Shall I show you how it works? It takes about two minutes.", ro: "E un concept pentru o firmă de consultanță financiară: site-ul public și contul în care clienții își văd cifrele. Îți arăt cum funcționează? Durează cam două minute." },
  },
  bye: { en: "Ask the assistant something, move the loan slider, or play a meeting from any minute. The companies and the figures are invented, so you can’t break anything.", ro: "Întreabă asistentul ceva, mută cursorul creditului sau ascultă o ședință de la orice minut. Firmele și cifrele sunt inventate, deci n-ai ce strica." },
  contact: { en: whatsapp(translator("en")), ro: whatsapp(translator("ro")) },
  steps: [
    {
      at: "/", show: [".hero .ask", ".hero .sheet"],
      title: { en: "Ask your company anything", ro: "Întreabă-ți firma orice" },
      text: { en: "Type a question in plain words. The answer comes with the figures and a link to the report or meeting they came from.", ro: "Scrii o întrebare, cu vorbele tale. Răspunsul vine cu cifre și cu un link spre raportul sau ședința din care sunt luate." },
      play: async (h) => { await h.type("#hero-ask", en() ? "Who owes us money?" : "Cine ne datorează bani?"); await h.press(".hero .ask .btn"); await h.wait(900); },
    },
    {
      at: "/login", via: ".nav-end .btn", show: [".phone-message", ".login-card"],
      title: { en: "Everyone sees only their own companies", ro: "Fiecare vede doar firmele lui" },
      text: { en: "The owner sees all three. The accountant sees only hers. There is no password to forget: a code arrives on the phone.", ro: "Proprietarul le vede pe toate trei. Contabila o vede doar pe a ei. Nu există parolă de uitat: codul vine pe telefon." },
      play: async (h) => { await h.press(".who:nth-of-type(2)"); await h.wait(500); await h.press(".who:nth-of-type(1)"); await h.press(".login-card .btn.wide"); await h.find(".phone-message"); },
    },
    {
      at: "/cont", short: true, via: enter, show: [".top .picker", ".overview"], phone: [".top .picker", ".totals"], corner: "bl",
      title: { en: "The whole group on one page", ro: "Tot grupul, pe o pagină" },
      text: { en: "Profit, cash and debt for all companies together. Switch one off and every figure and chart is counted again. A company in trouble is marked in red.", ro: "Profit, numerar și datorii, pentru toate firmele la un loc. Scoți una și toate cifrele și graficele se recalculează. O firmă cu probleme apare în roșu." },
      setup: all,
      play: async (h) => { await h.press(".top .pick:nth-child(3)"); await h.wait(1500); await h.press(".top .pick:nth-child(1)"); },
    },
    {
      at: "/cont/facturi", short: true, via: page(3), show: [".cash"], corner: "bl",
      title: { en: "Cash, 40 days ahead", ro: "Banii, cu 40 de zile înainte" },
      text: { en: "Money to come in and bills to pay, day by day. A shortfall shows up weeks before it happens. The switch answers “what if the late payers pay?”", ro: "Ce urmează să intre și ce e de plătit, zi cu zi. Un gol de bani se vede cu săptămâni înainte. Comutatorul răspunde la „și dacă plătesc întârziații?”" },
      play: async (h) => { await h.press(".cash .switch"); },
    },
    {
      at: "/cont/facturi", show: [".loan"],
      title: { en: "Try a loan before you sign it", ro: "Încearcă un credit înainte să-l semnezi" },
      text: { en: "Move the amount and the years. You see the monthly payment, what the bank earns, and whether the company can carry it.", ro: "Muți suma și anii. Vezi rata lunară, cât câștigă banca și dacă firma o poate duce." },
      play: async (h) => { await h.slide(".loan .slider input", 16); await h.wait(700); await h.press(".loan .btn.quiet"); },
    },
    {
      at: "/cont/asistent", short: true, via: page(2), show: [".chat .ask", ".turns, .chat .chips"], phone: [".turns, .chat .chips"],
      title: { en: "The assistant shows its sources", ro: "Asistentul își arată sursele" },
      text: { en: "It answers only from the reports and meetings this person may see. Here it quotes who said it, in which meeting and at what minute.", ro: "Răspunde doar din rapoartele și ședințele la care are acces persoana. Aici citează cine a spus, în ce ședință și la ce minut." },
      play: async (h) => { await h.press(".chat .chips li:nth-child(2) button"); await h.find(".answer .quote"); },
    },
    {
      at: "/cont/sedinte", via: async (h) => { await h.press(".answer .jump", 1500); }, show: [".player", ".transcript [aria-current]"],
      title: { en: "Straight to that minute", ro: "Direct la minutul acela" },
      text: { en: "The link in the answer opens the meeting where it was said. Above it are the summary, the decisions and who has to do what, and by when.", ro: "Linkul din răspuns deschide ședința în locul în care s-a spus. Deasupra sunt rezumatul, hotărârile și cine ce are de făcut, până când." },
      play: async (h) => { await h.press(".player .btn"); },
    },
    {
      at: "/cont", short: true, via: page(1), show: [LEVER, ".lever-in", ".overview"], corner: "tr",
      title: { en: "And a lever for the light", ro: "Și o manetă pentru lumină" },
      text: { en: "Pull it from day to night, or stop anywhere in between. The charts change with it and stay easy to read.", ro: "O tragi de la zi la noapte sau o oprești oriunde între ele. Graficele se schimbă odată cu ea și rămân ușor de citit." },
      play: async (h) => { await openLever(h); await h.light(0, 2400); await h.wait(1300); await h.light(1, 1700); },
    },
  ],
};

/** Into the account: by the code on the phone, or through the whole sign-in if the tour starts here. */
async function enter(h: Hands) {
  if (!document.querySelector(".login")) await h.press(".nav-end .btn");
  await h.find(".login-card");
  if (!document.querySelector("#code")) await h.press(".login-card .btn.wide");
  await h.press(".phone-message");
  await h.find(".shell .overview");
}
