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
import { THEME_SCRIPT } from "@/lib/theme";
import { AccountProvider } from "@/components/Account";

export const metadata: Metadata = {
  title: { default: "Meridian 26, consultanță financiară", template: "%s, Meridian 26" },
  description: "Concept de portal pentru clienții unei firme de consultanță financiară. Întrebi, primești cifra și sursa ei.",
  robots: { index: false },
};
export const viewport: Viewport = { themeColor: "#3a0d22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body><AccountProvider>{children}</AccountProvider></body>
    </html>
  );
}
