import Link from "next/link";
import { AccessDemo } from "@/components/home/AccessDemo";
import { FirmsDemo } from "@/components/home/FirmsDemo";
import { HeroAsk } from "@/components/home/HeroAsk";
import { MeetingDemo } from "@/components/home/MeetingDemo";
import { ConceptNote } from "@/components/ConceptNote";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LoanDemo } from "@/components/home/LoanDemo";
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
          <nav aria-label="Pagina"><a href="#firme">Grup</a><a href="#bani">Trezorerie</a><a href="#credit">Finanțare</a><a href="#sedinte">Ședințe</a><a href="#acces">Acces</a><a href="#intrebari">Întrebări</a></nav>
          <div className="nav-end"><ThemeToggle /><Link className="btn light" href="/login">Intră în cont</Link></div>
        </header>
        <main className="wrap">
          <HeroAsk>
            <h1><span className="nowrap">Întreabă-ți</span> firma orice</h1>
            <p className="lead">Consultanță financiară pentru grupuri de societăți. Raportare, trezorerie și finanțare, într-un singur cont.</p>
          </HeroAsk>
        </main>
      </div>

      <section className="wrap block" id="firme">
        <h2>Raportare financiară la nivel de grup</h2>
        <p className="lead">EBITDA, lichiditate și DSCR, pe societate sau agregat.</p>
        <FirmsDemo />
      </section>

      <section className="wrap block after" id="bani">
        <h2>Previziune de trezorerie la 40 de zile</h2>
        <p className="lead">Încasări și plăți scadente, cu semnalarea deficitului de numerar.</p>
        <CashDemo />
      </section>

      <section className="wrap block after" id="credit">
        <h2>Capacitate de îndatorare</h2>
        <p className="lead">Serviciul datoriei, costul finanțării și DSCR, înainte de contractare.</p>
        <LoanDemo />
      </section>

      <section className="band" id="sedinte">
        <div className="wrap block split">
          <div>
            <h2>Procese-verbale indexate la minut</h2>
            <p className="lead">Transcriere, sinteză și hotărâri.</p>
          </div>
          <MeetingDemo />
        </div>
      </section>

      <section className="wrap block" id="acces">
        <h2>Drepturi de acces pe societate</h2>
        <p className="lead">Roluri distincte pentru asociat și departamentul contabil.</p>
        <AccessDemo />
      </section>

      <section className="wrap block routine">
        <h2>Calendar lunar de raportare</h2>
        <ol>
          <li><b>Până pe 5</b><p>Recepția și validarea documentelor</p></li>
          <li><b>Până pe 10</b><p>Raport de management</p></li>
          <li><b>La mijlocul lunii</b><p>Ședință de analiză</p></li>
          <li><b>Permanent</b><p>Asistent și consultant dedicat</p></li>
        </ol>
      </section>

      <section className="wrap block after services">
        <div>
          <h2>Servicii</h2>
          <dl>
            <div><dt>Raportare managerială</dt><dd>Pe societate și la nivel de grup.</dd></div>
            <div><dt>Trezorerie</dt><dd>Previziuni de cash-flow și managementul lichidității.</dd></div>
            <div><dt>Finanțare</dt><dd>Structurare, analiză comparativă și negociere cu băncile.</dd></div>
            <div><dt>Bugetare</dt><dd>Buget anual și analiza lunară a abaterilor.</dd></div>
            <div><dt>Creanțe</dt><dd>Monitorizare, notificare și termene de plată.</dd></div>
          </dl>
        </div>
        <div>
          <h2>Echipa dedicată</h2>
          <ul className="team">
            <li><span className="avatar">IV</span><p><b>{CONSULTANTS.ioana}</b><br />Consultant senior</p></li>
            <li><span className="avatar">MD</span><p><b>{CONSULTANTS.matei}</b><br />Analist financiar</p></li>
          </ul>
        </div>
      </section>

      <section className="wrap block after" id="intrebari">
        <h2>Întrebări frecvente</h2>
        <div className="faq">
          <details><summary>Este necesară schimbarea contabilului?</summary><p>Nu. Colaborăm direct cu departamentul contabil.</p></details>
          <details><summary>Cine are acces la datele financiare?</summary><p>Exclusiv utilizatorii autorizați de client.</p></details>
          <details><summary>Ședințele sunt înregistrate?</summary><p>Numai cu acordul tuturor participanților.</p></details>
          <details><summary>Serviciul este disponibil pentru o singură societate?</summary><p>Da. Alte societăți pot fi adăugate ulterior.</p></details>
        </div>
      </section>

      <section className="closing">
        <div className="wrap">
          <h2>Poziția financiară a grupului, actualizată</h2>
          <Link className="btn orange" href="/login">Intră în cont</Link>
        </div>
      </section>
      <ConceptNote />
    </>
  );
}
