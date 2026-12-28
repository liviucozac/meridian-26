import { LangSwitch, Link } from "@/components/Lang";
import { AccessDemo } from "@/components/home/AccessDemo";
import { FirmsDemo } from "@/components/home/FirmsDemo";
import { HeroAsk } from "@/components/home/HeroAsk";
import { MeetingDemo } from "@/components/home/MeetingDemo";
import { ConceptNote } from "@/components/ConceptNote";
import { Logo } from "@/components/Logo";
import { Lever } from "@/components/Lever";
import { LoanDemo } from "@/components/home/LoanDemo";
import { CashDemo } from "@/components/home/CashDemo";
import { CONSULTANTS } from "@/lib/data";
import { translator, type Lang } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const t = translator((await params).lang as Lang);
  return (
    <>
      <div className="hero">
        <svg className="globe" viewBox="0 0 800 800" aria-hidden="true">
          {[60, 150, 240, 320, 380].map((rx) => <ellipse key={rx} cx="400" cy="400" rx={rx} ry="390" />)}
          {[130, 260, 400, 540, 670].map((y) => { const w = Math.sqrt(1 - ((y - 400) / 390) ** 2) * 380; return <line key={y} x1={400 - w} x2={400 + w} y1={y} y2={y} />; })}
          <path className="m26" d="M400 10a240 390 0 0 1 0 780" />
        </svg>
        <header className="site-nav wrap">
          <Link href="/" aria-label={t("Meridian 26, prima pagină")}><Logo /></Link>
          <nav aria-label={t("Pagina")}><a href="#firme">{t("Grup")}</a><a href="#bani">{t("Trezorerie")}</a><a href="#credit">{t("Finanțare")}</a><a href="#sedinte">{t("Ședințe")}</a><a href="#acces">{t("Acces")}</a><a href="#intrebari">{t("Întrebări")}</a></nav>
          <div className="nav-end"><LangSwitch /><Lever /><Link className="btn light" href="/login">{t("Intră în cont")}</Link></div>
        </header>
        <main className="wrap">
          <HeroAsk>
            <h1><span className="nowrap">{t("Întreabă-ți")}</span> {t("firma orice")}</h1>
            <p className="lead">{t("Consultanță financiară pentru grupuri de societăți. Raportare, trezorerie și finanțare, într-un singur cont.")}</p>
          </HeroAsk>
        </main>
      </div>

      <section className="wrap block" id="firme">
        <h2>{t("Raportare financiară la nivel de grup")}</h2>
        <p className="lead">{t("EBITDA, lichiditate și DSCR, pe societate sau agregat.")}</p>
        <FirmsDemo />
      </section>

      <section className="wrap block after" id="bani">
        <h2>{t("Previziune de trezorerie la 40 de zile")}</h2>
        <p className="lead">{t("Încasări și plăți scadente, cu semnalarea deficitului de numerar.")}</p>
        <CashDemo />
      </section>

      <section className="wrap block after" id="credit">
        <h2>{t("Capacitate de îndatorare")}</h2>
        <p className="lead">{t("Serviciul datoriei, costul finanțării și DSCR, înainte de contractare.")}</p>
        <LoanDemo />
      </section>

      <section className="band" id="sedinte">
        <div className="wrap block split">
          <div>
            <h2>{t("Procese-verbale indexate la minut")}</h2>
            <p className="lead">{t("Transcriere, sinteză și hotărâri.")}</p>
          </div>
          <MeetingDemo />
        </div>
      </section>

      <section className="wrap block" id="acces">
        <h2>{t("Drepturi de acces pe societate")}</h2>
        <p className="lead">{t("Roluri distincte pentru asociat și departamentul contabil.")}</p>
        <AccessDemo />
      </section>

      <section className="wrap block routine">
        <h2>{t("Calendar lunar de raportare")}</h2>
        <ol>
          <li><b>{t("Până pe 5")}</b><p>{t("Recepția și validarea documentelor")}</p></li>
          <li><b>{t("Până pe 10")}</b><p>{t("Raport de management")}</p></li>
          <li><b>{t("La mijlocul lunii")}</b><p>{t("Ședință de analiză")}</p></li>
          <li><b>{t("Permanent")}</b><p>{t("Asistent și consultant dedicat")}</p></li>
        </ol>
      </section>

      <section className="wrap block after services">
        <div>
          <h2>{t("Servicii")}</h2>
          <dl>
            <div><dt>{t("Raportare managerială")}</dt><dd>{t("Pe societate și la nivel de grup.")}</dd></div>
            <div><dt>{t("Trezorerie")}</dt><dd>{t("Previziuni de cash-flow și managementul lichidității.")}</dd></div>
            <div><dt>{t("Finanțare")}</dt><dd>{t("Structurare, analiză comparativă și negociere cu băncile.")}</dd></div>
            <div><dt>{t("Bugetare")}</dt><dd>{t("Buget anual și analiza lunară a abaterilor.")}</dd></div>
            <div><dt>{t("Creanțe")}</dt><dd>{t("Monitorizare, notificare și termene de plată.")}</dd></div>
          </dl>
        </div>
        <div>
          <h2>{t("Echipa dedicată")}</h2>
          <ul className="team">
            <li><span className="avatar">IV</span><p><b>{CONSULTANTS.ioana}</b><br />{t("Consultant senior")}</p></li>
            <li><span className="avatar">MD</span><p><b>{CONSULTANTS.matei}</b><br />{t("Analist financiar")}</p></li>
          </ul>
        </div>
      </section>

      <section className="wrap block after" id="intrebari">
        <h2>{t("Întrebări frecvente")}</h2>
        <div className="faq">
          <details><summary>{t("Este necesară schimbarea contabilului?")}</summary><p>{t("Nu. Colaborăm direct cu departamentul contabil.")}</p></details>
          <details><summary>{t("Cine are acces la datele financiare?")}</summary><p>{t("Exclusiv utilizatorii autorizați de client.")}</p></details>
          <details><summary>{t("Ședințele sunt înregistrate?")}</summary><p>{t("Numai cu acordul tuturor participanților.")}</p></details>
          <details><summary>{t("Serviciul este disponibil pentru o singură societate?")}</summary><p>{t("Da. Alte societăți pot fi adăugate ulterior.")}</p></details>
        </div>
      </section>

      <section className="closing">
        <div className="wrap">
          <h2>{t("Poziția financiară a grupului, actualizată")}</h2>
          <Link className="btn orange" href="/login">{t("Intră în cont")}</Link>
        </div>
      </section>
      <ConceptNote />
    </>
  );
}
