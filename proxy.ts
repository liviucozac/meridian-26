import { NextResponse, type NextRequest } from "next/server";
import { isLang, LANG_COOKIE, type Lang } from "@/lib/i18n";

/** Prima limbă de pe dispozitivul vizitatorului pe care o avem. Dacă nu avem niciuna, engleza. */
function fromDevice(header: string | null): Lang {
  const wanted = (header ?? "").split(",").map((part) => {
    const [tag, q] = part.trim().split(";q=");
    return { lang: tag.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 };
  });
  return wanted.sort((a, b) => b.q - a.q).map((w) => w.lang).find(isLang) ?? "en";
}

/** O adresă fără limbă, sau cu ?lang= din portofoliu, ajunge la /en/… sau /ro/… */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const asked = url.searchParams.get("lang");
  const inPath = url.pathname.split("/")[1];
  if (isLang(inPath) && !isLang(asked)) return NextResponse.next();
  const picked = request.cookies.get(LANG_COOKIE)?.value;
  const lang = isLang(asked) ? asked : isLang(picked) ? picked : fromDevice(request.headers.get("accept-language"));
  const rest = isLang(inPath) ? url.pathname.slice(3) : url.pathname;
  url.pathname = `/${lang}${rest === "/" ? "" : rest}`;
  url.searchParams.delete("lang");
  const response = NextResponse.redirect(url);
  if (isLang(asked)) response.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  return response;
}

export const config = { matcher: "/((?!_next|.*\\..*).*)" };
