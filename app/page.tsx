import Link from "next/link";
import { AccessDemo } from "@/components/home/AccessDemo";
import { FirmsDemo } from "@/components/home/FirmsDemo";
import { HeroAsk } from "@/components/home/HeroAsk";
import { MeetingDemo } from "@/components/home/MeetingDemo";
import { ConceptNote } from "@/components/ConceptNote";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CashDemo } from "@/components/home/CashDemo";
import { CONSULTANTS } from "@/lib/data";
import { AUTHOR, WHATSAPP } from "@/lib/concept";

export default function Home() {
  return (
    <>
      <div className="hero">
        <svg className="globe" viewBox="0 0 800 800" aria-hidden="true">
          {[60, 150, 240, 320, 380].map((rx) => <ellipse key={rx} cx="400" cy="400" rx={rx} ry="390" />)}
          {[130, 260, 400, 540, 670].map((y) => { const w = Math.sqrt(1 - ((y - 400) / 390) ** 2) * 380; return <line key={y} x1={400 - w} x2={400 + w} y1={y} y2={y} />; })}
          <path className="m26" d="M400 10a240 390 0 0 1 0 780" />
        </svg>
        <header className="site-nav wrap">
          <Link href="/" aria-label="Meridian 26, prima pagină"><Logo /></Link>
          <nav aria-label="Pagina"><a href="#firme">Firmele tale</a><a href="#bani">Bani</a><a href="#sedinte">Ședințe</a><a href="#acces">Siguranță</a><a href="#intrebari">Întrebări</a></nav>
          <div className="nav-end"><ThemeToggle /><Link className="btn light" href="/login">Intră în cont</Link></div>
        </header>
        <main className="wrap">
          <HeroAsk>
            <h1><span className="nowrap">Întreabă-ți</span> firma orice</h1>
            <p className="lead">Noi ținem cifrele, tu pui întrebările. Primești răspunsul pe loc, cu documentul sau minutul din ședință de unde vine.</p>
          </HeroAsk>
        </main>
      </div>

      <section className="wrap block" id="firme">
        <h2>Ai trei firme. Deschizi un singur cont.</h2>
        <p className="lead">Bifează una, două sau toate și cifrele se adună singure. Vezi imediat care firmă le duce pe celelalte în spate.</p>
        <FirmsDemo />
      </section>

      <section className="wrap block after" id="bani">
        <h2>Afli că rămâi fără bani înainte să rămâi</h2>
        <p className="lead">Drum Drept are profit, dar trei clienți întârzie cu plata. Vezi ziua în care contul trece pe minus și ce se schimbă dacă plătesc.</p>
        <CashDemo />
      </section>

      <section className="wine" id="sedinte">
        <div className="wrap block split">
          <div>
            <h2>Ce s-a spus în ședință rămâne spus</h2>
            <p className="lead">Fiecare discuție cu consultantul tău e scrisă, rezumată și legată de minutul exact. Plimbă-te pe linie și citește.</p>
          </div>
          <MeetingDemo />
        </div>
      </section>

      <section className="wrap block" id="acces">
        <h2>Fiecare vede doar firmele lui</h2>
        <p className="lead">Andrei are trei firme, contabila Elena lucrează la una. Pune-le aceeași întrebare.</p>
        <AccessDemo />
      </section>

      <section className="wrap block routine">
        <h2>Cum arată o lună cu noi</h2>
        <ol>
          <li><b>Până pe 5</b><p>Contabila ta încarcă actele. Verificăm ce lipsește și îți spunem.</p></li>
          <li><b>Până pe 10</b><p>Raportul apare în cont, cu ce e bine și ce nu, pe înțelesul tău.</p></li>
          <li><b>Pe la jumătate</b><p>Ne vedem o jumătate de oră și hotărâm împreună ce urmează.</p></li>
          <li><b>Oricând</b><p>Întrebi asistentul. Dacă nu știe, îți răspunde un om.</p></li>
        </ol>
      </section>

      <section className="wrap block after services">
        <div>
          <h2>De ce ne ocupăm</h2>
          <dl>
            <div><dt>Raportul lunar</dt><dd>Cifrele fiecărei firme și ale grupului, explicate fără jargon.</dd></div>
            <div><dt>Bani în cont</dt><dd>Ce intră, ce iese și când rămâi descoperit.</dd></div>
            <div><dt>Credite</dt><dd>Comparăm ofertele băncilor și îți spunem dacă firma le poate duce.</dd></div>
            <div><dt>Buget</dt><dd>Un plan pentru anul viitor, verificat în fiecare lună.</dd></div>
            <div><dt>Clienți care întârzie</dt><dd>Pregătim notificările, tu doar le aprobi.</dd></div>
          </dl>
        </div>
        <div>
          <h2>Cu cine vorbești</h2>
          <ul className="team">
            <li><span className="avatar">IV</span><p><b>{CONSULTANTS.ioana}</b><br />Consultant. Conduce ședințele și răspunde când asistentul nu știe.</p></li>
            <li><span className="avatar">MD</span><p><b>{CONSULTANTS.matei}</b><br />Analist financiar. Face rapoartele și scenariile.</p></li>
          </ul>
        </div>
      </section>

      <section className="wrap block after" id="intrebari">
        <h2>Întrebări pe care le primim des</h2>
        <div className="faq">
          <details><summary>Îmi schimb contabilul?</summary><p>Nu. Lucrăm cu cel pe care îl ai. El ține actele, noi îți spunem ce înseamnă.</p></details>
          <details><summary>Asistentul poate să greșească?</summary><p>De aceea arată mereu sursa. Apeși pe ea și vezi documentul sau minutul din ședință. Dacă nu găsește răspunsul, spune că nu știe.</p></details>
          <details><summary>Cine îmi vede cifrele?</summary><p>Doar cine aprobi tu, și doar firmele pe care le alegi. Intrarea în cont cere și un cod de pe telefon.</p></details>
          <details><summary>Sunteți obligați să înregistrați ședințele?</summary><p>Nu. Înregistrăm numai dacă toți cei prezenți sunt de acord. Altfel primești doar rezumatul.</p></details>
          <details><summary>Merge și pentru o singură firmă?</summary><p>Da. Contul arată la fel, iar când deschizi a doua firmă o adăugăm lângă prima.</p></details>
        </div>
      </section>

      <section className="closing">
        <div className="wrap split">
          <div>
            <h2>Intră în contul lui Andrei</h2>
            <p className="lead">Rapoarte, ședințe, documente și asistentul, exact cum le-ar vedea un client.</p>
            <Link className="btn orange" href="/login">Deschide contul demo</Link>
          </div>
          <aside>
            <h3>Vrei un portal ca acesta?</h3>
            <p>Meridian 26 este un concept făcut de {AUTHOR}. Al tău ar avea numele, culorile și cifrele firmei tale.</p>
            <a className="btn light" href={WHATSAPP} target="_blank" rel="noreferrer">Scrie-mi pe WhatsApp</a>
          </aside>
        </div>
      </section>
      <ConceptNote />
    </>
  );
}
