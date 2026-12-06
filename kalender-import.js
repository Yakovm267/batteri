'use strict';
// Kalender-import: læser et billede af en ugekalender og foreslår aktiviteter til ugens program.
// Spec: docs/moduler/10-organisationer-og-overblik.md (afsnittet "Importér ugekalender fra billede")
//
// Delt i to:
//  1. Rene funktioner (layout, tid, parsing), som også køres af testene i Node.
//  2. runImport() i browseren, som bruger Tesseract.js (lagt lokalt i /vendor/tesseract).
//     Billedet forlader aldrig brugerens enhed. Kun de godkendte aktiviteter sendes til serveren.
//
// Resultatet er altid et FORSLAG. Redaktøren ser og retter hver linje, før noget udgives.

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BCKalender = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const DAY_NAMES = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
  const DAY_VARIANTS = [
    ['mandag'], ['tirsdag'], ['onsdag'], ['torsdag'], ['fredag'],
    ['lørdag', 'lordag', 'loerdag'], ['søndag', 'sondag', 'soendag'],
  ];
  const MONTHS = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
  const LETTER = /[a-zæøåéü]/i;

  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-zæøåéü0-9]/g, '');

  function lev(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 9;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  // Hvilken ugedag er dette ord? (tåler én OCR-fejl i ord på 6+ bogstaver)
  function dayIndexOf(word) {
    const w = norm(word);
    if (w.length < 5) return -1;
    // Præcist match først: "torsdag" er kun ét bogstav fra "tirsdag"
    for (let i = 0; i < 7; i++) if (DAY_VARIANTS[i].includes(w)) return i;
    if (w.length < 6) return -1;
    let best = -1, bestD = 2;
    for (let i = 0; i < 7; i++) for (const v of DAY_VARIANTS[i]) { const d = lev(w, v); if (d < bestD) { bestD = d; best = i; } }
    return bestD <= 1 ? best : -1;
  }

  function monthIndexOf(word) {
    const w = norm(word);
    if (w.length < 3) return -1;
    for (let i = 0; i < 12; i++) {
      if (w === MONTHS[i]) return i;
      if (w.length >= 5 && lev(w, MONTHS[i]) <= 1) return i;
    }
    return -1;
  }

  // ---------- 1. Layout: find ugedagenes kolonner ----------
  // words: [{ text, x0, y0, x1, y1, conf }] i billedets pixels.
  function detectLayout(words, imgW, imgH) {
    const heads = [];
    for (const w of words) {
      const i = dayIndexOf(w.text);
      if (i < 0) continue;
      if (w.y0 > imgH * 0.6) continue; // overskrifter står i den øverste del
      const h = w.y1 - w.y0;
      const prev = heads[i];
      if (!prev || h > prev.y1 - prev.y0) heads[i] = w;
    }
    const found = heads.map((h, i) => (h ? i : -1)).filter((i) => i >= 0);
    if (found.length < 2) return null;

    // Lineær tilpasning: centrum = a + i * step (robust over for en manglende overskrift)
    const pts = found.map((i) => [i, (heads[i].x0 + heads[i].x1) / 2]);
    const n = pts.length;
    const mx = pts.reduce((s, p) => s + p[0], 0) / n;
    const my = pts.reduce((s, p) => s + p[1], 0) / n;
    let num = 0, den = 0;
    for (const [x, y] of pts) { num += (x - mx) * (y - my); den += (x - mx) ** 2; }
    const step = num / den;
    if (!(step > 20)) return null;
    const a = my - step * mx;
    const headerBottom = Math.max(...found.map((i) => heads[i].y1));
    const headerHeight = Math.max(...found.map((i) => heads[i].y1 - heads[i].y0));

    // Hvor mange dage viser kalenderen? Mindst til sidste fundne, og så længe kolonnen er inden for billedet
    let days = found[found.length - 1] + 1;
    while (days < 7 && a + step * days + step * 0.3 < imgW) days++;

    // Dagnumre (fx "19") lige under overskrifterne
    const dayNumbers = new Array(days).fill(null);
    for (const w of words) {
      const t = String(w.text).replace(/[^\d]/g, '');
      if (!/^\d{1,2}$/.test(t) || String(w.text).trim().length > 3) continue;
      const v = Number(t);
      if (v < 1 || v > 31) continue;
      if (w.y0 < headerBottom - headerHeight * 0.2 || w.y0 > headerBottom + headerHeight * 2.5) continue;
      const cx = (w.x0 + w.x1) / 2;
      // Dagnummeret står typisk helt ude i cellens venstre hjørne
      let i = Math.floor((cx - a + step / 2) / step);
      if (i === -1 && cx > a - step * 0.65) i = 0;
      if (i < 0 || i >= days) continue;
      if (cx > a + step * i - step * 0.15) continue; // dagnummeret står i cellens venstre side, ikke midt i teksten
      if (dayNumbers[i] === null || w.y0 < dayNumbers[i].y0) dayNumbers[i] = { value: v, x0: w.x0, y0: w.y0, x1: w.x1, y1: w.y1 };
    }
    const nb = dayNumbers.filter(Boolean).map((d) => d.y1).sort((x, y) => x - y);
    // Median, så ét fejllæst tal længere nede ikke skærer de øverste aktiviteter væk
    const numsBottom = Math.max(headerBottom, nb.length ? nb[Math.floor((nb.length - 1) / 2)] : headerBottom);
    const top = Math.round(numsBottom + 6);

    // Kolonner: brug dagnummerets venstre kant, hvis vi har den (teksten starter dér), ellers centrum - step/2
    const lefts = [];
    for (let i = 0; i < days; i++) {
      const c = a + step * i;
      const dn = dayNumbers[i];
      // Tekst kan starte lidt til venstre for dagnummeret, så vi giver luft, men aldrig ud over cellens kant
      lefts[i] = dn && dn.x0 > c - step * 0.6 && dn.x0 < c ? Math.max(c - step / 2 + step * 0.005, dn.x0 - step * 0.075) : c - step / 2 + step * 0.01;
    }
    const columns = [];
    for (let i = 0; i < days; i++) {
      const left = Math.max(0, Math.round(lefts[i]));
      const right = Math.min(imgW, Math.round(i + 1 < days ? lefts[i + 1] - step * 0.02 : lefts[i] + step));
      if (right - left < 20) continue;
      columns.push({ dayIndex: i, left, top, width: right - left, height: Math.max(1, imgH - top) });
    }

    // Måned og år fra titlen (fx "19. - 25. OKTOBER 2026")
    let month = null, year = null;
    for (const w of words) {
      if (w.y0 > headerBottom) continue;
      const mi = monthIndexOf(w.text);
      if (mi >= 0 && month === null) month = mi;
      const y = String(w.text).match(/^(20\d{2})$/);
      if (y && year === null) year = Number(y[1]);
    }
    return { step, columns, dayNumbers: dayNumbers.map((d) => (d ? d.value : null)), month, year, top, angle: headAngle(found.map((i) => heads[i])) };
  }

  // Hældning (grader) af en række overskrifter: bruges til at rette et skævt foto op
  function headAngle(ws) {
    if (ws.length < 3) return 0;
    const pts = ws.map((w) => [(w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2]);
    const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
    let num = 0, den = 0; for (const [x, y] of pts) { num += (x - mx) * (y - my); den += (x - mx) ** 2; }
    return den ? Math.atan(num / den) * 180 / Math.PI : 0;
  }

  // ---------- 2. Hvilken uge? ----------
  // Find den mandag tættest på i dag, som passer med dagnumrene (og måned/år, hvis de blev læst)
  function guessWeekStart({ dayNumbers = [], month = null, year = null, today = new Date() }) {
    const known = dayNumbers.map((v, i) => [i, v]).filter(([, v]) => v !== null);
    if (!known.length) return null;
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const dow = (base.getDay() + 6) % 7;
    const thisMonday = new Date(base.getFullYear(), base.getMonth(), base.getDate() - dow);
    let best = null;
    for (let k = -30; k <= 30; k++) {
      const mon = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() + 7 * k);
      let matches = 0;
      for (const [i, v] of known) {
        const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
        if (d.getDate() === v) matches++;
      }
      if (matches < Math.max(1, known.length - 1)) continue; // tål én fejllæst dag
      const days = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i));
      if (month !== null && !days.some((d) => d.getMonth() === month)) continue;
      if (year !== null && !days.some((d) => d.getFullYear() === year)) continue;
      const score = matches * 100 - Math.abs(k);
      if (!best || score > best.score) best = { score, mon };
    }
    return best ? best.mon : null;
  }

  // ---------- 3. Tid ----------
  const RANGE = /(?:kl\.?\s*)?(\d{1,2})\s*[.:,]\s*(\d{2})\s*(?:-|–|—|til)\s*(\d{1,2})(?:\s*[.:,]\s*(\d{2}))?/i;
  const SINGLE = /(?:^|\s|kl\.?\s*)(\d{1,2})\s*[.:,]\s*(\d{2})(?=\s|$|[^\d])/i;
  const pad = (n) => String(n).padStart(2, '0');

  function parseTime(text) {
    const s = String(text).replace(/\b(\d{1,2})-(\d{2})\s*-\s*(\d{1,2}[.:,]\d{2})/, '$1.$2-$3');
    let m = s.match(RANGE);
    if (m) {
      const sh = +m[1], sm = +m[2], eh = +m[3], em = m[4] !== undefined ? +m[4] : 0;
      if (sh > 23 || sm > 59) return null;
      const out = { start: `${pad(sh)}:${pad(sm)}`, end: null, index: m.index, length: m[0].length, uncertain: m[4] === undefined };
      if (eh <= 23 && em <= 59 && eh * 60 + em > sh * 60 + sm) out.end = `${pad(eh)}:${pad(em)}`;
      else out.uncertain = true;
      return out;
    }
    const kl = s.match(/\bk[lI1|]\.?\s*(\d{1,2})(?:\s*[.:,]\s*(\d{2}))?(?![\d.:,])/i);
    if (kl && !SINGLE.test(s)) {
      const h = +kl[1], mi = kl[2] !== undefined ? +kl[2] : 0;
      if (h <= 23 && mi <= 59) return { start: `${pad(h)}:${pad(mi)}`, end: null, index: kl.index, length: kl[0].length, uncertain: kl[2] === undefined };
    }
    m = s.match(SINGLE);
    if (m) {
      const h = +m[1], mi = +m[2];
      if (h > 23 || mi > 59) return null;
      const idx = m.index + m[0].indexOf(m[1]);
      return { start: `${pad(h)}:${pad(mi)}`, end: null, index: idx, length: m[0].length - m[0].indexOf(m[1]), uncertain: false };
    }
    return null;
  }

  // Et tabt førsteciffer giver umulige tider: "00.00-14.00" var "10.00-14.00", "08.00-20.00" var "18.00-20.00"
  function fixHour(t) {
    if (!t || !t.start) return t;
    const h = +t.start.slice(0, 2), m = t.start.slice(3), eh = t.end ? +t.end.slice(0, 2) : null;
    const plus = h + 10;
    if (plus > 23) return t;
    if ((h <= 5 && (eh === null || plus < eh || (plus === eh && t.end.slice(3) > m))) || (eh !== null && h <= 9 && eh - h > 9 && plus < eh)) {
      t.start = `${pad(plus)}:${m}`; t.uncertain = true; t.fixedHour = true;
    }
    return t;
  }

  // ---------- 4. Ryd en OCR-linje ----------
  // Logoer til højre i en celle står med stor afstand; den del skæres fra.
  function cleanLine(text) {
    let s = String(text || '').replace(/[‘’`´]/g, "'").replace(/[“”„]/g, '"');
    s = s.split(/\s{3,}|\t/)[0];
    let toks = s.trim().split(/\s+/).filter(Boolean);
    const junk = (t) => !/[0-9a-zæøåé]/i.test(t) || (t.length === 1 && !/^[0-9iIå&]$/.test(t));
    while (toks.length && junk(toks[toks.length - 1])) toks.pop();
    while (toks.length && junk(toks[0])) toks.shift();
    return toks.join(' ').replace(/^[|\]\[(){}«»"']+|[|\]\[(){}«»"']+$/g, '').trim();
  }

  const letters = (s) => (String(s).match(/[a-zæøåé]/gi) || []).length;
  const looksLikePlace = (s) =>
    /\d+\s*[a-z]?\s*,/i.test(s) || /\b\S*(vej|gade|allé|alle|plads|stræde|torv|park|havn)\b\s*\d/i.test(s) || /^(sted|adresse)\s*:/i.test(s);

  // ---------- 5. Gør en kolonnes linjer til aktiviteter ----------
  // lines: [{ text, conf, x0, y0, x1, y1 }] sorteret ovenfra. redRatio(bbox) er valgfri (overstregning).
  function parseColumn(lines, { dayIndex = 0, redRatio = null } = {}) {
    const entries = [];
    const ignored = [];
    const hs = lines.map((l) => l.y1 - l.y0).filter((h) => h > 0).sort((x, y) => x - y);
    const lineH = hs.length ? hs[Math.floor(hs.length / 2)] : 20;
    let pending = [];

    const flushIgnored = () => { for (const p of pending) ignored.push({ dayIndex, text: p.text }); pending = []; };

    for (const raw of lines) {
      const text = cleanLine(raw.text);
      if (!text) continue;
      if (/^\d{1,2}$/.test(text) && !entries.length && !pending.length) continue; // dagnummer
      const t = parseTime(text);
      const prev = pending[pending.length - 1];
      if (prev && raw.y0 - prev.y1 > lineH * 2.2) flushIgnored(); // stort mellemrum: ny celle-blok

      if (!t) {
        if (letters(text) < 3) continue; // støj
        pending.push({ text, conf: raw.conf, x0: raw.x0, y0: raw.y0, x1: raw.x1, y1: raw.y1 });
        continue;
      }
      // Tekst før tidspunktet på samme linje hører til titlen
      const before = cleanLine(text.slice(0, t.index));
      if (letters(before) >= 3) pending.push({ text: before, conf: raw.conf, x0: raw.x0, y0: raw.y0, x1: raw.x1, y1: raw.y1 });
      if (!pending.length) {
        const last = entries[entries.length - 1];
        // "OBS. Rykket til 12.30" efterfulgt af "12.30-14.00": samme aktivitet, nu med sluttid
        if (last && last.start === t.start && !last.end && t.end) { last.end = t.end; continue; }
        ignored.push({ dayIndex, text }); continue;
      }

      const titleParts = [];
      const placeParts = [];
      for (const p of pending) (looksLikePlace(p.text) && titleParts.length ? placeParts : titleParts).push(p.text);
      const all = [...pending, raw];
      const bbox = {
        x0: Math.min(...all.map((p) => p.x0)), y0: Math.min(...all.map((p) => p.y0)),
        x1: Math.max(...all.map((p) => p.x1)), y1: Math.max(...all.map((p) => p.y1)),
      };
      const confs = all.map((p) => p.conf).filter((c) => typeof c === 'number');
      const conf = confs.length ? Math.round(confs.reduce((s, c) => s + c, 0) / confs.length) : null;
      // Et rødt kryds over én aktivitet må ikke tage den næste med: overstregede linjer skilles fra,
      // når tidslinjen og mindst én titellinje ikke er overstreget.
      if (redRatio && pending.length > 1 && redRatio(raw) <= 0.012) {
        const red = pending.map((p) => redRatio(p) > 0.012);
        if (red.some(Boolean) && red.some((x) => !x)) {
          const sp = pending.filter((p, k) => red[k]), keep = pending.filter((p, k) => !red[k]);
          const st = sp.map((p) => p.text).join(' ').replace(/\s+/g, ' ');
          const tt = parseTime(st);
          entries.push({ dayIndex, title: cleanLine(tt ? st.slice(0, tt.index) : st).slice(0, 80) || st.slice(0, 80), place: '', start: tt ? tt.start : null, end: tt ? tt.end : null, conf: null, struck: true, uncertain: true,
            bbox: { x0: Math.min(...sp.map((p) => p.x0)), y0: Math.min(...sp.map((p) => p.y0)), x1: Math.max(...sp.map((p) => p.x1)), y1: Math.max(...sp.map((p) => p.y1)) } });
          pending = keep; titleParts.length = 0; placeParts.length = 0;
          for (const p of pending) (looksLikePlace(p.text) && titleParts.length ? placeParts : titleParts).push(p.text);
          all.length = 0; all.push(...pending, raw);
          Object.assign(bbox, { x0: Math.min(...all.map((p) => p.x0)), y0: Math.min(...all.map((p) => p.y0)), x1: Math.max(...all.map((p) => p.x1)), y1: Math.max(...all.map((p) => p.y1)) });
        }
      }
      const title = titleParts.join(' ').replace(/\s+/g, ' ').slice(0, 80);
      const ratio = redRatio ? redRatio(bbox) : 0;
      fixHour(t);
      entries.push({
        dayIndex,
        title,
        place: placeParts.join(', ').slice(0, 120),
        start: t.start,
        end: t.end,
        conf,
        struck: ratio > 0.012,
        uncertain: t.uncertain || (conf !== null && conf < 65) || title.length < 4,
        bbox,
      });
      pending = [];
    }
    flushIgnored();
    for (const e of entries) markNotice(e);
    return { entries, ignored };
  }

  // Ændringer ("OBS", "rykket") og aflysninger ("lukket", "holder pause") genkendes på ordene.
  const CHANGE = /\b(obs|ændret|ændring|rykket|flyttet)\b/i;
  const CANCEL = /\b(lukket|aflyst|pause|juleferie|ferie|udgår|udsat)\b/i;
  function markNotice(e) {
    if (CANCEL.test(e.title)) { e.notice = 'aflysning'; e.uncertain = true; }
    else if (CHANGE.test(e.title)) { e.notice = 'ændring'; e.uncertain = true; if (e.struck) e.struck = false; }
    return e;
  }

  // ---------- 5a. Titler: rydning, konsensus i billedet og lært ordbog ----------
  const LOGO = /^(soldater|projekt|frojekt|recovery|bulls|rec|recover|veteranindsatsen|soldaterprojekt)$/i;
  const nrm = (t) => String(t || '').toLowerCase().replace(/[^a-zæøåéü0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  function levFull(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  }
  const sim = (a, b) => { a = nrm(a); b = nrm(b); const L = Math.max(a.length, b.length); return L ? 1 - levFull(a, b) / L : 1; };

  // Ryd én titel: logoord, støj før/efter, kolon til sidst. "OBS …" flyttes til en note.
  function tidyTitle(title) {
    let t = String(title || '').replace(/\s+/g, ' ').trim(), note = '';
    const obs = t.match(/\s*[,.]?\s*\b(OBS\b.*)$/i);
    if (obs && obs.index > 3) { note = obs[1].replace(/[\s.,:;]+$/, ''); t = t.slice(0, obs.index); }
    t = t.replace(/\s+[—–]\s*\S*$/, '');                              // "Havkajak — Aamus" (logo-tekst efter tankestreg)
    let toks = t.split(' ');
    while (toks.length > 1 && (/[|\]\[;{}]/.test(toks[0]) || /^[^a-zæøåé0-9]+$/i.test(toks[0]) || (/:$/.test(toks[0]) && toks[0].length <= 6 && !/^[A-ZÆØÅ][a-zæøå]{3,}:$/.test(toks[0])))) toks.shift();
    while (toks.length > 1) {
      const last = toks[toks.length - 1], bare = last.replace(/[^a-zæøåé0-9]/gi, '');
      if (LOGO.test(bare) || /[|$€%]/.test(last) || (bare.length <= 2 && !/^(i|på|og|v|til|3d)$/i.test(bare)) || (!/[aeiouyæøå]/i.test(bare) && bare.length <= 4 && !/\d/.test(bare))) toks.pop(); else break;
    }
    t = toks.join(' ').replace(/[:;,\s]+$/, '').replace(/^[^a-zæøåé0-9"]+/i, '');
    return { title: t, note };
  }

  // Ret ord, der ligger ét tegn fra et kendt ord (fx "Aben" → "Åben"), men kun når ordet ikke selv er kendt.
  function fixWords(title, known) {
    if (!known || !known.size) return title;
    return title.split(' ').map((w) => {
      const m = w.match(/^([^a-zæøåé0-9]*)([a-zæøåé0-9]+)([^a-zæøåé0-9]*)$/i); if (!m) return w;
      const core = m[2], low = core.toLowerCase();
      if (low.length < 4 || known.has(low) || /\d/.test(low.slice(0, -1))) return w;
      let best = null;
      // Kun sikre rettelser: danske tegn, OCR typisk taber (å→a, ø→o, æ→a/e), eller ét tegn i et langt ord (7+)
      const deDia = (x) => x.replace(/å/g, 'a').replace(/ø/g, 'o').replace(/æ/g, 'a');
      for (const k of known) {
        if (Math.abs(k.length - low.length) > 1 || levFull(k, low) !== 1) continue;
        if (!(deDia(k) === deDia(low) || low.length >= 7)) continue;
        if (best) { best = null; break; } best = k;
      }
      if (!best) return w;
      const fixed = core[0] === core[0].toUpperCase() ? best[0].toUpperCase() + best.slice(1) : best;
      return m[1] + fixed + m[3];
    }).join(' ');
  }

  // rows: [{ title, … }]. dict: { "Kendt titel": antal }. known: Set af kendte ord (små bogstaver).
  // Returnerer rækkerne med ryddede/rettede titler; rettelser markeres med fixedFrom, så brugeren kan se dem.
  function correctTitles(rows, { dict = {}, known = new Set() } = {}) {
    const dictTitles = Object.keys(dict);
    const words = new Set(known);
    for (const t of dictTitles) for (const w of nrm(t).split(' ')) if (w.length >= 3) words.add(w);
    const out = rows.map((r) => {
      const orig = r.title;
      const { title, note } = tidyTitle(r.title);
      return { ...r, title, note: [r.note, note].filter(Boolean).join(' · '), _orig: orig };
    });
    // Konsensus: samme titel læst flere gange i billedet. Den hyppigste (ellers mest "rigtige") variant vinder.
    const score = (t) => nrm(t).split(' ').filter((w) => words.has(w)).length;
    const groups = [];
    for (const r of out) { if (!r.title) continue; const g = groups.find((g) => sim(g[0].title, r.title) >= 0.85); if (g) g.push(r); else groups.push([r]); }
    for (const g of groups) {
      if (g.length < 2) continue;
      const cnt = {}; g.forEach((r) => { cnt[r.title] = (cnt[r.title] || 0) + 1; });
      const win = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || score(b) - score(a) || b.length - a.length)[0];
      g.forEach((r) => { r.title = win; });
    }
    for (const r of out) {
      if (!r.title) continue;
      // Lært ordbog: titler, brugeren tidligere har godkendt
      let best = null, bs = 0;
      for (const t of dictTitles) { const s2 = sim(r.title, t); if (s2 > bs) { bs = s2; best = t; } }
      const nt = nrm(r.title);
      if (best && bs >= 0.78 && bs < 1) r.title = best;
      else if (bs < 0.78 && nt.length >= 12) {
        const pre = dictTitles.filter((t) => nrm(t).startsWith(nt) && nrm(t).length > nt.length).sort((a, b) => (dict[b] || 0) - (dict[a] || 0));
        if (pre.length) r.title = pre[0];
        else r.title = fixWords(r.title, words);
      } else if (bs < 0.78) r.title = fixWords(r.title, words);
      if (nrm(r.title) !== nrm(r._orig)) r.fixedFrom = r._orig;
      delete r._orig;
    }
    return out;
  }

  // ---------- 5b. Månedskalender ----------
  // Layout: titel ("NOVEMBER 2026"), evt. en sektion "Hver mandag … Hver fredag" med faste aktiviteter,
  // og et datogitter med Mandag … Søndag og dagnumre i cellernes øverste venstre hjørne.
  function detectMonthLayout(words, imgW, imgH) {
    const isHver = (w) => norm(w.text) === 'hver';
    const recHeads = [], gridHeads = [];
    for (const w of words) {
      const i = dayIndexOf(w.text);
      if (i < 0) continue;
      const h = w.y1 - w.y0, cy = (w.y0 + w.y1) / 2;
      const hv = words.find((v) => isHver(v) && Math.abs((v.y0 + v.y1) / 2 - cy) < h * 0.6 && v.x1 <= w.x0 + 2 && w.x0 - v.x1 < h * 3);
      (hv ? recHeads : gridHeads).push({ i, w, hv });
    }
    const fit = (heads) => {
      const pts = heads.map((h) => [h.i, (h.w.x0 + h.w.x1) / 2]);
      if (pts.length < 2) return null;
      const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
      let num = 0, den = 0; for (const [x, y] of pts) { num += (x - mx) * (y - my); den += (x - mx) ** 2; }
      if (!den) return null; const step = num / den; return step > 20 ? { a: my - step * mx, step } : null;
    };
    // Gitteroverskriften: den laveste række af dagnavne uden "Hver"
    const recBottom = recHeads.length ? Math.max(...recHeads.map((h) => h.w.y1)) : 0;
    const gh = gridHeads.filter((h) => h.w.y0 > recBottom);
    const byDay = []; for (const h of gh) if (!byDay[h.i] || h.w.y0 > byDay[h.i].w.y0) byDay[h.i] = h;
    const heads = byDay.filter(Boolean);
    const g = fit(heads);
    if (!g) return null;
    const gridTop = Math.max(...heads.map((h) => h.w.y1));
    const gridHeadTop = Math.min(...heads.map((h) => h.w.y0));
    // Dagnumre i gitteret
    const nums = [];
    for (const w of words) {
      const t = String(w.text).trim();
      if (!/^\d{1,2}$/.test(t) || w.y0 < gridTop) continue;
      const v = +t; if (v < 1 || v > 31) continue;
      const cx = (w.x0 + w.x1) / 2, i = Math.floor((cx - (g.a - g.step / 2)) / g.step);
      if (i < 0 || i > 6) continue;
      if (cx - (g.a + g.step * i - g.step / 2) > g.step * 0.3) continue; // står i cellens venstre hjørne
      nums.push({ v, i, x0: w.x0, y0: w.y0, x1: w.x1, y1: w.y1 });
    }
    if (nums.length < 4 && recHeads.length < 2) return null;
    nums.sort((p, q) => p.y0 - q.y0);
    const hMed = nums.length ? nums.map((n) => n.y1 - n.y0).sort((p, q) => p - q)[Math.floor(nums.length / 2)] : 20;
    const rows = [];
    for (const n of nums) { const r = rows[rows.length - 1]; if (r && n.y0 - r.top < hMed * 1.6) { r.nums.push(n); r.top = Math.min(r.top, n.y0); } else rows.push({ top: n.y0, nums: [n] }); }
    const gaps = rows.slice(1).map((r, k) => r.top - rows[k].top).sort((p, q) => p - q);
    const rowH = gaps.length ? gaps[Math.floor(gaps.length / 2)] : imgH - gridTop;
    const cells = [];
    rows.forEach((r, k) => {
      const bottom = k + 1 < rows.length ? rows[k + 1].top - 4 : Math.min(imgH, r.top + rowH - 4);
      const seen = new Set();
      for (const n of r.nums) {
        if (seen.has(n.i)) continue; seen.add(n.i);
        const left = Math.max(0, Math.round(n.x0 - g.step * 0.04));
        const right = Math.min(imgW, Math.round(g.a + g.step * (n.i + 1) - g.step / 2 - g.step * 0.01));
        cells.push({ day: n.v, dayIndex: n.i, left, top: Math.max(0, Math.round(r.top - 3)), width: right - left, height: Math.max(10, Math.round(bottom - r.top + 3)) });
      }
    });
    // Faste ugentlige aktiviteter ("Hver mandag")
    const recurring = [];
    const rf = fit(recHeads);
    if (rf) {
      const top = Math.round(recBottom + 4), bottom = Math.round(gridHeadTop - 6);
      for (const h of recHeads) {
        const c = (h.w.x0 + h.w.x1) / 2 + ((h.hv.x0 + h.hv.x1) / 2 - (h.w.x0 + h.w.x1) / 2) / 2; // centrum af "Hver mandag"
        const left = Math.max(0, Math.round(c - rf.step / 2 + rf.step * 0.01)), right = Math.min(imgW, Math.round(c + rf.step / 2 - rf.step * 0.01));
        if (bottom - top > 20) recurring.push({ dayIndex: h.i, left, top, width: right - left, height: bottom - top });
      }
    }
    // Måned og år fra titlen
    let month = null, year = null;
    const titleBottom = recHeads.length ? Math.min(...recHeads.map((h) => h.w.y0)) : gridHeadTop;
    for (const w of words) {
      if (w.y0 > titleBottom) continue;
      const mi = monthIndexOf(w.text); if (mi >= 0 && month === null) month = mi;
      const y = String(w.text).match(/(20\d{2})/); if (y && year === null) year = +y[1];
    }
    return { kind: 'month', step: g.step, gridTop, nums, month, year, cells, recurring };
  }

  // Find gitterets streger i et område af billedet ud fra pixels (mørke streger på lys baggrund).
  function findGrid(getPixel, { x0, y0, x1, y1 }) {
    const lum = (p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2];
    const sample = [];
    for (let k = 0; k < 400; k++) sample.push(lum(getPixel(Math.floor(x0 + (x1 - x0) * ((k * 37) % 400) / 400), Math.floor(y0 + (y1 - y0) * ((k * 91) % 400) / 400))));
    sample.sort((p, q) => p - q);
    const bg = sample[Math.floor(sample.length * 0.6)];
    const dark = (x, y) => lum(getPixel(x, y)) < bg - 45;
    const group = (vals, minGap) => { const out = []; for (const v of vals) { const g = out[out.length - 1]; if (g && v - g[g.length - 1] <= minGap) g.push(v); else out.push([v]); } return out.map((g) => Math.round((g[0] + g[g.length - 1]) / 2)); };
    const xs = [];
    for (let x = x0; x < x1; x++) { let d = 0, n = 0; for (let y = y0; y < y1; y += 3) { n++; if (dark(x, y)) d++; } if (d / n > 0.55) xs.push(x); }
    const vx = group(xs, 3);
    const ys = [];
    const lx0 = vx.length ? vx[0] : x0, lx1 = vx.length ? vx[vx.length - 1] : x1;
    for (let y = y0; y < y1; y++) { let d = 0, n = 0; for (let x = lx0; x < lx1; x += 3) { n++; if (dark(x, y)) d++; } if (d / n > 0.55) ys.push(y); }
    return { xs: vx, ys: group(ys, 3), bg };
  }

  // En månedscelle: aktiviteter med tid, og tekst uden tid bliver til en heldagsaktivitet.
  function parseCell(lines, { day, dayIndex = 0, redRatio = null } = {}) {
    const ls = lines.map((l) => ({ ...l }));
    if (ls.length) ls[0].text = String(ls[0].text).replace(/^\s*[|(\[]?\s*\d{1,2}\s+(?=\D)/, '').replace(new RegExp('^\\s*' + day + '$'), '');
    const res = parseColumn(ls, { dayIndex, redRatio });
    const rest = res.ignored.map((x) => x.text).filter((t) => letters(t) >= 3);
    if (rest.length && letters(rest.join(' ')) >= 8) {
      res.entries.push(markNotice({ dayIndex, title: rest.join(' ').replace(/\s+/g, ' ').slice(0, 100), place: '', start: null, end: null, conf: null, struck: false, uncertain: true, allDay: true }));
      res.ignored = [];
    }
    return res;
  }

  // Ligger en linje i et tekstområde, som er streget over med rødt?
  function makeRedRatio(getPixel, sampleStep = 2) {
    return ({ x0, y0, x1, y1 }) => {
      let red = 0, total = 0;
      for (let y = Math.floor(y0); y < y1; y += sampleStep) {
        for (let x = Math.floor(x0); x < x1; x += sampleStep) {
          const [r, g, b] = getPixel(x, y);
          total++;
          if (r > 170 && g < 70 && b < 70 && r - g > 120) red++;
        }
      }
      return total ? red / total : 0;
    };
  }

  // ---------- 6. Forslag → aktiviteter til serveren ----------
  function toLocalIso(weekStart, dayIndex, hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + dayIndex, h, m, 0, 0);
    return d.toISOString();
  }

  function toActivities(rows, weekStart, defaults) {
    return rows.map((r) => ({
      title: r.title,
      startsAt: toLocalIso(weekStart, r.dayIndex, r.start),
      endsAt: r.end ? toLocalIso(weekStart, r.dayIndex, r.end) : null,
      place: r.place || defaults.place || '',
      city: defaults.city || '',
      region: defaults.region,
      audiences: defaults.audiences,
      visibility: defaults.visibility,
      description: defaults.description || '',
    }));
  }

  // ---------- 7. Browser: kør OCR (Tesseract.js lagt lokalt) ----------
  const VENDOR = (typeof location !== 'undefined' ? new URL('vendor/tesseract', location.href).href : 'vendor/tesseract');
  let scriptPromise = null;
  function loadTesseract() {
    if (typeof Tesseract !== 'undefined') return Promise.resolve();
    if (!scriptPromise) {
      scriptPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = `${VENDOR}/tesseract.min.js`;
        s.onload = resolve;
        s.onerror = () => reject(new Error('Kunne ikke hente tekstgenkendelsen'));
        document.head.append(s);
      });
    }
    return scriptPromise;
  }

  async function fileToCanvas(file) {
    const bmp = await createImageBitmap(file);
    // Små billeder skaleres op (bedre genkendelse). Store billeder bevares i fuld opløsning,
    // fordi nedskalering koster tegn i de små tidspunkter. Kun meget store billeder skaleres ned.
    const w0 = bmp.width;
    const scale = w0 < 1800 ? Math.min(2.5, 2400 / w0) : w0 > 4200 ? 4200 / w0 : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close && bmp.close();
    return canvas;
  }

  // Mørke eller flade fotos: stræk kontrasten (2.–98. percentil pr. kanal)
  function autoLevel(canvas) {
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const im = g.getImageData(0, 0, canvas.width, canvas.height), d = im.data;
    const lo = [], hi = [];
    for (let c = 0; c < 3; c++) {
      const h = new Uint32Array(256); let n = 0;
      for (let i = c; i < d.length; i += 4 * 7) { h[d[i]]++; n++; }
      let acc = 0, a = 0, b = 255;
      for (let v = 0; v < 256; v++) { acc += h[v]; if (acc >= n * 0.02) { a = v; break; } }
      acc = 0; for (let v = 255; v >= 0; v--) { acc += h[v]; if (acc >= n * 0.02) { b = v; break; } }
      lo[c] = a; hi[c] = b;
    }
    if (Math.min(...hi.map((b, c) => b - lo[c])) > 215) return false; // allerede fin kontrast (fx skærmbilleder)
    const lut = [0, 1, 2].map((c) => { const t = new Uint8ClampedArray(256), r = Math.max(30, hi[c] - lo[c]); for (let v = 0; v < 256; v++) t[v] = ((v - lo[c]) * 255) / r; return t; });
    for (let i = 0; i < d.length; i += 4) { d[i] = lut[0][d[i]]; d[i + 1] = lut[1][d[i + 1]]; d[i + 2] = lut[2][d[i + 2]]; }
    g.putImageData(im, 0, 0);
    return true;
  }
  function rotateCanvas(canvas, deg) {
    const r = (deg * Math.PI) / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
    const w = Math.round(canvas.width * c + canvas.height * s), h = Math.round(canvas.width * s + canvas.height * c);
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    const g = out.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); g.rotate(r); g.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    return out;
  }

  function linesOf(data) {
    const out = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) {
      out.push({ text: l.text.replace(/\n/g, ' '), conf: l.confidence, ...l.bbox });
    }
    return out.sort((x, y) => x.y0 - y.y0);
  }
  function wordsOf(data) {
    const out = [];
    for (const b of data.blocks || []) for (const p of b.paragraphs || []) for (const l of p.lines || []) for (const w of l.words || []) {
      out.push({ text: w.text, conf: w.confidence, ...w.bbox });
    }
    return out;
  }

  async function ocrRect(worker, canvas, img, rect) {
    const W = canvas.width, PAD = 28;
    const cc = document.createElement('canvas'); cc.width = rect.width + 2 * PAD; cc.height = rect.height + 2 * PAD;
    const cg = cc.getContext('2d');
    const samples = [];
    for (let a = 1; a <= 3; a++) for (let b = 1; b <= 3; b++) {
      const sx = Math.min(W - 1, Math.round(rect.left + rect.width * a / 4)), sy = Math.min(canvas.height - 1, Math.round(rect.top + rect.height * b / 4));
      const q = (sy * W + sx) * 4; samples.push([img[q], img[q + 1], img[q + 2]]);
    }
    const med = (k) => samples.map((p) => p[k]).sort((x, y) => x - y)[4];
    cg.fillStyle = `rgb(${med(0)},${med(1)},${med(2)})`; cg.fillRect(0, 0, cc.width, cc.height);
    cg.drawImage(canvas, rect.left, rect.top, rect.width, rect.height, PAD, PAD, rect.width, rect.height);
    // Mal lodrette gitterstreger i kanterne væk: Tesseract slår dem ellers sammen med første ciffer ("10.00" → "00.00")
    const bgc = [med(0), med(1), med(2)], bgl = 0.299 * bgc[0] + 0.587 * bgc[1] + 0.114 * bgc[2];
    const cd = cg.getImageData(0, 0, cc.width, cc.height), px = cd.data;
    const edge = Math.max(6, Math.round(rect.width * 0.09));
    const L = (q) => 0.299 * px[q] + 0.587 * px[q + 1] + 0.114 * px[q + 2];
    // Kun rækker, der er lyse midt i udsnittet (selve kalenderen), tæller. Mørk baggrund under kalenderen må ikke ligne en streg.
    const light = [];
    for (let y = PAD; y < PAD + rect.height; y += 2) { let sum = 0, n2 = 0; for (let x = PAD + edge; x < PAD + rect.width - edge; x += 6) { sum += L((y * cc.width + x) * 4); n2++; } if (n2 && sum / n2 > bgl - 30) light.push(y); }
    for (const xs of light.length > rect.height * 0.15 ? [[PAD, PAD + edge], [PAD + rect.width - edge, PAD + rect.width]] : []) {
      for (let x = xs[0]; x < xs[1]; x++) {
        let dark = 0, n = 0;
        for (const y of light) { n++; if (L((y * cc.width + x) * 4) < bgl - 40) dark++; }
        if (n && dark / n > 0.7) for (let y = 0; y < cc.height; y++) { for (let dx2 = -1; dx2 <= 1; dx2++) { const xx = x + dx2; if (xx < 0 || xx >= cc.width) continue; const q = (y * cc.width + xx) * 4; px[q] = bgc[0]; px[q + 1] = bgc[1]; px[q + 2] = bgc[2]; } }
      }
    }
    cg.putImageData(cd, 0, 0);
    const r = await worker.recognize(cc, {}, { blocks: true });
    const dx = rect.left - PAD, dy = rect.top - PAD;
    return linesOf(r.data).map((l) => ({ ...l, x0: l.x0 + dx, x1: l.x1 + dx, y0: l.y0 + dy, y1: l.y1 + dy }));
  }

  async function readMonth(worker, canvas, L, onProgress, today) {
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const img = g.getImageData(0, 0, canvas.width, canvas.height).data;
    const W = canvas.width;
    const redRatio = makeRedRatio((x, y) => { const i = (y * W + x) * 4; return [img[i], img[i + 1], img[i + 2]]; });
    await worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
    let month = L.month !== null ? L.month : today.getMonth();
    let year = L.year !== null ? L.year : today.getFullYear();
    const getPx = (x, y) => { const i = (y * W + x) * 4; return [img[i], img[i + 1], img[i + 2]]; };
    // 1) Datogitteret fra stregerne i billedet
    const grid = findGrid(getPx, { x0: 0, y0: Math.round(L.gridTop + 2), x1: W, y1: canvas.height });
    const cols = []; for (let k = 0; k + 1 < grid.xs.length; k++) if (grid.xs[k + 1] - grid.xs[k] > L.step * 0.5) cols.push([grid.xs[k], grid.xs[k + 1]]);
    const rowsY = []; for (let k = 0; k + 1 < grid.ys.length; k++) if (grid.ys[k + 1] - grid.ys[k] > 30) rowsY.push([grid.ys[k], grid.ys[k + 1]]);
    if (rowsY.length) { // nederste streg kan være dækket af pynt (fx sne): tilføj sidste række, hvis der er plads
      const hs = rowsY.map(([a, b]) => b - a).sort((p, q) => p - q), mh = hs[Math.floor(hs.length / 2)], last = rowsY[rowsY.length - 1][1];
      if (canvas.height - last > mh * 0.6) rowsY.push([last, Math.min(canvas.height - 2, last + mh)]);
    }
    if (cols.length === 7 && rowsY.length >= 4) {
      // Hvilken celle er den 1.? Ud fra de dagnumre, første gennemlæsning fandt (flertal), ellers kalenderen
      const votes = {};
      for (const n of L.nums) {
        const c = cols.findIndex(([a, b]) => n.x0 >= a - 4 && n.x1 <= b + 4), r = rowsY.findIndex(([a, b]) => n.y0 >= a - 4 && n.y1 <= b + 4);
        if (c >= 0 && r >= 0) { const off = r * 7 + c - (n.v - 1); votes[off] = (votes[off] || 0) + 1; }
      }
      const best = Object.entries(votes).sort((p, q) => q[1] - p[1])[0];
      if (best && (L.month === null || L.year === null)) {
        // Titlen kunne ikke læses: find måneden nær i dag, hvor den 1. falder på den ugedag, gitteret viser
        const wd1 = ((+best[0] % 7) + 7) % 7, maxDay = Math.max(...L.nums.map((n) => n.v));
        for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6]) {
          const d = new Date(today.getFullYear(), today.getMonth() + k, 1);
          if ((d.getDay() + 6) % 7 === wd1 && new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() >= maxDay && (L.month === null || L.month === d.getMonth())) {
            month = d.getMonth(); year = d.getFullYear(); L.fromGrid = true; break;
          }
        }
      }
      const offset = best ? +best[0] : (new Date(year, month, 1).getDay() + 6) % 7;
      const dim = new Date(year, month + 1, 0).getDate();
      L.cells = [];
      rowsY.forEach(([ya, yb], r) => cols.forEach(([xa, xb], c) => {
        const day = r * 7 + c - offset + 1;
        if (day >= 1 && day <= dim) L.cells.push({ day, dayIndex: c, left: xa + 3, top: ya + 3, width: xb - xa - 6, height: yb - ya - 6 });
      }));
      L.gridSource = 'streger';
    }
    // 2) "Hver mandag …": kolonnerne mellem de faste overskrifter og gitteret
    if (L.recurring.length) {
      const rg = findGrid(getPx, { x0: 0, y0: L.recurring[0].top, x1: W, y1: L.recurring[0].top + L.recurring[0].height });
      const rc = []; for (let k = 0; k + 1 < rg.xs.length; k++) if (rg.xs[k + 1] - rg.xs[k] > L.step * 0.5) rc.push([rg.xs[k], rg.xs[k + 1]]);
      if (rc.length === L.recurring.length) {
        const top = rg.ys.length >= 2 ? rg.ys[0] + 3 : L.recurring[0].top, bottom = rg.ys.length >= 2 ? rg.ys[rg.ys.length - 1] - 3 : L.recurring[0].top + L.recurring[0].height;
        L.recurring = L.recurring.slice().sort((p, q) => p.left - q.left).map((col, k) => ({ dayIndex: col.dayIndex, left: rc[k][0] + 3, top, width: rc[k][1] - rc[k][0] - 6, height: bottom - top }));
      }
    }
    const entries = [], ignored = [];
    const total = L.recurring.length + L.cells.length; let k = 0;
    for (const col of L.recurring) {
      onProgress(`Læser "hver ${DAY_NAMES[col.dayIndex]}" …`, 0.4 + 0.55 * (k++ / total));
      const res = parseColumn(await ocrRect(worker, canvas, img, col), { dayIndex: col.dayIndex, redRatio });
      res.entries.forEach((e) => { e.weekly = true; entries.push(e); });
      ignored.push(...res.ignored);
    }
    for (const cell of L.cells) {
      onProgress(`Læser den ${cell.day}. …`, 0.4 + 0.55 * (k++ / total));
      const d = new Date(year, month, cell.day);
      const res = parseCell(await ocrRect(worker, canvas, img, cell), { day: cell.day, dayIndex: cell.dayIndex, redRatio });
      res.entries.forEach((e) => { e.date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; e.dayIndex = (d.getDay() + 6) % 7; entries.push(e); });
      ignored.push(...res.ignored);
    }
    onProgress('Færdig', 1);
    return { kind: 'month', canvas, layout: L, month, year, monthGuessed: !L.fromGrid && (L.month === null || L.year === null), monthFromGrid: !!L.fromGrid, weekStart: null, entries, ignored };
  }

  async function runImport(file, { onProgress = () => {}, today = new Date() } = {}) {
    onProgress('Forbereder billedet …', 0.02);
    let canvas = await fileToCanvas(file);
    const leveled = autoLevel(canvas);
    onProgress('Henter tekstgenkendelse …', 0.06);
    await loadTesseract();
    // eslint-disable-next-line no-undef
    const worker = await Tesseract.createWorker('dan', 1, {
      workerPath: `${VENDOR}/worker.min.js`,
      corePath: `${VENDOR}/core`,
      langPath: `${VENDOR}/lang`,
      workerBlobURL: false,
      gzip: true,
      logger: (m) => { if (m.status === 'recognizing text') onProgress('Læser billedet …', 0.1 + 0.25 * (m.progress || 0)); },
    });
    try {
      let pass1 = await worker.recognize(canvas, {}, { blocks: true });
      let words1 = wordsOf(pass1.data);
      // Skævt foto? Ret op ud fra ugedagsoverskrifterne og læs igen
      const heads0 = words1.filter((w) => dayIndexOf(w.text) >= 0 && norm(w.text) !== 'hver');
      const byDay0 = []; for (const w of heads0) { const i = dayIndexOf(w.text); if (!byDay0[i] || w.y0 > byDay0[i].y0) byDay0[i] = w; }
      const ang = headAngle(byDay0.filter(Boolean));
      let rotated = 0;
      if (Math.abs(ang) > 0.6 && Math.abs(ang) < 15) {
        onProgress('Retter billedet op …', 0.2);
        canvas = rotateCanvas(canvas, -ang); rotated = ang;
        pass1 = await worker.recognize(canvas, {}, { blocks: true });
        words1 = wordsOf(pass1.data);
      }
      const monthLayout = words1.some((w) => norm(w.text) === 'hver') || words1.filter((w) => /^\d{1,2}$/.test(String(w.text).trim())).length >= 20
        ? detectMonthLayout(words1, canvas.width, canvas.height) : null;
      if (monthLayout && (monthLayout.cells.length >= 7 || monthLayout.recurring.length >= 2)) return await readMonth(worker, canvas, monthLayout, onProgress, today);
      const layout = detectLayout(words1, canvas.width, canvas.height);
      if (!layout) throw new Error('Jeg kunne ikke finde ugedagene (Mandag, Tirsdag …) i billedet. Brug et skærmbillede, hvor dagene står som overskrifter.');

      const g = canvas.getContext('2d', { willReadFrequently: true });
      const img = g.getImageData(0, 0, canvas.width, canvas.height).data;
      const W = canvas.width;
      const redRatio = makeRedRatio((x, y) => { const i = (y * W + x) * 4; return [img[i], img[i + 1], img[i + 2]]; });
      // Har kalenderen synlige streger, bruges de til kolonnerne (mere præcist end overskrifternes placering)
      {
        const getPx = (x, y) => { const i = (y * W + x) * 4; return [img[i], img[i + 1], img[i + 2]]; };
        const grid = findGrid(getPx, { x0: 0, y0: Math.round(layout.top), x1: W, y1: canvas.height });
        const cs = []; for (let k = 0; k + 1 < grid.xs.length; k++) { const w = grid.xs[k + 1] - grid.xs[k]; if (w > layout.step * 0.6 && w < layout.step * 1.4) cs.push([grid.xs[k], grid.xs[k + 1]]); }
        const a0 = layout.columns.length ? layout.columns[0] : null;
        if (cs.length >= 5 && a0) {
          const centerOf = (i) => { const c = layout.columns.find((c) => c.dayIndex === i); return c ? c.left + c.width / 2 : null; };
          const bottom = grid.ys.length ? Math.max(...grid.ys.filter((y) => y > layout.top + 40), layout.top + 40) : canvas.height;
          const cols = [];
          for (const [xa, xb] of cs) {
            const cx = (xa + xb) / 2; let best = null, bd = Infinity;
            for (let i = 0; i < 7; i++) { const c = centerOf(i) ?? (layout.columns[0].left + layout.columns[0].width / 2 + layout.step * (i - layout.columns[0].dayIndex)); const dd = Math.abs(c - cx); if (dd < bd) { bd = dd; best = i; } }
            if (bd < layout.step * 0.5 && !cols.some((c) => c.dayIndex === best)) cols.push({ dayIndex: best, left: xa + 3, top: layout.top, width: xb - xa - 6, height: Math.max(20, Math.min(canvas.height, bottom) - layout.top - 3) });
          }
          if (cols.length >= 5) { layout.columns = cols.sort((p, q) => p.dayIndex - q.dayIndex); layout.gridSource = 'streger'; }
        }
      }

      await worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' });
      const entries = [];
      const ignored = [];
      const rawColumns = [];
      for (let k = 0; k < layout.columns.length; k++) {
        const col = layout.columns[k];
        onProgress(`Læser ${DAY_NAMES[col.dayIndex]} …`, 0.4 + 0.55 * (k / layout.columns.length));
        // Kolonnen læses på sit eget lærred med luft omkring og uden gitterstreger (se ocrRect)
        const cl = layout.gridSource ? col.left : Math.max(0, col.left - Math.round(layout.step * 0.03));
        const lines = await ocrRect(worker, canvas, img, { left: cl, top: col.top, width: Math.min(W - cl, col.width + (col.left - cl)), height: col.height });
        rawColumns.push({ dayIndex: col.dayIndex, lines: lines.map((l) => ({ text: l.text, conf: Math.round(l.conf), x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1 })) });
        const res = parseColumn(lines, { dayIndex: col.dayIndex, redRatio });
        entries.push(...res.entries);
        ignored.push(...res.ignored);
      }
      onProgress('Færdig', 1);
      const weekStart = guessWeekStart({ dayNumbers: layout.dayNumbers, month: layout.month, year: layout.year, today });
      return { kind: 'week', canvas, layout, weekStart, entries, ignored, rawColumns, rotated, leveled };
    } finally {
      await worker.terminate();
    }
  }

  return { DAY_NAMES, MONTHS, dayIndexOf, monthIndexOf, detectLayout, detectMonthLayout, findGrid, parseCell, markNotice, tidyTitle, correctTitles, similarity: sim, guessWeekStart, parseTime, cleanLine, parseColumn, makeRedRatio, toActivities, toLocalIso, runImport };
});
