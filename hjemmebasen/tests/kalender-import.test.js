'use strict';
// Tests af kalender-import (public/kalender-import.js) uden browser.
// Fixturen er den rigtige OCR-tekst (Tesseract.js 5.1.1, dansk) fra et skærmbillede af en ugekalender
// for 19.-25. oktober 2026. Selve billedet ligger ikke i repoet, kun den læste tekst og dens placering.
// Kør: node tests/kalender-import.test.js

const assert = require('node:assert/strict');
const path = require('node:path');
const K = require(path.join(__dirname, '..', 'kalender-import.js'));
const fx = require('./fixtures/ugekalender-ocr.json');

let passed = 0;
const ok = (name) => { passed++; console.log('  ✓', name); };

try {
  // --- Tid ---
  assert.deepEqual([K.parseTime('10.00-14.00').start, K.parseTime('10.00-14.00').end], ['10:00', '14:00']);
  assert.equal(K.parseTime('10:00-12.00').end, '12:00');
  assert.equal(K.parseTime('kl. 9.30 - 12.00').start, '09:30');
  assert.equal(K.parseTime('12.00').end, null);
  assert.equal(K.parseTime('13.00-15.').uncertain, true);
  assert.equal(K.parseTime('Uge 43'), null);
  assert.equal(K.parseTime('25.99-26.00'), null);
  ok('tidspunkter læses: "10.00-14.00", "10:00", "kl. 9.30", enkeltstående og afkortede');

  // --- Oprydning af OCR-støj fra logoer ---
  assert.equal(K.cleanLine('Drop in Café på             %'), 'Drop in Café på');
  assert.equal(K.cleanLine('Safe Zone - Crossfit   $ | 80LDATER'), 'Safe Zone - Crossfit');
  assert.equal(K.cleanLine('Veteranhjemmet e'), 'Veteranhjemmet');
  ok('logo-støj til højre i en celle skæres fra');

  // --- Ugedage og måneder med OCR-fejl ---
  assert.equal(K.dayIndexOf('Mandag'), 0);
  assert.equal(K.dayIndexOf('Lordag'), 5);
  assert.equal(K.dayIndexOf('Tirsdaq'), 1);
  assert.equal(K.dayIndexOf('man'), -1);
  assert.equal(K.monthIndexOf('OKTOBER'), 9);
  ok('ugedage og måneder genkendes, også med én fejl i ordet');

  // --- Layout fra rigtig OCR ---
  const layout = K.detectLayout(fx.words, fx.width, fx.height);
  assert.ok(layout, 'layout fundet');
  assert.equal(layout.columns.length, 7);
  assert.deepEqual(layout.dayNumbers, [19, 20, 21, 22, 23, 24, 25]);
  assert.equal(layout.month, 9);
  ok('7 kolonner fundet, også søndag, hvis overskrift er dækket af grafik');

  // --- Uge ---
  const ws = K.guessWeekStart({ dayNumbers: layout.dayNumbers, month: layout.month, year: layout.year, today: new Date(2026, 9, 31) });
  assert.equal(ws.getFullYear(), 2026); assert.equal(ws.getMonth(), 9); assert.equal(ws.getDate(), 19);
  const ws2 = K.guessWeekStart({ dayNumbers: [null, 20, 21, null, 23], month: null, year: null, today: new Date(2026, 9, 31) });
  assert.equal(ws2.getDate(), 19);
  assert.equal(K.guessWeekStart({ dayNumbers: [], today: new Date(2026, 9, 31) }), null);
  ok('ugen findes ud fra dagnumre og måned (mandag 19. oktober 2026)');

  // --- Hele kalenderen ---
  // Overstregning simuleres her for linjen med "Dokk1" (i browseren måles røde pixels i billedet)
  const all = [];
  for (const col of fx.columns) {
    const struckLine = col.lines.find((l) => /dokk1/i.test(l.text));
    const redRatio = (b) => (struckLine && b.y0 <= struckLine.y0 && b.y1 >= struckLine.y1 ? 0.09 : 0);
    const r = K.parseColumn(col.lines, { dayIndex: col.dayIndex, redRatio });
    all.push(...r.entries);
  }
  const got = all.filter((e) => !e.struck).map((e) => `${e.dayIndex} ${e.start}-${e.end || ''} ${e.title}`);
  const expected = [
    '0 10:00-14:00 Drop in Café på Veteranhjemmet',
    '0 13:00-14:00 Mollerup Golf Klub',
    '0 16:00-19:00 Havkajak',
    '1 09:30-12:00 NADA øreakupunktur',
    '1 10:00-14:00 Drop in Café på Veteranhjemmet',
    '1 10:15-14:00 Økonomisk rådgivning v. Tore',
    '1 10:30-12:00 Safe Zone - Crossfit',
    '1 18:00-20:00 Fællesspisning på Veteranhjemmet',
    '2 10:00-14:00 Drop in Café på Veteranhjemmet',
    '2 14:00-16:00 Maler- og skulpturhold på Veteranhjemmet',
    '3 10:00-14:00 Drop in Café på Veteranhjemmet',
    '3 10:00-12:00 Veterankassen',
    '3 12:00- Helles hjemmebagte boller',
    '3 12:00-14:00 Vinterbadning',
    '4 09:30-12:00 NADA øreakupunktur',
    '4 10:00-14:00 Drop in Café på Veteranhjemmet',
    '4 16:30-18:00 Boksning som forandringskraft',
  ];
  assert.deepEqual(got, expected);
  ok('alle 17 aktiviteter i den rigtige kalender læses med dag, tid og titel');

  const struck = all.filter((e) => e.struck);
  assert.equal(struck.length, 1);
  assert.equal(struck[0].dayIndex, 1); assert.equal(struck[0].start, '13:00');
  ok('den overstregede aktivitet (tirsdag 13.00) markeres og fravælges');

  const box = all.find((e) => e.title === 'Boksning som forandringskraft');
  assert.equal(box.place, 'Elkjærvej 2P, Åbyhøj');
  ok('adresse i cellen bliver til sted ("Elkjærvej 2P, Åbyhøj")');

  // --- Overstregning måles på pixels ---
  const red = K.makeRedRatio((x, y) => (Math.abs(x - y) < 3 ? [220, 20, 30] : [240, 240, 235]), 1);
  const leaf = K.makeRedRatio(() => [232, 110, 40], 1);
  assert.ok(red({ x0: 0, y0: 0, x1: 100, y1: 100 }) > 0.012);
  assert.equal(leaf({ x0: 0, y0: 0, x1: 50, y1: 50 }), 0);
  ok('rødt kryds tælles, orange efterårsblade gør ikke');

  // --- Til serveren ---
  const items = K.toActivities([{ dayIndex: 3, start: '12:00', end: null, title: 'Vinterbadning', place: '' }], new Date(2026, 9, 19),
    { region: 'midtjylland', city: 'Aarhus', place: 'Veteranhjemmet', audiences: ['veteran'], visibility: 'public' });
  const d = new Date(items[0].startsAt);
  assert.equal(d.getDate(), 22); assert.equal(d.getHours(), 12);
  assert.equal(items[0].place, 'Veteranhjemmet'); assert.equal(items[0].endsAt, null);
  ok('forslag bliver til aktiviteter med lokal dato og tid (torsdag 22.10 kl. 12)');

  console.log(`\n  ${passed} tests af kalender-import bestået\n`);
} catch (err) {
  console.error('\n  ✗ FEJL:', err.message);
  console.error(err);
  process.exit(1);
}
