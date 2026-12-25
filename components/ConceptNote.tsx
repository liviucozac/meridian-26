import { AUTHOR, CONCEPT_NOTE, WHATSAPP } from "@/lib/concept";

export function ConceptNote() {
  return (
    <footer className="concept">
      <p>{CONCEPT_NOTE}</p>
      <p>Făcut de {AUTHOR}. <a href={WHATSAPP} target="_blank" rel="noreferrer">Vreau și eu așa ceva</a></p>
    </footer>
  );
}
