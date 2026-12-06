'use strict';
// Tests af efterbehandlingen af OCR-titler og tider (kalender-import.js). Kør: node tests/titler.test.js
const assert = require('node:assert/strict');
const K = require(require('node:path').join(__dirname, '..', 'kalender-import.js'));
let n = 0; const ok = (t) => { n++; console.log('  ✓', t); };
try {
  assert.deepEqual(K.tidyTitle('NADA øreakupunktur OBS. tidspunkt er ændret i dag'), { title: 'NADA øreakupunktur', note: 'OBS. tidspunkt er ændret i dag' });
  assert.equal(K.tidyTitle('Safe Zone - Crossfit $ | SOLDATER').title, 'Safe Zone - Crossfit');
  assert.equal(K.tidyTitle('Boksning som forandringskraft REC').title, 'Boksning som forandringskraft');
  assert.equal(K.tidyTitle('Pårørendegruppe:').title, 'Pårørendegruppe');
  assert.equal(K.tidyTitle('Kulturklubben: Absalons Hemmelighed').title, 'Kulturklubben: Absalons Hemmelighed');
  ok('logostøj og "OBS …" fjernes fra titlen, OBS gemmes som note');
  const dict = { 'Økonomisk rådgivning v. Tore': 3, 'Helles hjemmebagte boller': 4, 'Drop in Café på Veteranhjemmet': 9 };
  const r = K.correctTitles([{ title: 'Økonomisk rådgivning v. føre' }, { title: 'Helles hjemmebagte bol' }, { title: 'Drop in Café på' }, { title: 'Maler- og skulpturhold på Veteranhjemmet' }], { dict, known: new Set(['taler', 'åben']) });
  assert.deepEqual(r.map((x) => x.title), ['Økonomisk rådgivning v. Tore', 'Helles hjemmebagte boller', 'Drop in Café på Veteranhjemmet', 'Maler- og skulpturhold på Veteranhjemmet']);
  assert.equal(r[0].fixedFrom, 'Økonomisk rådgivning v. føre');
  ok('lært ordbog retter læsefejl og afkortede titler, men rører ikke rigtige ord ("Maler" bliver ikke til "Taler")');
  assert.equal(K.correctTitles([{ title: 'Aben Borgerservice' }], { known: new Set(['åben', 'borgerservice']) })[0].title, 'Åben Borgerservice');
  ok('tabte danske tegn rettes ("Aben" → "Åben")');
  const c = K.correctTitles([{ title: 'Drop in Café på eteranhjemmet' }, { title: 'Drop in Café på Veteranhjemmet' }, { title: 'Drop in Café på Veteranhjemmet' }]);
  assert.ok(c.every((x) => x.title === 'Drop in Café på Veteranhjemmet'));
  ok('samme titel læst flere gange i billedet retter hinanden');
  const p = (s) => { const t = K.parseTime(s); return t.start + '-' + (t.end || ''); };
  assert.equal(p('14-00-16.00'), '14:00-16:00');
  assert.equal(K.parseTime('Kl. 12').start, '12:00');
  ok('tastefejl "14-00-16.00" og "Kl. 12" forstås');
  assert.equal(K.dayIndexOf('Torsdag'), 3); assert.equal(K.dayIndexOf('Tirsdag'), 1);
  ok('"Torsdag" forveksles ikke med "Tirsdag"');
  console.log(`\n  ${n} tests af titler og tider bestået\n`);
} catch (e) { console.error('\n  ✗ FEJL:', e.message); process.exit(1); }
