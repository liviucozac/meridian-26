import type { Metadata, Viewport } from "next";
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
import { TODAY } from "@/lib/calendar";
import { THEME_SCRIPT } from "@/lib/theme";
import { AccountProvider } from "@/components/Account";

/** Pagina se face la fiecare vizită, ca datele calendaristice să fie de azi. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://meridian-26.vercel.app"),
  openGraph: { type: "website", locale: "ro_RO", siteName: "Meridian 26", url: "/" },
  twitter: { card: "summary_large_image" },
  title: { default: "Meridian 26, consultanță financiară", template: "%s, Meridian 26" },
  description: "Raportare, trezorerie și finanțare pentru grupuri de societăți, într-un singur cont.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#0c3527" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" data-today={TODAY} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body><AccountProvider>{children}</AccountProvider></body>
    </html>
  );
}
