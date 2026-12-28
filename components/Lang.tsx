"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useMemo } from "react";
import { LANG_COOKIE, LANGS, translator, type Lang } from "@/lib/i18n";

const Context = createContext<Lang>("ro");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Context.Provider value={lang}>{children}</Context.Provider>;
}

/** Traducerea și formatarea pentru limba din adresă. */
export function useT() {
  const lang = useContext(Context);
  return useMemo(() => translator(lang), [lang]);
}

/** Adresa paginii, fără limbă: „/en/cont” -> „/cont”. */
export const usePath = () => usePathname().replace(/^\/(en|ro)(?=\/|$)/, "") || "/";

/** Trecerea la altă pagină, în aceeași limbă. */
export function useGo() {
  const lang = useContext(Context);
  const router = useRouter();
  return useMemo(() => {
    const full = (path: string) => `/${lang}${path === "/" ? "" : path}`;
    return { push: (path: string, options?: { scroll: boolean }) => router.push(full(path), options), replace: (path: string) => router.replace(full(path)) };
  }, [lang, router]);
}

/** Un link în site. Păstrează limba. */
export function Link({ href, ...rest }: Omit<React.ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={`/${useContext(Context)}${href === "/" ? "" : href}`} {...rest} />;
}

/** EN / RO. Rămâi în pagina și la secțiunea la care erai. */
export function LangSwitch() {
  const lang = useContext(Context);
  const path = usePath();
  return (
    <div className="langs">
      {LANGS.map((l) =>
        l === lang ? <span key={l} aria-current="true">{l.toUpperCase()}</span> : (
          <a key={l} href={`/${l}${path === "/" ? "" : path}`} hrefLang={l} lang={l} aria-label={l === "en" ? "Read in English" : "Citește în română"}
            onClick={(e) => {
              document.cookie = `${LANG_COOKIE}=${l};path=/;max-age=31536000;samesite=lax`;
              e.currentTarget.search = location.search;
              const above = [...document.querySelectorAll("section.block[id], section.band[id]")].filter((s) => s.getBoundingClientRect().top < innerHeight * 0.45);
              if (above.length) e.currentTarget.hash = above.at(-1)!.id;
            }}>{l.toUpperCase()}</a>
        ))}
    </div>
  );
}
