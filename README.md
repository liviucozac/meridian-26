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
| Imaginea din linkul de WhatsApp | `app/opengraph-image.png` |
| Calcule și praguri | `lib/finance.ts` |
| Întrebările pe care le înțelege asistentul | `lib/assistant.ts` |
| Nota de concept și linkul de WhatsApp | `lib/concept.ts` |
| Culori (temă deschisă și închisă), fonturi | `styles/base.css` |

## Ce e demo

- Asistentul nu folosește un model AI. Recunoaște subiectul și calculează răspunsul din `lib/data.ts`.
- Loginul nu verifică nimic pe un server. Nu pune date reale în proiect.
- Mesajul către consultant nu pleacă, iar ședințele nu au sunet.
