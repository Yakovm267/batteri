# Hjemmebasen v2 (prototype)

Åbn: https://yakovm267.github.io/batteri/hjemmebasen/?invitation=DEMO

- **Fire faner** efter projektgruppens skitser: Familiekompas, Hjemmebasen, Oplevelser & tilbud, Buddy netværk.
- **Profil, fuld kontrol:** pakker (Kun batteriet, Kun chat, Det vigtigste, Alt) eller hver del til og fra. Notifikationer pr. type og pr. familiemedlem, stille timer og diskret visning. "Hjælp nu" kan ikke slås fra.
- **Sted:** hjemkommunen er grundlaget. Er man væk hjemmefra (placering eller valgt kommune), kommer det nære først og hjemkommunen tydeligt bagefter.
- **Familiens batterier:** vilkårligt mange, hver kan skjules og have notifikation for sig.
- **Kalender fra billede (OCR):** uge- og månedskalendere læses på telefonen (Tesseract.js, dansk). Man tjekker hver linje i et skema og godkender til egen kalender (privat) eller til det offentlige program (udbyder).
- **Hjælpekatalog:** 76 tilbud med kilde og dato og veterankontakter i 98 kommuner fra BuddyChat v0.3 (`katalog.js`).
- **Live-rum for 2–7 personer:** https://yakovm267.github.io/batteri/hjemmebasen/?rum=HB-YM7K (eller "Live-demo" på forsiden, som laver et nyt rum med QR). Hver vælger en plads A–G og ser de andres batteri og "Jeg er OK"/"Ring til mig" live og kan skrive i fællesrummet eller privat. Telefonerne taler direkte sammen (WebRTC via Trystero 0.27, MIT, i `vendor/trystero`); offentlige Nostr-relæer bruges kun til at finde hinanden. Ingen server, intet gemmes uden for telefonerne. Virker bedst på samme wifi eller via én telefons hotspot.
- **Batteriet-printet** via Web Bluetooth (Bluefy på iPhone, Chrome på Android).

Personer, planer, opslag og aktiviteter er fiktive. Alt gemmes kun på telefonen.

Test af OCR-motoren: `node tests/kalender-import.test.js` og `node tests/titler.test.js`
