# Meridian 26

Concept de portal pentru clienții unei firme de consultanță financiară.
Firma, oamenii și cifrele sunt inventate. Realizat de LCDev - Liviu Cozac Devs.

## Pornire

    npm install
    npm run dev

Apoi deschide http://localhost:3000. Pe pagina de login alegi un cont și apeși pe mesajul cu codul.

## Ce modifici și unde

| Ce | Unde |
| --- | --- |
| Firme, cifre, facturi, plăți, documente | `lib/data.ts` |
| Ședințe, consultanți | `lib/meetings.ts` |
| Cum se mută datele odată cu ziua de azi | `lib/calendar.ts` |
| Dobânda din simulatorul de credit | `INTEREST` din `lib/finance.ts` |
| Textele în engleză | `lib/en.ts` |
| Imaginea din linkul de WhatsApp, pe limbi | `public/link-ro.png`, `public/link-en.png` |
| Calcule și praguri | `lib/finance.ts` |
| Întrebările pe care le înțelege asistentul | `lib/assistant.ts` |
| Nota de concept și linkul de WhatsApp | `lib/concept.ts` |
| Culorile pentru zi și noapte, maneta de lumină | `lib/light.ts` |
| Fonturi, stiluri de bază | `styles/base.css` |

## Limbi

Româna e la `/ro`, engleza la `/en`. O adresă fără limbă o alege singură: întâi `?lang=` din link (așa vine din portofoliu),
apoi ultima alegere a vizitatorului, apoi limba dispozitivului.

Textele din cod sunt în română. `lib/en.ts` are engleza pentru fiecare, iar un text nou are nevoie de un rând acolo,
altfel apare în română și pe pagina în engleză. Cifrele și datele se scriu cu `t.money`, `t.day` și celelalte din `lib/i18n.ts`.

## Ce e demo

- Asistentul nu folosește un model AI. Recunoaște subiectul și calculează răspunsul din `lib/data.ts`.
- Loginul nu verifică nimic pe un server. Nu pune date reale în proiect.
- Mesajul către consultant nu pleacă, iar ședințele nu au sunet.
