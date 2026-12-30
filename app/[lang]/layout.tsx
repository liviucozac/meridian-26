import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/libre-caslon-condensed/latin-400.css";
import "@fontsource/libre-caslon-condensed/latin-ext-400.css";
import "@fontsource/libre-caslon-condensed/latin-500.css";
import "@fontsource/libre-caslon-condensed/latin-ext-500.css";
import "@fontsource/figtree/latin-400.css";
import "@fontsource/figtree/latin-ext-400.css";
import "@fontsource/figtree/latin-500.css";
import "@fontsource/figtree/latin-ext-500.css";
import "@fontsource/figtree/latin-600.css";
import "@fontsource/figtree/latin-ext-600.css";
import "@/styles/base.css";
import "@/styles/answer.css";
import "@/styles/overview.css";
import "@/styles/home.css";
import "@/styles/portal.css";
import "@/styles/money.css";
import "@/styles/loan.css";
import "@/styles/lever.css";
import "@/styles/tour.css";
import { TODAY } from "@/lib/calendar";
import { LIGHT_SCRIPT } from "@/lib/light";
import { isLang, translator, type Lang } from "@/lib/i18n";
import { AccountProvider } from "@/components/Account";
import { LangProvider } from "@/components/Lang";
import { Tour } from "@/components/tour/Tour";

/** Pagina se face la fiecare vizită, ca datele calendaristice să fie de azi. */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const t = translator(lang);
  const image = { url: `/link-${lang}.png`, width: 1200, height: 630, alt: t("Meridian 26: întreabă-ți firma orice") };
  return {
    metadataBase: new URL("https://meridian-26.vercel.app"),
    alternates: { languages: { en: "/en", ro: "/ro" } },
    openGraph: { type: "website", locale: lang === "en" ? "en_GB" : "ro_RO", siteName: "Meridian 26", url: `/${lang}`, images: [image] },
    twitter: { card: "summary_large_image" },
    title: { default: t("Meridian 26, consultanță financiară"), template: "%s, Meridian 26" },
    description: t("Raportare, trezorerie și finanțare pentru grupuri de societăți, într-un singur cont."),
    robots: { index: false },
  };
}
export const viewport: Viewport = { themeColor: "#0c3527" };

export default async function RootLayout({ params, children }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} data-today={TODAY} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: LIGHT_SCRIPT }} /></head>
      <body><LangProvider lang={lang}><AccountProvider>{children}</AccountProvider><Tour lang={lang} /></LangProvider></body>
    </html>
  );
}
