import { EN } from "./en";

export const LANGS = ["en", "ro"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

/** Ține minte limba aleasă de vizitator sau cea cu care a venit din portofoliu (?lang=en). */
export const LANG_COOKIE = "meridian-limba";

export type Vars = Record<string, string | number>;
/** Un text simplu sau unul cu locuri de completat: ["Salarii, {month}", { month: "iunie" }]. */
export type Text = string | readonly [text: string, vars: Vars];

/**
 * Tot ce depinde de limbă: t("text") traduce, iar t.money, t.day și celelalte scriu cifrele și datele.
 * Textul în română este cheia. Engleza lui e în en.ts, iar ce lipsește de acolo rămâne neschimbat (nume, coduri).
 */
export function translator(lang: Lang) {
  const en = lang === "en";
  const t = (text: Text, vars?: Vars): string => {
    if (typeof text !== "string") return t(text[0], text[1]);
    let out = en ? (EN[text] ?? text) : text;
    for (const [k, v] of Object.entries(vars ?? {})) out = out.replaceAll(`{${k}}`, typeof v === "string" ? t(v) : String(v));
    return out;
  };

  const locale = en ? "en-GB" : "ro-RO";
  const digits = (min: number, max: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: min, maximumFractionDigits: max });
  const whole = digits(0, 0), one = digits(0, 1), short = digits(0, 2), two = digits(2, 2);
  const lei = (n: string) => (en ? `${n.startsWith("-") ? "-" : ""}RON ${n.replace("-", "")}` : `${n} lei`);
  const million = (n: string) => (en ? `${lei(n)}M` : `${n} mil. lei`);

  return Object.assign(t, {
    lang,
    decimal: (n: number) => two.format(n),
    /** Primește mii de lei: 2490 -> „2,49 mil. lei” sau „RON 2.49M”, 145 -> „145.000 lei” sau „RON 145,000”. */
    money(thousands: number) {
      const n = Math.round(thousands);
      return Math.abs(n) >= 1000 ? million(two.format(n / 1000)) : lei(whole.format(n * 1000));
    },
    /** Pentru credite: rate rotunjite la sute de lei și milioane fără zerouri inutile. */
    loanMoney: (thousands: number) => (thousands >= 1000 ? million(short.format(thousands / 1000)) : lei(whole.format(Math.round(thousands * 10) * 100))),
    /** Doar cifra, pentru tabele care au moneda în antet. */
    lei: (thousands: number) => whole.format(Math.round(thousands * 1000)),
    percent: (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${one.format(Math.abs(n * 100))}%`,
    /** Cifrele de pe axa graficului: 1500 -> „1,5 mil.” sau „1.5M”. */
    axis: (v: number) => (v === 0 ? "0" : Math.abs(v) >= 1000 ? `${short.format(v / 1000)}${en ? "M" : " mil."}` : `${v}${en ? "k" : " mii"}`),
    day: (iso: string, year = true) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "long", ...(year && { year: "numeric" }) }),
    /** „2026-06” -> „iunie 2026”. */
    month: (iso: string) => new Date(`${iso}-15T12:00:00`).toLocaleDateString(locale, { month: "long", year: "numeric" }),
  });
}
export type T = ReturnType<typeof translator>;

/** Titlul unei pagini: export const generateMetadata = title("Documente"). */
export const title = (text: string) => async ({ params }: { params: Promise<{ lang: string }> }) => ({ title: translator((await params).lang as Lang)(text) });
