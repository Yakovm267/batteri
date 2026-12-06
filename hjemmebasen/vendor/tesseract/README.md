# Tesseract.js (lagt lokalt)

Bruges kun af **Kalender fra billede** i Hjemmebasen (`kalender-import.js`).
Tekstgenkendelsen kører i brugerens browser, og billedet sendes aldrig til serveren.

| Fil | Kilde | Version | Licens |
|---|---|---|---|
| `tesseract.min.js`, `worker.min.js` | npm `tesseract.js` | 5.1.1 | Apache-2.0 (`LICENSE-tesseract.js.md`) |
| `core/tesseract-core-lstm.wasm.js`, `core/tesseract-core-simd-lstm.wasm.js` | npm `tesseract.js-core` | 5.1.1 | Apache-2.0 (`LICENSE-tesseract.js-core.txt`) |
| `lang/dan.traineddata.gz` | npm `@tesseract.js-data/dan` (`4.0.0_best_int`), som pakker Googles `tessdata_best` | 1.0.0 | Apache-2.0 (tessdata), MIT (npm-pakken) |

Hvorfor lokalt og ikke fra et CDN: Appens Content-Security-Policy tillader kun egne filer, og ingen tredjepart skal se, hvornår en organisation importerer.
CSP'en har fået `'wasm-unsafe-eval'` i `script-src`, fordi WebAssembly ellers ikke må starte. Det tillader ikke `eval()` af JavaScript.

Opdatering: hent de samme filer fra npm i en ny version, kør `npm test` og en import af et rigtigt skærmbillede.
