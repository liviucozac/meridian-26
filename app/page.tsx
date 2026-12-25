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
            <p className="lead">Consultanță financiară pentru grupuri de firme. Rapoarte, ședințe și răspunsuri, în același cont.</p>
          </HeroAsk>
        </main>
      </div>

      <section className="wrap block" id="firme">
        <h2>Toate firmele, <span className="nowrap">într-un</span> singur cont</h2>
        <p className="lead">Venituri, profit și credite, pe fiecare firmă sau la un loc.</p>
        <FirmsDemo />
      </section>

      <section className="wrap block after" id="bani">
        <h2>Banii din cont, cu o lună înainte</h2>
        <p className="lead">Încasări, plăți și ziua în care contul ar trece pe minus.</p>
        <CashDemo />
      </section>

      <section className="wine" id="sedinte">
        <div className="wrap block split">
          <div>
            <h2>Fiecare ședință, la minutul exact</h2>
            <p className="lead">Transcriere, rezumat și hotărâri.</p>
          </div>
          <MeetingDemo />
        </div>
      </section>

      <section className="wrap block" id="acces">
        <h2>Fiecare vede doar firmele lui</h2>
        <p className="lead">Acces separat pentru proprietar și contabil.</p>
        <AccessDemo />
      </section>

      <section className="wrap block routine">
        <h2>O lună cu Meridian 26</h2>
        <ol>
          <li><b>Până pe 5</b><p>Acte primite și verificate</p></li>
          <li><b>Până pe 10</b><p>Raportul lunar, în cont</p></li>
          <li><b>La mijlocul lunii</b><p>Ședința cu consultantul</p></li>
          <li><b>Oricând</b><p>Asistent și consultant</p></li>
        </ol>
      </section>

      <section className="wrap block after services">
        <div>
          <h2>Servicii</h2>
          <dl>
            <div><dt>Raport lunar</dt><dd>Pe fiecare firmă și pe tot grupul.</dd></div>
            <div><dt>Bani în cont</dt><dd>Încasări, plăți și previziuni.</dd></div>
            <div><dt>Credite</dt><dd>Oferte comparate și negociate cu banca.</dd></div>
            <div><dt>Buget</dt><dd>Plan anual, verificat lunar.</dd></div>
            <div><dt>Facturi întârziate</dt><dd>Notificări și termene de plată.</dd></div>
          </dl>
        </div>
        <div>
          <h2>Echipa ta</h2>
          <ul className="team">
            <li><span className="avatar">IV</span><p><b>{CONSULTANTS.ioana}</b><br />Consultant</p></li>
            <li><span className="avatar">MD</span><p><b>{CONSULTANTS.matei}</b><br />Analist financiar</p></li>
          </ul>
        </div>
      </section>

      <section className="wrap block after" id="intrebari">
        <h2>Întrebări frecvente</h2>
        <div className="faq">
          <details><summary>Îmi schimb contabilul?</summary><p>Nu. Lucrăm împreună cu el.</p></details>
          <details><summary>Cine vede cifrele mele?</summary><p>Doar persoanele aprobate de tine.</p></details>
          <details><summary>Se înregistrează ședințele?</summary><p>Numai cu acordul tuturor celor prezenți.</p></details>
          <details><summary>Merge și pentru o singură firmă?</summary><p>Da. Poți adăuga altele oricând.</p></details>
        </div>
      </section>

      <section className="closing">
        <div className="wrap">
          <h2>Cifrele firmei tale, la zi</h2>
          <Link className="btn orange" href="/login">Intră în cont</Link>
        </div>
      </section>
      <ConceptNote />
    </>
  );
}
