"use client";

import { useT } from "@/components/Lang";
import { TourLink } from "@/components/tour/Tour";
import { AUTHOR, CONCEPT_NOTE, whatsapp } from "@/lib/concept";

export function ConceptNote() {
  const t = useT();
  return (
    <footer className="concept">
      <p>{t(CONCEPT_NOTE)} <TourLink lang={t.lang} /></p>
      <p>{t("Făcut de {author}.", { author: AUTHOR })} <a href={whatsapp(t)} target="_blank" rel="noreferrer">{t("Vreau și eu așa ceva")}</a></p>
    </footer>
  );
}
