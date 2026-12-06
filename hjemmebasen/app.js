/* Hjemmebasen v2 – prototype efter projektgruppens skitser. Ren JavaScript, ingen afhængigheder ud over
   Tesseract.js (lagt lokalt, kun til kalender-import). Alt gemmes kun på enheden (localStorage).
   Personer, samtaler, planer og aktiviteter er fiktive. Hjælpekataloget (katalog.js) er rigtigt. */
'use strict';

/* ================================================================== ikoner */
const SW = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  menu: `<path d="M4 7h16M4 12h16M4 17h16" ${SW}/>`,
  user: `<circle cx="12" cy="12" r="9.5" ${SW}/><circle cx="12" cy="10" r="3.3" ${SW}/><path d="M6.3 18.6c1.3-2.3 3.3-3.4 5.7-3.4s4.4 1.1 5.7 3.4" ${SW}/>`,
  house: `<path d="M3.5 11.5L12 4l8.5 7.5" ${SW}/><path d="M6 10v10h12V10" ${SW}/><path d="M10 20v-5.5h4V20" ${SW}/>`,
  famkompas: `<circle cx="12" cy="12" r="9.5" ${SW}/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" ${SW}/><circle cx="9.6" cy="10.4" r="1.6" ${SW}/><circle cx="14.6" cy="10.4" r="1.6" ${SW}/><path d="M7 16.5c.4-1.8 1.4-2.8 2.6-2.8s2.2 1 2.6 2.8M12 16.5c.4-1.8 1.4-2.8 2.6-2.8s2.2 1 2.6 2.8" ${SW}/>`,
  info: `<circle cx="12" cy="12" r="9.5" ${SW}/><path d="M12 11v6" ${SW}/><circle cx="12" cy="7.6" r="1.1" fill="currentColor"/>`,
  people: `<circle cx="8.5" cy="8" r="3" ${SW}/><circle cx="16.5" cy="9" r="2.5" ${SW}/><path d="M2.8 19.5c.5-3.4 2.8-5.5 5.7-5.5s5.2 2.1 5.7 5.5M14.6 14.3c.6-.2 1.2-.3 1.9-.3 2.5 0 4.3 1.8 4.7 4.8" ${SW}/>`,
  batt: `<rect x="2.5" y="7" width="16" height="10" rx="2.2" ${SW}/><path d="M21 10.5v3" ${SW}/><path d="M11.5 8.8L8.6 12.4h3l-1 3 3.4-4.2h-3z" fill="currentColor"/>`,
  chat: `<path d="M4 5h16v11H9l-5 4z" ${SW}/>`,
  help: `<path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.7a4.2 4.2 0 0 1 7.5 2.5c0 5.7-7.5 10.3-7.5 10.3z" ${SW}/>`,
  cal: `<rect x="3.5" y="5" width="17" height="15" rx="2.5" ${SW}/><path d="M3.5 10h17M8 3v4M16 3v4" ${SW}/>`,
  camera: `<path d="M4 8h3l1.8-2.5h6.4L17 8h3v11H4z" ${SW}/><circle cx="12" cy="13.2" r="3.4" ${SW}/>`,
  tools: `<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 0-2-2z" ${SW}/>`,
  soon: `<circle cx="12" cy="12" r="8.5" ${SW}/><path d="M12 7.5V12l3 2" ${SW}/>`,
  bell: `<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" ${SW}/><path d="M10 20.5a2.2 2.2 0 0 0 4 0" ${SW}/>`,
  pin: `<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" ${SW}/><circle cx="12" cy="10" r="2.4" ${SW}/>`,
  nav: `<path d="M20 4L3.5 11l7 2.5L13 20.5z" ${SW}/>`,
  back: `<path d="M15 5l-7 7 7 7" ${SW} stroke-width="2.4"/>`,
  left: `<path d="M15 5l-7 7 7 7" ${SW} stroke-width="2.4"/>`,
  right: `<path d="M9 5l7 7-7 7" ${SW} stroke-width="2.4"/>`,
  chev: `<path d="M9 5l7 7-7 7" ${SW} stroke-width="2.2"/>`,
  phone: '<path d="M6.6 3.5l2.6 2.6-1.6 2.6a12 12 0 0 0 7.7 7.7l2.6-1.6 2.6 2.6-1.9 2.6C11 20 4 13 3.9 5.4z" fill="currentColor"/>',
  check: `<path d="M5 12.5l4.5 4.5L19 7.5" ${SW} stroke-width="2.8"/>`,
  send: '<path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/>',
  mic: `<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" ${SW}/>`,
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  plus: `<path d="M12 5v14M5 12h14" ${SW} stroke-width="2.6"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="10" rx="2" ${SW}/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" ${SW}/>`,
  alert: `<path d="M12 3l9.5 17h-19z" ${SW}/><path d="M12 10v4M12 17v.5" ${SW} stroke-width="2.4"/>`,
  mind: `<path d="M9 20v-3.2A7 7 0 1 1 18.5 11l1.5 3h-2v3h-3v3z" ${SW}/>`,
  family: `<circle cx="7.5" cy="7" r="2.5" ${SW}/><circle cx="16.5" cy="7" r="2.5" ${SW}/><circle cx="12" cy="13" r="2" ${SW}/><path d="M3.5 19c0-3.3 1.8-6 4-6M20.5 19c0-3.3-1.8-6-4-6M9 20c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5" ${SW}/>`,
  child: `<circle cx="12" cy="6" r="3" ${SW}/><path d="M7 12l5-2 5 2M12 10v6M9 21l3-5 3 5" ${SW}/>`,
  compass: `<circle cx="12" cy="12" r="9" ${SW}/><path d="M15.5 8.5l-2 5-5 2 2-5z" ${SW}/>`,
  home: `<path d="M4 11l8-6.5 8 6.5V20H4z" ${SW}/><path d="M10 20v-5h4v5" ${SW}/>`,
  activity: `<path d="M5 20l4-8 3 3 3-6 4 11" ${SW}/><circle cx="16.5" cy="5" r="2" ${SW}/>`,
  book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20" ${SW}/>`,
  flag: `<path d="M5 21V4M5 4h11l-2 4 2 4H5" ${SW}/>`,
  heart: `<path d="M12 20s-7-4.3-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5C19 15.7 12 20 12 20z" ${SW}/>`,
  clock: `<circle cx="12" cy="12" r="8.5" ${SW}/><path d="M12 7.5V12l3 2" ${SW}/>`,
  eye: `<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" ${SW}/><circle cx="12" cy="12" r="3" ${SW}/>`,
  moon: `<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" ${SW}/>`,
  bt: `<path d="M7 7l10 10-5 4V3l5 4L7 17" ${SW}/>`,
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>',
};
I.tale = I.phone; I.faellesskab = I.people;
const svg = (n, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${I[n] || I.info}</svg>`;

/* ================================================================== hjælpere */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const MIN = 60000, DAY = 86400000;
const hhmm = t => new Date(t).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });
const dato = t => new Date(t).toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long' });
const kort = t => new Date(t).toLocaleDateString('da-DK', { day: 'numeric', month: 'short', year: 'numeric' });
const siden = t => { const m = Math.round((now() - t) / MIN); if (m < 1) return 'lige nu'; if (m < 60) return `${m} min. siden`; const h = Math.round(m / 60); if (h < 24) return `${h} t. siden`; return `${Math.round(h / 24)} d. siden`; };
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
const P = id => PERSONER[id] || { navn: id || 'Ukendt', farve: '#56625f' };
const av = (id, cls = '') => `<span class="av ${cls}" style="background:${P(id).farve}">${esc(P(id).navn[0])}</span>`;
const pad = n => String(n).padStart(2, '0');
const dk = d => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const fromDk = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { d = new Date(d); d.setDate(d.getDate() + n); return d; };
const mondayOf = d => { d = new Date(d); d.setHours(0, 0, 0, 0); return addDays(d, -((d.getDay() + 6) % 7)); };
const isoWeek = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / DAY - 3 + ((w1.getDay() + 6) % 7)) / 7); };
const DAGE = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
const MDR = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const klTxt = k => k ? 'kl. ' + k : 'hele dagen';

/* ================================================================== batteriet */
const NIVEAU = { 1: 'Tom', 2: 'Meget lav', 3: 'Lav', 4: 'Okay', 5: 'God', 6: 'Fuld' };
const FARVE = l => `var(--b${l})`;
const BOLT = `<svg viewBox="0 0 30 36"><path d="M18 1L3 21h10l-4 14 18-22H16z" fill="#f2c230" stroke="#5c4708" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
function myBattHTML(lvl, { charging = false, slider = false, link = false, sm = false } = {}) {
  const pos = charging ? 50 : ((lvl - 0.5) / 6) * 100;
  const tag = link ? 'a href="#/batteri"' : 'div';
  return `<${tag} class="mybatt ${charging ? 'charging' : ''} ${sm ? 'sm' : ''}" id="myBatt" aria-label="Mit batteri: ${charging ? 'lader op' : 'trin ' + lvl + ' af 6, ' + NIVEAU[lvl]}">
    <h2>MIT BATTERI</h2>
    <div class="mb-frame"><div class="mb-segs">${[1, 2, 3, 4, 5, 6].map(i => `<i class="${!charging && i > lvl ? 'off' : ''}" style="background:var(--b${i})"></i>`).join('')}</div>
      <div class="mb-track"></div><span class="mb-bolt" style="left:calc(14px + (100% - 28px) * ${pos / 100})">${BOLT}</span>
      ${slider ? `<input type="range" class="mb-range" id="lvlSlider" min="1" max="6" step="1" value="${lvl}" aria-label="Mit batteri. Skub lynet til trin 1 til 6" aria-valuetext="Trin ${lvl} af 6, ${NIVEAU[lvl]}" ${charging ? 'disabled' : ''}>` : ''}</div>
    <div class="mb-cap"><span><b id="lvlName">${charging ? 'Lader op' : NIVEAU[lvl]}</b> <span id="lvlSub">${charging ? '' : `· trin ${lvl} af 6 ${'▮'.repeat(lvl)}${'▯'.repeat(6 - lvl)}`}</span></span><span class="tiny" id="lvlSrc">${S.levelSrc === 'print' ? 'Fra printet · ' : ''}${siden(S.levelAt)}</span></div></${link ? 'a' : 'div'}>`;
}
const dotsHTML = hvem => !hvem || !hvem.length ? '' : `<span class="dots" aria-label="${hvem.map(h => esc(P(h).navn)).join(', ')}">${hvem.slice(0, 6).map(h => `<i style="background:${P(h).farve}" title="${esc(P(h).navn)}">${esc(P(h).navn[0])}</i>`).join('')}</span>`;
const fbHTML = (f, label) => `<span class="fb ${f.niveau <= 2 && !f.charging ? 'lo' : ''} ${f.charging ? 'charging' : ''}" style="background:${FARVE(f.niveau)}" aria-hidden="true">${f.charging ? svg('bolt') : esc(label)}</span>`;

/* ================================================================== lager */
const KEY = 'hjemmebasen.v2';
let S = load();
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function role() {
  const R = ROLLER[S.role];
  if (!R || !S.live || typeof SEATS === 'undefined') return R;
  const me = SEATS[S.live.seat].p, b = SEATS[S.live.buddy || SEAT_BUDDY[S.live.seat]].p;
  return { ...R, mig: me, buddy: b, person: `${P(me).navn} · plads ${S.live.seat} i rum ${S.live.code}` };
}
/* Familiens batterier: i live-rummet er det de andre i rummet */
const fam = () => (S.live && typeof liveFamily === 'function') ? liveFamily() : S.family;
/* Buddyens status: i live-rummet kommer den direkte fra buddyens telefon */
function theirs() {
  if (S.live && typeof liveOthers === 'function') {
    const bs = S.live.buddy || SEAT_BUDDY[S.live.seat], m = liveOthers().find(x => x.seat === bs);
    return m ? { type: m.status || 'ok', at: m.statusAt || m.at, online: m.online } : { type: 'ok', at: now(), offline: true };
  }
  return S.buddy.theirs;
}
const ls = () => { if (typeof liveSync === 'function') liveSync(); };
const callerP = () => { const f = S.buddy.theirs && S.buddy.theirs.from; return P(f && typeof SEATS !== 'undefined' && SEATS[f] ? SEATS[f].p : role().buddy); };
function liveChatIds() {
  if (!S.live || typeof liveOthers !== 'function') return null;
  const ids = ['live-all', ...liveOthers().map(m => 'live-' + m.seat)];
  Object.keys(S.chats || {}).forEach(k => { if (k.startsWith('live-') && !ids.includes(k)) ids.push(k); });
  return ids;
}

const MODULER = [
  ['batteri', 'batt', 'Mit batteri', 'Dit eget batteri på forsiden'],
  ['familie', 'famkompas', 'Familiens batterier', 'De små batterier for hele familien'],
  ['kalender', 'cal', 'Kalender og planer', 'Månedskalender, ugeplan og "I dag"'],
  ['vidste', 'info', 'Vidste du at', 'Ét kort om dagen om hjælp, man ikke kendte'],
  ['buddy', 'people', 'Buddy', '"Jeg er OK" og "Ring til mig"'],
  ['chat', 'chat', 'Chat', 'Buddy-chat og grupper'],
  ['feed', 'feed', 'Fællesskab', 'Opslag og begivenheder fra din kreds'],
  ['oplevelser', 'activity', 'Oplevelser og tilbud', 'Aktiviteter, i nærheden og viden'],
  ['vaerktoejer', 'tools', 'Værktøjer', 'Mødeledsager, samtykke-pas og mål'],
];
I.feed = `<rect x="4" y="4" width="16" height="16" rx="3" ${SW}/><path d="M8 9h8M8 13h8M8 17h5" ${SW}/>`;
const NOTIFS = [
  ['buddy', 'people', 'Buddy', '"Ring til mig" fra din buddy', 'buddy'],
  ['familie', 'famkompas', 'Familiens batterier', 'Når et familiemedlem er rødt', 'familie'],
  ['naer', 'nav', 'Tilbud her, hvor du er', 'Når du er væk hjemmefra', 'oplevelser'],
  ['hjem', 'home', 'Tilbud i din hjemkommune', 'Nyt fra der, hvor du bor', 'oplevelser'],
  ['chat', 'chat', 'Nye beskeder', 'Fra din buddy og dine grupper', 'chat'],
  ['kalender', 'cal', 'Dagens planer', 'En samlet påmindelse om morgenen', 'kalender'],
  ['feed', 'feed', 'Nye opslag', 'Fra din kreds', 'feed'],
  ['vidste', 'info', 'Vidste du at', 'Ét kort om dagen', 'vidste'],
];
const PRESETS = {
  batteri: { navn: 'Kun batteriet', tekst: 'Mit batteri og familiens. Intet andet.', mods: ['batteri', 'familie'] },
  chat: { navn: 'Kun chat', tekst: 'Chat og buddy. Intet andet.', mods: ['chat', 'buddy'] },
  rolig: { navn: 'Det vigtigste', tekst: 'Batteri, kalender, buddy og chat.', mods: ['batteri', 'familie', 'kalender', 'buddy', 'chat'] },
  alt: { navn: 'Alt', tekst: 'Hele Hjemmebasen.', mods: MODULER.map(m => m[0]) },
};
const on = m => !S.mods || S.mods[m] !== false;

function startRole(r) {
  const R = ROLLER[r], t = now(), today = new Date();
  S = {
    role: r, pin: '', created: t, discreet: false, quiet: false,
    level: R.mitNiveau, charging: false, levelAt: t - 50 * MIN, levelSrc: 'app',
    family: R.familie.map(f => ({ id: f.id, rel: f.rel, niveau: f.niveau, show: !f.skjult, notify: !f.skjult, at: t - (f.niveau < 3 ? 35 : 140) * MIN })),
    agreement: { rod: r === 'veteran' ? 'Når en af os er rød, aflyser vi weekendens planer, og den, der er rød, går en tur alene først.' : 'Når en af os er rød, aflyser vi planerne og tager en tur hver for sig.', orange: 'Når en af os er orange, venter vi med svære samtaler til efter aftensmaden.', at: t - 5 * DAY },
    buddy: { mine: { type: 'ok', at: t - 26 * 60 * MIN }, theirs: { type: 'ok', at: t - 130 * MIN }, call: false },
    chats: Object.fromEntries(Object.entries(DEMO_CHAT[r]).map(([k, arr]) => [k, arr.map(m => ({ ...m, at: t + m.tid * MIN }))])),
    unread: { buddy: 1 }, groups: R.grupper.map(g => ({ ...g })),
    feed: DEMO_FEED.map(p => ({ ...p, at: t + p.tid * MIN })), reacts: {}, feedSeen: t - 2000 * MIN,
    plans: DEMO_PLANER[r].map((p, i) => ({ id: 'p' + i, date: dk(addDays(today, p.d)), kl: p.kl, t: p.t, hvem: p.hvem })),
    akt: {}, myAkt: [], kommune: R.kommune, loc: { mode: 'home' },
    mods: Object.fromEntries(MODULER.map(m => [m[0], true])), preset: 'alt',
    notif: Object.fromEntries(NOTIFS.map(n => [n[0], true])),
    consents: r === 'veteran'
      ? [{ id: 'c1', hvem: 'Lise', hvad: 'Tale med jobcentret om fleksjob', type: 'Partsrepræsentant (forvaltningsloven § 8)', til: t + 12 * DAY },
         { id: 'c2', hvem: 'Jens', hvad: 'Se min sundhedsjournal på sundhed.dk', type: 'Digital Fuldmagt', til: t + 58 * DAY }]
      : [{ id: 'c1', hvem: 'Mathias → Camilla', hvad: 'Camilla må tale med kommunen på Mathias\' vegne', type: 'Partsrepræsentant (forvaltningsloven § 8)', til: t + 40 * DAY }],
    goals: r === 'veteran' ? [{ id: 'g1', t: 'Ring til jobcentret om fleksjob', til: t + 3 * DAY, done: false }] : [{ id: 'g1', t: 'Book en samtale hos Familieenheden', til: t + 5 * DAY, done: false }],
    comps: [], meeting: { q: ['', '', ''], notes: '', aftalt: '', hvem: '', frist: '' }, invites: [],
    calMonth: 0, weekOff: 0, selDay: dk(today), dyk: Math.floor(t / DAY),
  };
  save();
}

/* ================================================================== katalog og sted */
const ITEMS = KATALOG.items;
const ITEM = id => ITEMS.find(i => i.id === id);
const REGION_NAVN = Object.fromEntries(KATALOG.regions.map(r => [r.id, r.name]));
const KOMMUNER = KOORD.kommuner.map(k => k.name).sort((a, b) => a.localeCompare(b, 'da'));
const regionOf = kommune => (KOORD.kommuner.find(k => k.name === kommune) || {}).region || null;
const koordOf = kommune => KOORD.kommuner.find(k => k.name === kommune);
const MG = () => S.role === 'paaroerende' ? 'paaroerende' : 'veteran';
const VIDSTE = KATALOG.didYouKnow.ids.map(ITEM).filter(i => i && i.didYouKnow);
const vidsteIdag = () => VIDSTE[(S.dyk || 0) % VIDSTE.length];

/* Hvor er brugeren? Hjemkommunen fra profilen er grundlaget; placeringen kommer i anden række. */
function here() {
  const home = S.kommune || role().kommune;
  const cur = S.loc && S.loc.mode !== 'home' && S.loc.kommune ? S.loc.kommune : home;
  return { home, homeRegion: regionOf(home), cur, curRegion: regionOf(cur), away: cur !== home };
}
/* Placér et tilbud/en aktivitet: 'cur' (her, hvor du er), 'home', 'land' (hele landet/online) eller 'other'. */
function placeOf(kommune, regionId) {
  const h = here();
  if (kommune === 'Online' || regionId === 'hele-landet' || (!kommune && !regionId)) return 'land';
  const reg = regionId || regionOf(kommune);
  if (h.away && (kommune === h.cur || (!kommune && reg === h.curRegion))) return 'cur';
  if (kommune === h.home || (!kommune && reg === h.homeRegion)) return 'home';
  if (h.away && reg === h.curRegion) return 'curRegion';
  if (reg === h.homeRegion) return 'homeRegion';
  return 'other';
}
const ORDER = ['cur', 'curRegion', 'home', 'homeRegion', 'land', 'other'];
function sectionHead(key) {
  const h = here();
  const m = {
    cur: [`Her, hvor du er: ${h.cur}`, 'Du er væk hjemmefra, så det kommer først', 'nav', ''],
    curRegion: [`Tæt på: ${REGION_NAVN[h.curRegion] || ''}`, 'I samme landsdel som du er nu', 'nav', ''],
    home: [h.away ? `Hjemme i ${h.home}` : `I ${h.home}, hvor du bor`, h.away ? 'Din hjemkommune, på en klar andenplads' : 'Din hjemkommune', 'home', 'home'],
    homeRegion: [`${REGION_NAVN[h.homeRegion] || 'Din landsdel'}`, 'Resten af din landsdel', 'home', 'home'],
    land: ['Hele landet og online', 'Gælder uanset hvor du er', 'compass', 'home'],
    other: ['Resten af landet', 'Længere væk', 'compass', 'home'],
  }[key];
  return `<div class="place"><span class="pin2 ${m[3]}">${svg(m[2])}</span><div><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div></div>`;
}
function bucket(list, keyFn) {
  const b = {}; list.forEach(x => { const k = keyFn(x); (b[k] = b[k] || []).push(x); });
  return ORDER.filter(k => b[k]).map(k => [k, b[k]]);
}
const itemPlace = i => placeOf(ITEM_KOMMUNE[i.id], i.regionId);

/* ================================================================== aktiviteter */
function aktDate(a) { if (a.serie) { const t0 = new Date(new Date().toDateString()); const nx = a.serie.map(fromDk).find(x => x >= t0); return nx || fromDk(a.serie[a.serie.length - 1]); } if (a.date) return fromDk(a.date); const d = new Date(); d.setHours(0, 0, 0, 0); return addDays(d, (a.dag - ((d.getDay() + 6) % 7) + 7) % 7); }
const allAkt = () => [...DEMO_AKT, ...(S.myAkt || [])].filter(a => !a.date || fromDk(a.date) >= addDays(new Date(new Date().toDateString()), 0));
const aktPlace = a => placeOf(a.by, a.by === 'Online' ? 'hele-landet' : (a.region || null));

/* ================================================================== notifikationer */
function notifs() {
  const out = [], hidden = { n: 0 }, h = here(), R = role();
  const add = (type, ic, color, t, small, href) => {
    const def = NOTIFS.find(n => n[0] === type);
    if (!on(def[4]) || !S.notif[type]) { hidden.n++; return; }
    out.push({ type, ic, color, t, small, href });
  };
  if (S.buddy.call) add('buddy', 'phone', 'var(--red)', `${P(S.buddy.theirs.from && typeof SEATS !== 'undefined' && SEATS[S.buddy.theirs.from] ? SEATS[S.buddy.theirs.from].p : R.buddy).navn} har trykket "Ring til mig"`, siden(S.buddy.theirs.at), '#/buddy');
  fam().filter(f => f.niveau <= 2 && !f.charging && f.show).forEach(f => {
    if (!f.notify) { hidden.n++; return; }
    add('familie', 'famkompas', FARVE(f.niveau), `${P(f.id).navn} er på trin ${f.niveau} i dag`, S.agreement ? 'Se jeres familieaftale' : 'Ingen aftale endnu', '#/familiekompas');
  });
  const akts = allAkt().sort((a, b) => aktDate(a) - aktDate(b));
  if (h.away) { const a = akts.find(a => a.by === h.cur); if (a) add('naer', 'nav', 'var(--petrol)', `I nærheden: ${a.titel}`, `${h.cur} · ${DAGE[(aktDate(a).getDay() + 6) % 7]} ${klTxt(a.kl)}`, '#/naer'); }
  { const a = akts.find(a => a.by === h.home); if (a) add('hjem', 'home', 'var(--mustard)', `${h.away ? 'Hjemme i ' + h.home : 'I ' + h.home}: ${a.titel}`, `${DAGE[(aktDate(a).getDay() + 6) % 7]} ${klTxt(a.kl)}`, '#/naer'); }
  const unread = Object.values(S.unread || {}).reduce((a, b) => a + b, 0);
  if (unread) add('chat', 'chat', 'var(--teal)', `${unread} ${unread === 1 ? 'ny besked' : 'nye beskeder'}`, S.discreet ? 'Åbn appen for at læse' : 'Fra ' + P(R.buddy).navn, '#/chat');
  const today = S.plans.filter(p => p.date === dk(new Date()));
  if (today.length) add('kalender', 'cal', 'var(--sage)', `I dag: ${today.length} ${today.length === 1 ? 'plan' : 'planer'}`, today.map(p => (p.kl || 'hele dagen') + ' ' + p.t).join(' · '), '#/');
  const nyt = S.feed.filter(p => p.at > S.feedSeen && p.fra !== R.mig).length;
  if (nyt) add('feed', 'feed', 'var(--petrol)', `${nyt} nye opslag i din kreds`, 'Ingen kommentarer, kun reaktioner', '#/buddynet');
  const v = vidsteIdag(); if (v) add('vidste', 'info', 'var(--red)', 'Vidste du at …', v.name, '#/tilbud/' + v.id);
  const quiet = S.quiet && (new Date().getHours() >= 22 || new Date().getHours() < 7);
  return { list: quiet ? out.filter(n => n.type === 'buddy') : out, hidden: hidden.n, quiet };
}

/* ================================================================== illustrationer (tegnede, ingen fotos) */
function hillsSVG() {
  return `<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 120 C60 70 120 80 180 105 S300 70 400 95 V200 H0z" fill="#b9cdb0"/>
    <path d="M0 145 C70 110 130 125 210 140 S330 110 400 128 V200 H0z" fill="#93b28c"/>
    <path d="M0 170 C80 140 160 160 230 165 S340 145 400 158 V200 H0z" fill="#6c9a6e"/>
    <path d="M0 188 C90 172 190 184 270 186 S360 176 400 182 V200 H0z" fill="#4f7d5a"/></svg>`;
}
function illu(name) {
  const sky = '<rect width="300" height="160" fill="#e8dccb"/>';
  const scenes = {
    skov: `${sky}<circle cx="235" cy="40" r="18" fill="#f1d9ae"/><path d="M0 120 C80 95 200 110 300 95 V160 H0z" fill="#93b28c"/>${[40, 80, 120, 175, 215, 255].map((x, i) => `<path d="M${x} ${118 - i % 2 * 8} l18 -55 l18 55z" fill="${i % 2 ? '#4f7d5a' : '#22403f'}"/><rect x="${x + 16}" y="${118 - i % 2 * 8}" width="4" height="12" fill="#5b4a3a"/>`).join('')}<path d="M110 160 C130 140 150 135 160 120" stroke="#cec5b8" stroke-width="10" fill="none"/>`,
    kaffe: `<rect width="300" height="160" fill="#cec5b8"/><rect x="0" y="110" width="300" height="50" fill="#bf8840"/><path d="M95 60 h80 v40 a30 30 0 0 1 -30 30 h-20 a30 30 0 0 1 -30 -30z" fill="#f6f0e8"/><path d="M175 72 a16 16 0 0 1 0 32" stroke="#f6f0e8" stroke-width="8" fill="none"/><path d="M118 50 c-6 -10 6 -14 0 -26M138 50 c-6 -10 6 -14 0 -26M158 50 c-6 -10 6 -14 0 -26" stroke="#56625f" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="135" cy="134" rx="62" ry="8" fill="#a8742f"/>`,
    sol: `<rect width="300" height="160" fill="#f1d9ae"/><circle cx="150" cy="105" r="42" fill="#bf8840"/>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return `<path d="M${150 - Math.cos(a) * 55} ${105 - Math.sin(a) * 55} L${150 - Math.cos(a) * 75} ${105 - Math.sin(a) * 75}" stroke="#bf8840" stroke-width="5" stroke-linecap="round"/>`; }).join('')}<path d="M0 115 C90 100 210 125 300 108 V160 H0z" fill="#6c9a6e"/>`,
    baad: `<rect width="300" height="160" fill="#dfe6e2"/><rect y="100" width="300" height="60" fill="#086a7a"/><path d="M0 112 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#5aa0ab" stroke-width="3" fill="none"/><path d="M110 98 h90 l-15 18 h-62z" fill="#22403f"/><path d="M152 96 V30 l40 60z" fill="#f6f0e8"/><path d="M148 96 V44 l-28 46z" fill="#cec5b8"/>`,
  };
  return `<svg viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[name] || scenes.skov}</svg>`;
}

/* ================================================================== skal */
const app = () => $('#app');
function toast(msg, ms = 2800) {
  $$('.toast').forEach(t => t.remove());
  const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
function sheet(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
  document.body.appendChild(bg);
  const close = () => bg.remove();
  onMount && onMount(bg.firstElementChild, close);
  return close;
}
const TABS = [
  ['familiekompas', 'famkompas', 'Familiekompas', () => on('familie') || on('kalender')],
  ['', 'house', 'Hjemmebasen', () => true],
  ['oplevelser', 'info', 'Oplevelser & tilbud', () => on('oplevelser')],
  ['buddynet', 'people', 'Buddy netværk', () => on('buddy') || on('chat') || on('feed')],
];
const GROUP = {
  familiekompas: 'familiekompas', importer: 'familiekompas',
  oplevelser: 'oplevelser', aktiviteter: 'oplevelser', naer: 'oplevelser', viden: 'oplevelser', veteranhjem: 'oplevelser', familietilbud: 'oplevelser',
  hjaelp: 'oplevelser', tilbud: 'oplevelser', ordninger: 'oplevelser', overblik: 'oplevelser',
  buddynet: 'buddynet', buddy: 'buddynet', chat: 'buddynet',
};
let curKey = '';
function shell(body, { title = '', icon = '', sub = '', fab = false } = {}) {
  const n = S.role ? notifs().list.length : 0;
  const grp = GROUP[curKey.split('/')[0]] ?? '';
  const unread = S.role ? Object.values(S.unread || {}).reduce((a, b) => a + b, 0) : 0;
  app().innerHTML = `<div class="hills">${hillsSVG()}</div>
    <header class="hdr"><button class="hbtn" id="menuBtn" aria-label="Menu">${svg('menu')}</button>
      <a class="mark" href="#/" aria-label="Hjemmebasen, forsiden">HJEMMEBASEN</a>
      ${S.role ? `<a class="hbtn" href="#/profil" aria-label="Profil${n ? ', ' + n + ' notifikationer' : ''}">${svg('user')}${n ? '<i class="dot"></i>' : ''}</a>` : '<span></span>'}</header>
    ${title ? `<div class="ptitle">${icon ? svg(icon) : ''}<h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>` : ''}
    <main class="${fab ? 'withfab' : ''}">${body}</main>
    ${S.role ? `<nav class="nav" aria-label="Hovedmenu"><div class="in">${TABS.filter(t => t[3]()).map(([h, ic, l]) => `<a href="#/${h}" class="${grp === h ? 'on' : ''}" aria-label="${l}">${svg(ic)}<span>${l}</span>${h === 'buddynet' && unread && on('chat') ? '<i class="dot"></i>' : ''}</a>`).join('')}</div></nav>` : ''}`;
  $('#menuBtn').onclick = drawer;
  window.scrollTo(0, 0);
}
const foot = () => `<div class="foot">Prototype af Hjemmebasen. Personer, planer og aktiviteter er fiktive. Hjælpekataloget er rigtigt, med kilde og dato.</div>`;
const helpLine = () => `<a class="helpline" href="#/hjaelp/akut">${svg('help')}Brug for hjælp nu?</a>`;
const backRow = (href, txt) => `<a class="backrow" href="${href}">${svg('back')}${esc(txt)}</a>`;

function drawer() {
  const bg = document.createElement('div'); bg.className = 'drawer-bg';
  const d = document.createElement('nav'); d.className = 'drawer'; d.setAttribute('aria-label', 'Menu');
  const hid = m => on(m) ? '' : '<span class="hid">skjult</span>';
  const L = (h, ic, t, m) => `<a class="li ${('#/' + h) === (location.hash || '#/') ? 'on' : ''}" href="#/${h}">${svg(ic)}<span class="grow">${t}</span>${m ? hid(m) : ''}</a>`;
  d.innerHTML = `<div class="mark">HJEMMEBASEN</div>
    <a class="call" href="#/hjaelp/akut" style="margin:0 0 8px">${svg('phone')}<div><b>Hjælp nu</b><span>Akutte numre, også uden login</span></div></a>
    ${S.role ? `${L('', 'house', 'Hjemmebasen')}${L('familiekompas', 'famkompas', 'Familiekompas', on('familie') || on('kalender') ? '' : 'familie')}${L('batteri', 'batt', 'Mit batteri', 'batteri')}
    ${L('oplevelser', 'info', 'Oplevelser & tilbud', 'oplevelser')}${L('naer', 'nav', 'I nærheden', 'oplevelser')}${L('buddynet', 'people', 'Buddy netværk', on('buddy') || on('chat') || on('feed') ? '' : 'buddy')}${L('chat', 'chat', 'Chat', 'chat')}
    <h6>Værktøjer</h6>${L('importer', 'camera', 'Kalender fra billede')}${L('moede', 'mic', 'Mødeledsager', 'vaerktoejer')}${L('samtykke', 'lock', 'Samtykke-pas', 'vaerktoejer')}${L('mission', 'flag', 'Næste mission', 'vaerktoejer')}
    <h6>Dig</h6>${L('notifikationer', 'bell', 'Notifikationer')}${L('profil', 'user', 'Profil og hvad du ser')}${L('snart', 'soon', 'Snart')}${L('om', 'info', 'Om Hjemmebasen')}
    <p class="tiny muted" style="margin:12px 8px">"Skjult" betyder kun, at du har valgt det fra på forsiden og i notifikationerne. Alt kan stadig åbnes herfra.</p>`
    : `${L('hjaelp', 'help', 'Hjælp og støtte')}${L('viden', 'info', 'Vidste du at')}${L('ordninger', 'book', 'Ordninger og rettigheder')}<a class="li" href="./">${svg('user')}<span class="grow">Log ind</span></a>`}`;
  const close = () => { bg.remove(); d.remove(); };
  bg.onclick = close; d.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.body.append(bg, d);
}

/* ================================================================== router */
const ROUTES = {
  '': home, 'batteri': batteri, 'familiekompas': familiekompas, 'importer': importer, 'importer/:id': importer,
  'oplevelser': oplevelser, 'aktiviteter': aktiviteter, 'naer': naer, 'viden': viden, 'veteranhjem': veteranhjem, 'familietilbud': familietilbud,
  'hjaelp': hjaelp, 'hjaelp/:id': behov, 'tilbud/:id': tilbud, 'ordninger': ordninger, 'overblik': overblik,
  'buddynet': buddynet, 'buddy': buddy, 'chat': chatList, 'chat/:id': chatRoom,
  'profil': profil, 'notifikationer': notifikationer, 'moede': moede, 'samtykke': samtykke, 'mission': mission,
  'snart': snart, 'snart/:id': snartDetalje, 'om': om,
};
const PUBLIC = ['hjaelp', 'hjaelp/:id', 'tilbud/:id', 'viden', 'ordninger'];
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/');
  let fn = null, key = '', arg;
  for (const k of Object.keys(ROUTES)) {
    if (k === '' ? h !== '' : k.split('/').length !== parts.length) continue;
    if (k.split('/').every((p, i) => p.startsWith(':') || p === parts[i])) { fn = ROUTES[k]; key = k; arg = parts[1] && decodeURIComponent(parts[1]); break; }
  }
  if (!fn) { fn = home; key = ''; }
  $$('.sheet-bg,.drawer,.drawer-bg').forEach(x => x.remove());
  if (!S.role && !PUBLIC.includes(key)) { curKey = ''; return login(); }
  curKey = h; fn(arg);
}
window.addEventListener('hashchange', route);
const rerender = () => route();

/* ================================================================== login */
function login() {
  const inv = new URLSearchParams(location.search).get('invitation');
  app().innerHTML = `<div class="hills">${hillsSVG()}</div><div class="login">
    <div class="mark">HJEMMEBASEN</div>
    <p class="muted" style="text-align:center;margin-top:-4px">Overblik, overskud og omsorg for veteraner og deres nærmeste.</p>
    ${inv ? `<div class="invite">${svg('check')}<div><b>Du er inviteret.</b><br><span class="small">Invitationen er åbnet via QR-koden. Vælg, hvordan du vil prøve appen.</span></div></div>` :
      `<div class="note">Hjemmebasen er lukket og kun for inviterede. I denne demo kan du gå direkte ind.</div>`}
    <div class="sec" style="margin:8px 4px 0">Hvordan vil du prøve den?</div>
    ${Object.entries(ROLLER).map(([k, r]) => `<button class="rolecard" data-role="${k}">${av(r.mig, 'lg')}
      <div class="grow"><b style="font-size:17px">${r.titel}</b><div class="small muted">Du er ${esc(r.person)}. ${esc(r.beskrivelse)}</div></div>${svg('chev', 'chev')}</button>`).join('')}
    <button class="rolecard" id="liveNew" style="background:var(--teal);color:var(--cream)"><span class="av lg" style="background:var(--mustard)">${svg('people')}</span><div class="grow"><b style="font-size:17px">Live-demo for 2–7 personer</b><div class="small" style="opacity:.9">Start et rum og vis QR-koden. I ser hinandens batteri og status og kan skrive sammen.</div></div>${svg('chev', 'chev')}</button>
    <p class="tiny muted">Rollen er et privat valg. Den bestemmer kun, hvad du ser først. Ingen får en titel som "veteran" eller "pårørende".</p>
    <a class="call" href="#/hjaelp" style="margin-top:auto">${svg('help')}<div><b>Brug for hjælp?</b><span>Hele hjælpekataloget virker uden login.</span></div></a>
    <p class="tiny muted" style="text-align:center">Prototype. Personerne er fiktive. Hjælpekataloget er rigtigt med kilde og dato. Alt gemmes kun på denne telefon.</p></div>`;
  $('#liveNew').onclick = () => liveNewRoom();
  $$('[data-role]').forEach(b => b.onclick = () => {
    startRole(b.dataset.role);
    history.replaceState(null, '', location.pathname + '#/');
    route(); toast(`Velkommen, ${P(role().mig).navn}.`);
  });
}

/* ================================================================== HJEMMEBASEN (forside) */
function calHTML() {
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + (S.calMonth || 0));
  const y = base.getFullYear(), m = base.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const planDays = new Set(S.plans.map(p => p.date)), today = dk(new Date());
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${pad(m + 1)}-${pad(d)}`;
    cells += `<button data-day="${key}" class="${planDays.has(key) ? 'plan' : ''} ${key === today ? 'today' : ''} ${key === S.selDay && key !== today ? 'sel' : ''}" aria-label="${d}. ${MDR[m]}${planDays.has(key) ? ', har planer' : ''}">${d}</button>`;
  }
  return `<div class="calhead"><button id="calPrev" aria-label="Forrige måned">${svg('left')}</button><b>${MDR[m]} ${y !== new Date().getFullYear() ? y : ''}</b><button id="calNext" aria-label="Næste måned">${svg('right')}</button></div>
    <div class="cal"><div class="wd">${['Ma', 'Ti', 'On', 'To', 'Fr', 'Lø', 'Sø'].map(x => `<span>${x}</span>`).join('')}</div><div class="days">${cells}</div></div>`;
}
function dayRowHTML(key) {
  const list = S.plans.filter(p => p.date === key).sort((a, b) => a.kl.localeCompare(b.kl));
  const isToday = key === dk(new Date());
  const d = fromDk(key);
  return `<div class="today-row"><div class="lbl2">${isToday ? 'I dag' : `${cap(DAGE[(d.getDay() + 6) % 7]).slice(0, 3)} ${d.getDate()}/${d.getMonth() + 1}`}</div>
    <div class="box">${list.length ? list.map(p => `<div><b>${esc(p.kl || 'Hele dagen')}</b> ${esc(p.t)}${dotsHTML(p.hvem)}</div>`).join('') : '<div class="muted">Ingen planer. Det er også en plan.</div>'}</div></div>`;
}
function home() {
  const R = role(), b = P(R.buddy);
  const low = fam().filter(f => f.show && f.notify && f.niveau <= 2 && !f.charging);
  const v = vidsteIdag();
  shell(`
    ${on('buddy') && S.buddy.call ? `<a class="banner" href="#/buddy">${svg('phone')}<div class="grow"><b>${esc(b.navn)} har trykket "Ring til mig"</b><div class="small">${siden(S.buddy.theirs.at)} · tryk for at se</div></div></a>` : ''}
    ${on('batteri') ? myBattHTML(S.level, { charging: S.charging, slider: true }) + `<div style="text-align:center;margin:-10px 0 16px;position:relative;z-index:1"><a class="btn sm cream" href="#/batteri">Lader op, printet og familieaftalen</a></div>` : ''}
    ${S.live ? liveBoxHTML() : ''}
    ${on('familie') && low.length ? `<a class="card cream" href="#/familiekompas" style="border-left:8px solid ${FARVE(low[0].niveau)}"><b>${esc(P(low[0].id).navn)} er på trin ${low[0].niveau} i dag.</b> <span class="muted small">${low.length > 1 ? `Også ${low.slice(1).map(f => P(f.id).navn).join(' og ')}. ` : ''}Se Familiekompas.</span></a>` : ''}
    ${on('kalender') ? `<div id="calBox">${calHTML()}</div><div id="dayBox">${dayRowHTML(S.selDay || dk(new Date()))}</div>` : ''}
    ${on('vidste') && v ? `<a class="red" href="#/tilbud/${v.id}"><h2>Vidste du at</h2><p>${esc(v.didYouKnow.replace(/^Vidste du,? at /i, '… '))}</p><span class="more">Læs mere</span></a>` : ''}
    ${!on('batteri') && !on('kalender') && !on('vidste') ? `<div class="card cream"><h2>Din forside er tom med vilje</h2><p class="small muted">Du har valgt det meste fra. Det, du har valgt til, finder du i bunden af skærmen. Skift det når som helst under Profil.</p><a class="btn sm teal" style="margin-top:10px" href="#/profil">Profil og hvad du ser</a></div>` : ''}
    ${helpLine()}${foot()}`);
  if (on('batteri')) bindSlider();
  if (on('kalender')) bindCal();
}
function bindCal() {
  const draw = () => { $('#calBox').innerHTML = calHTML(); bindCal(); };
  $('#calPrev').onclick = () => { S.calMonth = (S.calMonth || 0) - 1; save(); draw(); };
  $('#calNext').onclick = () => { S.calMonth = (S.calMonth || 0) + 1; save(); draw(); };
  $$('[data-day]').forEach(b => b.onclick = () => { S.selDay = b.dataset.day; save(); draw(); $('#dayBox').innerHTML = dayRowHTML(S.selDay); });
}

/* ------------------------------------------------------------------ mit batteri */
let ble = { dev: null, connected: false };
const SERVICE_UUID = '1a300673-d6c3-4bf5-9bb5-9d3d5cd6aff9', LEVEL_UUID = 'c798ba77-c6e0-4886-b877-6e8af5bc3d39';
function setLevel(l, src = 'app') {
  l = Math.max(1, Math.min(6, l | 0));
  if (l === S.level && !S.charging && src === S.levelSrc) return;
  S.level = l; S.charging = false; S.levelAt = now(); S.levelSrc = src; save(); vib(12); ls();
  const box = $('#myBatt'); if (box) { box.outerHTML = myBattHTML(S.level, { slider: true }); bindSlider(); }
  const cb = $('#chargeBtn'); if (cb) cb.textContent = '⚡ Lader op';
}
function bindSlider() {
  const sl = $('#lvlSlider'); if (!sl) return;
  const box = $('#myBatt');
  const preview = v => {
    $$('.mb-segs i', box).forEach((s, i) => s.classList.toggle('off', i + 1 > v));
    $('.mb-bolt', box).style.left = `calc(14px + (100% - 28px) * ${(v - 0.5) / 6})`;
    $('#lvlName').textContent = NIVEAU[v]; $('#lvlSub').textContent = `· trin ${v} af 6 ${'▮'.repeat(v)}${'▯'.repeat(6 - v)}`;
    sl.setAttribute('aria-valuetext', `Trin ${v} af 6, ${NIVEAU[v]}`);
  };
  let last = S.level;
  sl.oninput = () => { const v = +sl.value; if (v !== last) { last = v; vib(10); preview(v); } };
  sl.onchange = () => { setLevel(+sl.value, 'app'); toast(`Delt med familien: ${NIVEAU[S.level].toLowerCase()}, trin ${S.level} af 6`); };
}
async function connectBle() {
  if (!navigator.bluetooth) {
    sheet(`<h2>Bluetooth er ikke tilgængelig her</h2><p class="muted">Denne browser kan ikke tale med Bluetooth-enheder.</p>
      <div class="note" style="margin-top:12px"><b>iPhone:</b> Åbn Hjemmebasen i appen <b>Bluefy – Web BLE Browser</b>.<br><b>Android og computer:</b> Brug Chrome.</div>
      <button class="btn block teal" style="margin-top:14px" data-x>OK</button>`, (el, c) => $('[data-x]', el).onclick = c);
    return;
  }
  try {
    const dev = await navigator.bluetooth.requestDevice({ filters: [{ name: 'Batteriet' }, { services: [SERVICE_UUID] }], optionalServices: [SERVICE_UUID, 'battery_service'] });
    ble.dev = dev;
    dev.addEventListener('gattserverdisconnected', () => { ble.connected = false; renderBle(); toast('Batteriet-printet er afbrudt.'); });
    const server = await dev.gatt.connect();
    const ch = await (await server.getPrimaryService(SERVICE_UUID)).getCharacteristic(LEVEL_UUID);
    ch.addEventListener('characteristicvaluechanged', e => setLevel(e.target.value.getUint8(0), 'print'));
    await ch.startNotifications();
    const v = (await ch.readValue()).getUint8(0); if (v >= 1 && v <= 6) setLevel(v, 'print');
    try {
      const bc = await (await server.getPrimaryService('battery_service')).getCharacteristic('battery_level');
      ble.pct = (await bc.readValue()).getUint8(0);
      bc.addEventListener('characteristicvaluechanged', e => { ble.pct = e.target.value.getUint8(0); renderBle(); });
      await bc.startNotifications();
    } catch (e) {}
    ble.connected = true; renderBle(); toast('Forbundet. Skub lynet på printet.');
  } catch (e) { if (e.name !== 'NotFoundError') toast('Kunne ikke forbinde: ' + e.message, 4000); }
}
function renderBle() {
  const b = $('#bleBox'); if (!b) return;
  b.innerHTML = `<div class="row"><span class="av" style="background:${ble.connected ? 'var(--sage)' : 'var(--beige2)'};color:${ble.connected ? '#fff' : 'var(--teal)'}">${svg('bt')}</span><div class="grow"><b>${ble.connected ? 'Batteriet-printet er forbundet' : 'Brug dit fysiske Batteri'}</b>
    <div class="small muted">${ble.connected ? `Skub lynet, så følger appen med${ble.pct != null ? ' · printets batteri ' + ble.pct + ' %' : ''}` : 'Forbind via Bluetooth, så styrer skyderen på printet dit batteri her.'}</div></div>
    <button class="btn sm ${ble.connected ? '' : 'teal'}" id="bleBtn">${ble.connected ? 'Afbryd' : 'Forbind'}</button></div>`;
  $('#bleBtn').onclick = () => { if (ble.connected && ble.dev) ble.dev.gatt.disconnect(); else connectBle(); };
}
function batteri() {
  shell(`${myBattHTML(S.level, { charging: S.charging, slider: true })}
    <div class="card cream"><div class="row wrap"><button class="btn sm ${S.charging ? 'sage' : 'teal'}" id="chargeBtn">${S.charging ? 'Stop "Lader op"' : '⚡ Lader op'}</button>
      <span class="small muted grow">"Lader op" betyder: jeg hviler med vilje, lad mig være.</span></div>
      <p class="tiny muted" style="margin-top:10px">6 trin og ingen neutral midte, så du skal tage stilling til, om det hælder op eller ned. Antallet af streger viser niveauet, så farveblinde også kan bruge det.</p></div>
    <div class="card" id="bleBox"></div>
    <div class="sec">Familieaftalen</div>
    <div class="card"><p class="small muted">Lavet ${kort(S.agreement.at)}</p><h3>Når en af os er rød (1–2)</h3><p>${esc(S.agreement.rod)}</p><h3>Når en af os er orange (3)</h3><p>${esc(S.agreement.orange)}</p>
      <button class="btn sm cream" style="margin-top:12px" id="agrEdit">Ret aftalen</button></div>
    <div class="note"><b>Ingen overvågning.</b> Kun mellem personer, der begge har sagt ja. Intet smartwatch, ingen automatisk udledning af humør eller helbred. Idé: Katalin.</div>
    ${helpLine()}${foot()}`, { title: 'Mit batteri', icon: 'batt' });
  bindSlider(); renderBle();
  $('#chargeBtn').onclick = () => { S.charging = !S.charging; S.levelAt = now(); save(); ls(); batteri(); toast(S.charging ? '⚡ Lader op: "Jeg hviler med vilje, lad mig være."' : 'Batteriet vises igen'); };
  $('#agrEdit').onclick = agreementSheet;
}
function agreementSheet() {
  const a = S.agreement || { rod: '', orange: '' };
  sheet(`<h2>Familieaftalen</h2><p class="muted small">Skriv den sammen på en god dag. Den er valgfri.</p>
    <label class="lbl">Når en af os er rød (trin 1–2), så …</label><textarea id="aR">${esc(a.rod)}</textarea>
    <label class="lbl">Når en af os er orange (trin 3), så …</label><textarea id="aO">${esc(a.orange)}</textarea>
    <button class="btn teal block" style="margin-top:14px" id="aSave">Gem aftalen</button>`, (el, close) => {
    $('#aSave', el).onclick = () => { const r = $('#aR', el).value.trim(), o = $('#aO', el).value.trim(); if (!r && !o) return toast('Skriv mindst én linje.'); S.agreement = { rod: r, orange: o, at: now() }; save(); close(); rerender(); toast('Aftalen er gemt.'); };
  });
}

/* ================================================================== FAMILIEKOMPAS */
function familiekompas() {
  const R = role();
  const F = fam(), shown = F.filter(f => f.show), hiddenN = F.length - shown.length;
  const me = { id: R.mig, niveau: S.level, charging: S.charging };
  const wk = addDays(mondayOf(new Date()), 7 * (S.weekOff || 0));
  const todayK = dk(new Date());
  shell(`
    ${S.live ? liveBoxHTML(!on('familie')) : ''}${on('familie') ? `<div class="card"><h2 style="text-align:center;text-transform:uppercase;letter-spacing:.03em;font-weight:400">${S.live ? 'Rummets batterier' : 'Familie batteri'}</h2>
      <div class="fam-wrap">
        <button class="fbw" data-me>${fbHTML(me, P(R.mig).navn[0])}<small>Mig</small></button>
        ${shown.map(f => `<button class="fbw" data-fam="${f.id}" aria-label="${esc(P(f.id).navn)}: ${f.charging ? 'lader op' : 'trin ' + f.niveau}">${fbHTML(f, P(f.id).navn[0])}<small>${esc(P(f.id).navn)}${f.live ? ` · ${f.seat}` : ''}${f.notify ? '' : ' 🔕'}${f.live && f.status === 'call' ? ' 📞' : ''}${f.live && !f.online ? ' (væk)' : ''}</small></button>`).join('')}${S.live && !shown.length ? '<p class="small muted" style="width:100%;text-align:center">Ingen andre i rummet endnu.</p>' : ''}
        ${S.live ? `<button class="fbw add" data-liveqr aria-label="Få flere ind i rummet"><span class="fb">${svg('plus')}</span><small>Flere ind</small></button>` : `<button class="fbw add" id="famAdd" aria-label="Tilføj familiemedlem"><span class="fb">${svg('plus')}</span><small>Tilføj</small></button>`}</div>
      <div class="row wrap" style="justify-content:center;margin-top:10px"><button class="btn sm cream" id="famMan">${svg('eye')} Hvem ser jeg? ${hiddenN ? `(${hiddenN} skjult)` : ''}</button></div>
      ${shown.filter(f => f.niveau <= 3 && !f.charging).slice(0, 1).map(f => `<div class="note" style="margin:12px 0 0;background:var(--cream)"><b>${esc(P(f.id).navn)} er på trin ${f.niveau}.</b> Jeres aftale: "${esc(f.niveau <= 2 ? S.agreement.rod : S.agreement.orange)}"</div>`).join('')}</div>` : ''}
    ${on('kalender') ? `<div class="weekhead"><button id="wPrev" aria-label="Forrige uge">${svg('left')}</button><b>UGE ${isoWeek(wk)} <span class="small muted">· ${wk.getDate()}/${wk.getMonth() + 1} – ${addDays(wk, 6).getDate()}/${addDays(wk, 6).getMonth() + 1}</span></b><button id="wNext" aria-label="Næste uge">${svg('right')}</button></div>
      <div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(wk, i), k = dk(d); const ps = S.plans.filter(p => p.date === k).sort((a, b) => a.kl.localeCompare(b.kl));
        return `<div class="d ${k === todayK ? 'today' : ''}"><div class="n">${k === todayK ? 'I DAG' : cap(DAGE[i]).slice(0, 3)}<small>${d.getDate()}/${d.getMonth() + 1}</small></div><div>${ps.length ? ps.map(p => `<div class="p"><i>${esc(p.kl || 'hele dagen')}</i>${esc(p.t)}${dotsHTML(p.hvem)}</div>`).join('') : '<div class="p" style="opacity:.5">–</div>'}</div></div>`; }).join('')}</div>
      <div class="legend">${[R.mig, ...fam().filter(f => f.show).map(f => f.id)].map(id => `<span><i style="background:${P(id).farve}">${esc(P(id).navn[0])}</i>${esc(id === R.mig ? 'Mig' : P(id).navn)}</span>`).join('')}</div>
      <button class="btn block cream" id="wIcs" style="margin-bottom:14px;position:relative;z-index:1">${svg('cal')} Send ugen til telefonens kalender</button>
      <a class="card cream" href="#/importer/privat" style="display:flex;gap:14px;align-items:center"><span class="av" style="background:var(--petrol)">${svg('camera')}</span><div class="grow"><b>Tag et billede af en kalender</b><div class="small muted">Skolens ugeplan, træningstider eller et opslag. Du godkender hver linje, før den kommer i kalenderen.</div></div>${svg('chev', 'chev')}</a>` : ''}
    ${foot()}`, { title: 'Familiekompas', icon: 'famkompas', fab: on('kalender') });
  if (on('kalender')) {
    const f = document.createElement('button'); f.className = 'fab'; f.setAttribute('aria-label', 'Tilføj plan'); f.innerHTML = svg('plus'); f.onclick = planSheet; app().appendChild(f);
    $('#wPrev').onclick = () => { S.weekOff = (S.weekOff || 0) - 1; save(); familiekompas(); };
    $('#wNext').onclick = () => { S.weekOff = (S.weekOff || 0) + 1; save(); familiekompas(); };
    $('#wIcs').onclick = () => { const ks = [0, 1, 2, 3, 4, 5, 6].map(i => dk(addDays(wk, i))); shareICS(S.plans.filter(p => ks.includes(p.date)).map(p => ({ date: p.date, kl: p.kl, title: p.t })), `Hjemmebasen uge ${isoWeek(wk)}`, `hjemmebasen-uge${isoWeek(wk)}.ics`); };
  }
  if (on('familie')) {
    $$('[data-fam]').forEach(b => b.onclick = () => memberSheet(b.dataset.fam));
    const m = $('[data-me]'); if (m) m.onclick = () => { location.hash = '#/batteri'; };
    const fa = $('#famAdd'); if (fa) fa.onclick = addMemberSheet;
    $('#famMan').onclick = manageFamilySheet;
  }
}
function setVis(f, k, v) {
  if (f.live) { S.liveVis = S.liveVis || {}; const cur = { ...liveVis(f.seat) }; cur[k] = v; if (k === 'show' && !v) cur.notify = false; if (k === 'show' && v) cur.notify = true; S.liveVis[f.seat] = cur; }
  else { f[k] = v; if (k === 'show') f.notify = v; }
  save();
}
function memberSheet(id) {
  const f = fam().find(x => x.id === id); if (!f) return;
  sheet(`<div class="row">${av(id, 'lg')}<div class="grow"><h2 style="margin:0">${esc(P(id).navn)}</h2><div class="small muted">${esc(f.rel)} · delt ${siden(f.at)}</div></div></div>
    <div style="margin:16px 0 6px;display:flex;gap:16px;align-items:center">${fbHTML(f, P(id).navn[0])}<div><b style="font-size:20px">${f.charging ? 'Lader op' : NIVEAU[f.niveau]}</b><div class="small muted">${f.charging ? 'Hviler med vilje' : `Trin ${f.niveau} af 6`}</div></div></div>
    ${f.niveau <= 3 && !f.charging ? `<div class="note" style="margin-top:12px">Jeres aftale: "${esc(f.niveau <= 2 ? S.agreement.rod : S.agreement.orange)}"</div>` : ''}
    <div class="card cream list" style="margin-top:12px">
      <div class="set"><div class="grow"><b>Vis ${esc(P(id).navn)}s batteri</b><small>Slå fra, hvis det bliver for meget. Koblingen består.</small></div><button class="toggle ${f.show ? 'on' : ''}" data-t="show" aria-label="Vis batteri"></button></div>
      <div class="set ${f.show ? '' : 'off'}"><div class="grow"><b>Giv mig besked, når ${esc(P(id).navn)} er rød</b><small>Kun trin 1–2, aldrig mere</small></div><button class="toggle ${f.notify && f.show ? 'on' : ''}" data-t="notify" aria-label="Notifikation" ${f.show ? '' : 'disabled'}></button></div></div>
    <div class="row wrap"><a class="btn sm teal" href="#/chat${f.live ? '/live-' + f.seat : ''}">${svg('chat')} Skriv</a>${f.live ? '' : '<button class="btn sm" id="fRemove">Fjern koblingen</button>'}</div>
    <p class="tiny muted" style="margin-top:10px">${esc(P(id).navn)} får ikke besked, hvis du skjuler batteriet. Fjerner du koblingen, får den anden en neutral besked.</p>`, (el, close) => {
    $$('[data-t]', el).forEach(b => b.onclick = () => { const k = b.dataset.t; if (k === 'notify') { if (f.live) setVis(f, 'notify', !f.notify); else { f.notify = !f.notify; save(); } } else setVis(f, 'show', !f.show); close(); familiekompas(); memberSheet(id); });
    const fr = $('#fRemove', el); if (fr) fr.onclick = () => { S.family = S.family.filter(x => x.id !== id); save(); close(); familiekompas(); toast('Koblingen er fjernet.'); };
  });
}
function manageFamilySheet() {
  sheet(`<h2>Hvem ser jeg?</h2><p class="small muted">Slå batterier til og fra, så det ikke bliver overvældende. Notifikationer følger med, når et batteri er slået fra.</p>
    <div class="card cream list" style="margin-top:12px">${fam().map(f => `<div class="set">${av(f.id)}<div class="grow"><b>${esc(P(f.id).navn)}</b><small>${esc(f.rel)} · ${f.charging ? 'lader op' : 'trin ' + f.niveau}</small></div><button class="toggle ${f.show ? 'on' : ''}" data-s="${f.id}" aria-label="Vis ${esc(P(f.id).navn)}"></button></div>`).join('')}</div>
    <div class="row wrap"><button class="btn sm" id="allOn">Vis alle</button><button class="btn sm" id="allOff">Skjul alle</button></div>
    <button class="btn teal block" style="margin-top:14px" data-x>Færdig</button>`, (el, close) => {
    $$('[data-s]', el).forEach(b => b.onclick = () => { const f = fam().find(x => x.id === b.dataset.s); setVis(f, 'show', !f.show); b.classList.toggle('on'); });
    $('#allOn', el).onclick = () => { fam().forEach(f => setVis(f, 'show', true)); close(); familiekompas(); };
    $('#allOff', el).onclick = () => { fam().forEach(f => setVis(f, 'show', false)); close(); familiekompas(); };
    $('[data-x]', el).onclick = () => { close(); familiekompas(); };
  });
}
function addMemberSheet() {
  const code = 'HB-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  sheet(`<h2>Tilføj til familiens batteri</h2><p class="small muted">Send en kode. Koblingen sker først, når den anden også siger ja. Børn får en børneversion.</p>
    <div class="code" style="margin-top:12px">${code}</div><p class="tiny muted" style="margin:6px 0 14px;text-align:center">Virker én gang i 7 dage</p>
    <div class="card cream"><b>Demo: tilføj et fiktivt familiemedlem</b><label class="lbl">Navn</label><input id="mN" placeholder="Fx Freja"><label class="lbl">Relation</label><input id="mR" placeholder="Fx datter, 14">
    <button class="btn teal block" style="margin-top:12px" id="mOk">Tilføj (demo)</button></div>`, (el, close) => {
    $('#mOk', el).onclick = () => { const n = $('#mN', el).value.trim(); if (!n) return toast('Skriv et navn.');
      const id = 'x' + now(); const cols = ['#086a7a', '#bf8840', '#6c9a6e', '#7c1810', '#22403f'];
      PERSONER[id] = { navn: n, farve: cols[S.family.length % cols.length] }; S.extra = S.extra || {}; S.extra[id] = PERSONER[id];
      S.family.push({ id, rel: $('#mR', el).value.trim() || 'Familie', niveau: 1 + Math.floor(Math.random() * 6), show: true, notify: true, at: now() }); save(); close(); familiekompas(); toast(`${n} er tilføjet.`); };
  });
}
function planSheet(prefill = {}) {
  const R = role(); const people = [R.mig, ...fam().map(f => f.id)];
  sheet(`<h2>Ny plan</h2>
    <a class="card cream" href="#/importer/privat" style="display:flex;gap:12px;align-items:center;margin-bottom:6px">${svg('camera', 'chev')}<div class="grow"><b>Tag et billede i stedet</b><div class="small muted">Af en ugeplan eller et opslag</div></div></a>
    <label class="lbl">Hvad?</label><input id="pT" placeholder="Fx Oscar til svømning" value="${esc(prefill.t || '')}">
    <div class="row"><div class="grow"><label class="lbl">Dato</label><input id="pD" type="date" value="${prefill.date || S.selDay || dk(new Date())}"></div><div style="width:120px"><label class="lbl">Kl.</label><input id="pK" value="${prefill.kl || '10.00'}"></div></div>
    <label class="lbl">Hvem?</label><div class="chips" style="flex-wrap:wrap">${people.map(p => `<button class="chip ${p === R.mig ? 'on' : ''}" data-p="${p}">${esc(p === R.mig ? 'Mig' : P(p).navn)}</button>`).join('')}</div>
    <button class="btn teal block" style="margin-top:12px" id="pOk">Gem i kalenderen</button>`, (el, close) => {
    $$('[data-p]', el).forEach(b => b.onclick = () => b.classList.toggle('on'));
    $('#pOk', el).onclick = () => { const t = $('#pT', el).value.trim(); if (!t) return toast('Skriv, hvad planen er.');
      S.plans.push({ id: 'p' + now(), date: $('#pD', el).value, kl: $('#pK', el).value.trim().replace(':', '.'), t, hvem: $$('[data-p].on', el).map(b => b.dataset.p) }); save(); close(); rerender(); toast('Planen er gemt.'); };
  });
}

/* ================================================================== KALENDER FRA BILLEDE (OCR) */
let IMP = null; // { mode, step, rows, weekStart, ignored, imgUrl, canvas, defaults }
function importer(mode) {
  if (!IMP || (mode && IMP.mode !== mode && IMP.step === 'start') || (IMP.step === 'done' && mode)) IMP = { mode: mode || null, step: 'start' };
  if (mode && !IMP.mode) IMP.mode = mode;
  const steps = ['Hvem', 'Billede', 'Tjek', 'Godkend'];
  const idx = { start: IMP.mode ? 1 : 0, read: 1, check: 2, approve: 3, done: 3 }[IMP.step];
  const bar = `<div class="steps">${steps.map((s, i) => `<button class="${i === idx ? 'on' : ''}" disabled>${i + 1}. ${s}</button>`).join('')}</div>`;
  let body = '';
  if (IMP.step === 'start' && !IMP.mode) {
    body = `<p class="muted" style="margin:0 6px 14px">Tag et billede af en kalender. Appen læser den på telefonen, og du godkender hver linje, før noget gemmes.</p>
      <button class="card cream" data-mode="privat" style="width:100%;display:flex;gap:14px;align-items:center"><span class="av lg" style="background:var(--sage)">${svg('user')}</span><div class="grow"><b style="font-size:18px">Til min egen kalender</b><div class="small muted">Privat. Fx skolens ugeplan, træningstider eller et opslag fra veteranhjemmet.</div></div>${svg('chev', 'chev')}</button>
      <button class="card cream" data-mode="udbyder" style="width:100%;display:flex;gap:14px;align-items:center"><span class="av lg" style="background:var(--petrol)">${svg('flag')}</span><div class="grow"><b style="font-size:18px">Som udbyder til det offentlige program</b><div class="small muted">For verificerede organisationer: kommuner, veteranhjem og foreninger lægger ugens program ind.</div></div>${svg('chev', 'chev')}</button>`;
  } else if (IMP.step === 'start') {
    body = `<div class="card cream"><h2>${IMP.mode === 'privat' ? 'Til min egen kalender' : 'Til det offentlige program'}</h2>
      ${IMP.mode === 'udbyder' ? `<p class="small muted">Du udgiver som <b>Veteranhjem (eksempel)</b> · verificeret organisation (demo). Kun verificerede organisationer kan gøre aktiviteter offentlige.</p>` : '<p class="small muted">Kun du og dem, du vælger, ser planerne.</p>'}
      <p style="margin-top:10px">Bedst: et skærmbillede eller et skarpt foto, hvor ugedagene (Mandag, Tirsdag …) står som overskrifter.</p>
      <label class="btn teal block" style="margin-top:14px">${svg('camera')} Tag billede eller vælg fra telefonen<input type="file" id="impFile" accept="image/*" hidden></label>
      <div class="sec" style="font-size:16px;margin:16px 0 6px">Eller prøv med et rigtigt opslag</div>
      <div class="row wrap"><button class="btn sm cream" data-sample="demo/ugekalender-uge49.png">Ugekalender 30/11–6/12</button><button class="btn sm cream" data-sample="demo/maanedskalender-december.png">Månedskalender december</button><button class="btn sm cream" id="impDemo">Uden billede</button></div>
      <p class="tiny muted" style="margin-top:6px">Opslagene er Veteranhjem Aarhus' offentlige kalendere, brugt som testbilleder.</p>
      <p class="tiny muted" style="margin-top:10px">Billedet forlader aldrig telefonen. ${S.ocrOffline ? 'Tekstgenkendelsen er gemt på telefonen og virker også uden net.' : 'Tekstgenkendelsen (Tesseract.js, dansk) kører lokalt og henter ca. 6 MB første gang. Derefter virker den også uden net.'}</p></div>
      <button class="btn sm" id="impBack">Skift: ${IMP.mode === 'privat' ? 'som udbyder' : 'til min egen kalender'}</button>`;
  } else if (IMP.step === 'read') {
    body = `<div class="card cream" style="text-align:center"><h2>Læser kalenderen …</h2><p class="small muted" id="impMsg">Forbereder billedet …</p>
      <div style="height:12px;border-radius:6px;background:var(--beige2);overflow:hidden;margin-top:14px"><i id="impBar" style="display:block;height:100%;width:2%;background:var(--sage);transition:width .3s"></i></div>
      ${IMP.imgUrl ? `<img src="${IMP.imgUrl}" alt="Dit billede" style="width:100%;border-radius:14px;margin-top:14px">` : ''}</div>`;
  } else if (IMP.step === 'check') {
    body = checkHTML();
  } else if (IMP.step === 'approve') {
    body = approveHTML();
  } else if (IMP.step === 'done') {
    const n = IMP.added || 0;
    body = `<div class="card cream" style="text-align:center"><span class="av lg" style="background:var(--sage);margin:0 auto 10px">${svg('check')}</span><h2>${n} ${n === 1 ? 'aktivitet' : 'aktiviteter'} ${IMP.mode === 'privat' ? 'er lagt i din kalender' : 'er udgivet i programmet'}</h2>
      <p class="small muted">${IMP.mode === 'privat' ? 'Du finder dem i Familiekompas og på forsiden.' : 'De ses under Aktiviteter og I nærheden, sorteret efter hvor folk bor og er.'}</p>
      <button class="btn redb block" id="impIcs" style="margin-top:14px">${svg('cal')} Læg dem i telefonens kalender</button>
      <p class="tiny muted" style="margin-top:6px">iPhone, Google og Outlook. Du får en kalenderfil (.ics), som telefonen spørger, om den må tilføje.</p>
      <div class="row wrap" style="justify-content:center;margin-top:12px"><a class="btn teal" href="${IMP.mode === 'privat' ? '#/familiekompas' : '#/aktiviteter'}">Se dem</a><button class="btn" id="impAgain">Nyt billede</button></div></div>`;
  }
  shell(bar + body + foot(), { title: 'Kalender fra billede', icon: 'camera' });
  $$('[data-mode]').forEach(b => b.onclick = () => { IMP.mode = b.dataset.mode; importer(); });
  const back = $('#impBack'); if (back) back.onclick = () => { IMP.mode = IMP.mode === 'privat' ? 'udbyder' : 'privat'; importer(); };
  const f = $('#impFile'); if (f) f.onchange = () => f.files[0] && runOcr(f.files[0]);
  const dm = $('#impDemo'); if (dm) dm.onclick = runDemoOcr;
  $$('[data-sample]').forEach(b => b.onclick = async () => { try { const blob = await (await fetch(b.dataset.sample)).blob(); runOcr(blob); } catch (e) { toast('Kunne ikke hente eksemplet.'); } });
  if (IMP.step === 'check') bindCheck();
  if (IMP.step === 'approve') bindApprove();
  const again = $('#impAgain'); if (again) again.onclick = () => { IMP = { mode: IMP.mode, step: 'start' }; importer(); };
  const ib = $('#impIcs'); if (ib) ib.onclick = () => shareICS(IMP.lastOut || [], 'Hjemmebasen: ' + (IMP.mode === 'privat' ? 'mine planer' : 'program'));
}
function toRows(entries, kind) {
  return entries.map((e, i) => ({ id: 'r' + i, kind: kind === 'month' ? (e.weekly ? 'weekly' : 'date') : 'week',
    on: !e.struck && !!e.title && e.notice !== 'aflysning', dayIndex: e.dayIndex, date: e.date || null, title: e.title, place: e.place || '',
    start: e.start || '', end: e.end || '', struck: !!e.struck, uncertain: !!e.uncertain, notice: e.notice || null, conf: e.conf }));
}
/* Kendte ord til retning af OCR-fejl: ord fra hjælpekatalogets tekster, ugedage og måneder. */
const KNOWN_WORDS = (() => {
  const w = new Set([...DAGE, ...MDR, 'åben', 'åbent', 'lukket', 'ændret', 'tilmelding', 'husk', 'veteranhjemmet', 'veteranhjem', 'café', 'kaffe', 'fællesspisning', 'pårørendegruppe', 'julefrokost', 'nytårsaften', 'juleaften']);
  const txt = ITEMS.map(i => [i.name, i.provider, i.description, ...(i.canDo || []), ...(i.who || []), i.howTo].join(' ')).join(' ').toLowerCase();
  txt.split(/[^a-zæøåé]+/).forEach(x => { if (x.length >= 4) w.add(x); });
  return w;
})();
function postProcess(res) {
  const rows = toRows(res.entries, res.kind);
  return BCKalender.correctTitles(rows, { dict: (S && S.ocrDict) || {}, known: KNOWN_WORDS });
}
function applyResult(res) {
  IMP.kind = res.kind; IMP.rows = postProcess(res); IMP.ignored = res.ignored || [];
  if (res.kind === 'month') { IMP.month = res.month; IMP.year = res.year; IMP.monthGuessed = res.monthGuessed; IMP.monthFromGrid = res.monthFromGrid; }
  else { IMP.weekStart = res.weekStart || mondayOf(new Date()); IMP.weekGuessed = !!res.weekStart; }
  IMP.step = 'check'; importer();
}
async function runOcr(file) {
  if (IMP.imgUrl) URL.revokeObjectURL(IMP.imgUrl);
  IMP.imgUrl = URL.createObjectURL(file); IMP.demo = false; IMP.step = 'read'; importer();
  try {
    const res = await BCKalender.runImport(file, { onProgress: (msg, p) => { const m = $('#impMsg'), b = $('#impBar'); if (m) m.textContent = msg; if (b) b.style.width = Math.round(p * 100) + '%'; } });
    cacheOcr();
    applyResult(res);
  } catch (e) {
    IMP.step = 'start'; importer();
    sheet(`<h2>Det lykkedes ikke at læse billedet</h2><p>${esc(e.message || e)}</p><p class="small muted" style="margin-top:8px">Prøv et skarpere billede taget lige forfra, eller et skærmbillede. Du kan også skrive planerne ind selv.</p>
      <div class="row wrap" style="margin-top:14px"><button class="btn teal" data-x>Prøv igen</button><button class="btn" data-man>Skriv selv</button></div>`, (el, c) => { $('[data-x]', el).onclick = c; $('[data-man]', el).onclick = () => { c(); applyResult({ kind: 'week', entries: [], ignored: [], weekStart: null }); }; });
  }
}
function runDemoOcr() {
  const fx = window.DEMO_OCR; if (!fx) return toast('Demo-data mangler.');
  const layout = BCKalender.detectLayout(fx.words, fx.width, fx.height);
  const entries = [], ignored = [];
  for (const col of fx.columns) {
    const struckLine = col.lines.find(l => /dokk1/i.test(l.text)); // overstregningen måles på billedets pixels; her er den kendt fra testen
    const r = BCKalender.parseColumn(col.lines, { dayIndex: col.dayIndex, redRatio: b => (struckLine && b.y0 <= struckLine.y0 && b.y1 >= struckLine.y1 ? 0.09 : 0) });
    entries.push(...r.entries); ignored.push(...r.ignored);
  }
  if (IMP.imgUrl) URL.revokeObjectURL(IMP.imgUrl);
  IMP.imgUrl = null; IMP.demo = true;
  applyResult({ kind: 'week', entries, ignored, weekStart: BCKalender.guessWeekStart({ dayNumbers: layout.dayNumbers, month: layout.month, year: layout.year, today: new Date() }) });
}
/* Gem tekstgenkendelsen på telefonen efter første brug, så den også virker uden net */
const OCR_FILES = ['vendor/tesseract/tesseract.min.js', 'vendor/tesseract/worker.min.js', 'vendor/tesseract/core/tesseract-core-lstm.wasm.js', 'vendor/tesseract/core/tesseract-core-simd-lstm.wasm.js', 'vendor/tesseract/lang/dan.traineddata.gz', 'kalender-import.js'];
async function cacheOcr() { try { if (!window.caches) return; const c = await caches.open('hjemmebasen-ocr'); const have = await Promise.all(OCR_FILES.map(f => c.match(f))); const miss = OCR_FILES.filter((f, i) => !have[i]); if (miss.length) await c.addAll(miss); S.ocrOffline = true; save(); } catch (e) {} }
/* Datoer, som en linje bliver til. Faste ugentlige aktiviteter springes over på dage, hvor kalenderen selv melder lukket/pause. */
const sigWords = t => String(t).toLowerCase().split(/[^a-zæøå0-9]+/).filter(w => w.length >= 5 && !['veteranhjemmet', 'veteranhjem'].includes(w));
function expand() {
  const out = [], skipped = [], dups = [];
  // Datoer i gitteret, der taler om det samme som en fast aktivitet: aflysninger ("lukket i dag") og særlige
  // udgaver ("Fællesspisning: Julefrokost") erstatter den faste aktivitet den dag.
  const cancels = IMP.rows.filter(r => r.kind === 'date' && (r.notice === 'aflysning' || r.on));
  for (const r of IMP.rows.filter(r => r.on)) {
    let dates = [];
    if (r.kind === 'week') dates = [dk(addDays(IMP.weekStart, r.dayIndex))];
    else if (r.kind === 'date') dates = [r.date];
    else { const dim = new Date(IMP.year, IMP.month + 1, 0).getDate(); for (let d = 1; d <= dim; d++) { const x = new Date(IMP.year, IMP.month, d); if ((x.getDay() + 6) % 7 === r.dayIndex) dates.push(dk(x)); } }
    for (const date of dates) {
      if (r.kind === 'weekly') { const w = sigWords(r.title); const c = cancels.find(c => c.date === date && sigWords(c.title).some(x => w.includes(x))); if (c) { skipped.push({ date, title: r.title, why: c.notice === 'aflysning' ? c.title : 'erstattet af "' + c.title + '"' }); continue; } }
      const item = { date, kl: r.start.replace(':', '.'), slut: r.end.replace(':', '.'), title: r.title, place: r.place, weekly: r.kind === 'weekly' };
      // Dubletter: findes den allerede i kalenderen/programmet (samme dag, samme tid, næsten samme titel)?
      const existing = IMP.mode === 'privat' ? S.plans.map(p => ({ date: p.date, kl: p.kl, title: p.t })) : S.myAkt.map(x => ({ date: x.date, kl: x.kl, title: x.titel }));
      if (existing.some(e => e.date === date && (e.kl || '') === item.kl && BCKalender.similarity(e.title.replace(/\s*\(.*\)$/, ''), item.title) >= 0.8)
        || out.some(o => o.date === date && o.kl === item.kl && BCKalender.similarity(o.title, item.title) >= 0.8)) { if (!IMP.keepDups) { dups.push(item); continue; } }
      out.push(item);
    }
  }
  out.sort((a, b) => a.date.localeCompare(b.date) || a.kl.localeCompare(b.kl));
  return { out, skipped, dups };
}
function rowEditor(r) {
  const daySel = `<select data-k="dayIndex" aria-label="Ugedag" style="flex:1">${DAGE.map((d, j) => `<option value="${j}" ${j === r.dayIndex ? 'selected' : ''}>${r.kind === 'weekly' ? 'hver ' : ''}${d}</option>`).join('')}</select>`;
  return `<div class="card" style="padding:12px 14px;${r.notice === 'aflysning' ? 'background:#e9c9c0;' : r.uncertain && r.on ? 'background:#efdfae;' : ''}${r.on ? '' : 'opacity:.6;'}" data-row="${r.id}">
    <div class="row" style="align-items:flex-start"><input type="checkbox" data-k="on" ${r.on ? 'checked' : ''} style="width:24px;height:24px;margin-top:10px;flex:none;padding:0" aria-label="Tag med">
      <div class="grow"><input data-k="title" value="${esc(r.title)}" aria-label="Titel" placeholder="Titel">
        <div class="row" style="margin-top:6px"><input data-k="start" value="${esc(r.start)}" style="width:82px" aria-label="Start" placeholder="hele dagen"><span>–</span><input data-k="end" value="${esc(r.end)}" style="width:82px" aria-label="Slut" placeholder="slut">
          ${r.kind === 'date' ? `<input type="date" data-k="date" value="${r.date}" style="flex:1" aria-label="Dato">` : daySel}</div>
        <input data-k="place" value="${esc(r.place)}" placeholder="Sted (valgfrit)" style="margin-top:6px" aria-label="Sted">
        <div class="tags">${r.struck ? '<span class="tag" style="background:var(--red);color:#fff">Overstreget i billedet</span>' : ''}${r.notice === 'aflysning' ? '<span class="tag" style="background:var(--red);color:#fff">Aflysning eller lukning</span>' : ''}${r.notice === 'ændring' ? '<span class="tag" style="background:#e3c56f">Ændring: tjek tiden</span>' : ''}${r.uncertain && !r.notice ? '<span class="tag" style="background:#e3c56f">Usikker læsning</span>' : ''}${!r.start ? '<span class="tag">Ingen tid fundet</span>' : ''}${r.note ? `<span class="tag" style="background:#e3c56f">${esc(r.note)}</span>` : ''}${r.fixedFrom ? `<span class="tag" title="Læst som: ${esc(r.fixedFrom)}">Rettet fra "${esc(r.fixedFrom.slice(0, 28))}${r.fixedFrom.length > 28 ? '…' : ''}"</span>` : ''}${r.dup ? '<span class="tag" style="background:var(--teal);color:#fff">Findes allerede</span>' : ''}${r.conf != null ? `<span class="tag">Sikkerhed ${r.conf} %</span>` : ''}</div></div></div></div>`;
}
function checkHTML() {
  const n = IMP.rows.filter(r => r.on).length, unc = IMP.rows.filter(r => r.on && r.uncertain).length;
  let head, list;
  if (IMP.kind === 'month') {
    head = `<div class="card cream chkhead"><div><b>Månedskalender: ${cap(MDR[IMP.month])} ${IMP.year}</b><div class="small muted">${IMP.monthGuessed ? 'Måneden kunne ikke læses. Tjek den.' : IMP.monthFromGrid ? 'Fundet ud fra datoerne i gitteret' : 'Fundet i billedets titel'}</div></div>
      <div class="pick"><select id="cMonth" aria-label="Måned">${MDR.map((m, i) => `<option value="${i}" ${i === IMP.month ? 'selected' : ''}>${m}</option>`).join('')}</select><input id="cYear" value="${IMP.year}" inputmode="numeric" aria-label="År" style="max-width:110px"></div></div>`;
    const weekly = IMP.rows.filter(r => r.kind === 'weekly'), dated = IMP.rows.filter(r => r.kind === 'date').sort((a, b) => a.date.localeCompare(b.date));
    list = (weekly.length ? `<div class="sec" style="font-size:19px">Hver uge i ${MDR[IMP.month]}</div><p class="small muted" style="margin:-4px 8px 8px;position:relative;z-index:1">Gentages på alle ugedagene i måneden. Er der en aflysning en bestemt dag, springes den over.</p>` +
      [0, 1, 2, 3, 4, 5, 6].map(i => { const rs = weekly.filter(r => r.dayIndex === i); return rs.length ? `<div class="sec" style="font-size:16px;margin:12px 8px 6px">Hver ${DAGE[i]}</div>` + rs.map(rowEditor).join('') : ''; }).join('') : '') +
      (dated.length ? `<div class="sec" style="font-size:19px">Enkelte datoer</div>` + dated.map(r => { const d = fromDk(r.date); return `<div class="small" style="margin:10px 8px 4px;font-weight:600;position:relative;z-index:1">${cap(DAGE[(d.getDay() + 6) % 7])} ${d.getDate()}. ${MDR[d.getMonth()]}</div>` + rowEditor(r); }).join('') : '');
  } else {
    const ws = IMP.weekStart, past = addDays(ws, 6) < new Date(new Date().toDateString());
    head = `<div class="card cream chkhead"><div><b>Ugekalender: uge ${isoWeek(ws)}</b><div class="small muted">Mandag ${ws.getDate()}. ${MDR[ws.getMonth()]} ${ws.getFullYear()}${IMP.weekGuessed ? ' · fundet ud fra datoerne i billedet' : ''}</div></div>
      <label class="small" style="display:grid;gap:4px">Ugens mandag<input type="date" id="cWeek" value="${dk(ws)}" aria-label="Ugens mandag"></label>
      ${past ? `<p class="small" style="margin-top:8px;color:var(--red)">Ugen er allerede gået.</p><button class="btn sm teal" id="cThis" style="margin-top:6px">Flyt til denne uge (uge ${isoWeek(new Date())})</button>` : ''}</div>`;
    list = [0, 1, 2, 3, 4, 5, 6].map(i => { const rs = IMP.rows.filter(r => r.dayIndex === i); return `<div class="sec" style="font-size:18px;margin:16px 6px 8px">${cap(DAGE[i])} ${addDays(ws, i).getDate()}/${addDays(ws, i).getMonth() + 1}</div>` + (rs.length ? rs.map(rowEditor).join('') : '<p class="small muted" style="margin:0 8px;position:relative;z-index:1">Intet læst denne dag.</p>'); }).join('');
  }
  return `<div class="note"><b>Tjek, hvad jeg har læst.</b> Ret det, der er forkert, og fjern fluebenet ved det, der ikke skal med. Gule linjer er jeg i tvivl om, og røde er aflysninger, som er fravalgt. Intet gemmes, før du godkender på næste skridt.</div>
    ${IMP.demo ? `<div class="note" style="background:var(--cream)">Demo: en rigtig tekstlæsning af et skærmbillede af Veteranhjem Aarhus' ugekalender (19.–25. oktober 2026), gemt i BuddyChat-testene.</div>` : ''}
    ${head}${IMP.imgUrl ? `<details class="card"><summary>Vis mit billede</summary><img src="${IMP.imgUrl}" alt="" style="width:100%;border-radius:12px;margin-top:10px"></details>` : ''}
    ${list}
    <button class="btn block cream" id="cAdd" style="margin-top:12px;position:relative;z-index:1">${svg('plus')} Tilføj en linje, jeg ikke fandt</button>
    ${IMP.ignored && IMP.ignored.length ? `<details class="card" style="margin-top:14px"><summary>Tekst, jeg ikke kunne placere (${IMP.ignored.length})</summary><ul class="small" style="padding-left:18px;margin-top:8px">${IMP.ignored.map(x => `<li>${esc(cap(DAGE[x.dayIndex] || ''))}: "${esc(x.text)}"</li>`).join('')}</ul></details>` : ''}
    <button class="btn teal block" id="cNext" style="margin-top:14px;position:relative;z-index:1">Videre: ${n} valgt${unc ? `, heraf ${unc} usikre` : ''}</button>`;
}
function readRows() {
  $$('[data-row]').forEach(card => { const r = IMP.rows.find(x => x.id === card.dataset.row);
    $$('[data-k]', card).forEach(inp => { const k = inp.dataset.k; r[k] = k === 'on' ? inp.checked : k === 'dayIndex' ? +inp.value : inp.value.trim(); });
    if (r.kind === 'date' && r.date) r.dayIndex = (fromDk(r.date).getDay() + 6) % 7; });
}
function bindCheck() {
  $$('[data-k="on"]').forEach(c => c.onchange = () => { readRows(); const y = window.scrollY; importer(); window.scrollTo(0, y); });
  const w = $('#cWeek'); if (w) w.onchange = e => { readRows(); if (e.target.value) { IMP.weekStart = mondayOf(fromDk(e.target.value)); IMP.weekGuessed = false; } importer(); };
  const th = $('#cThis'); if (th) th.onclick = () => { readRows(); IMP.weekStart = mondayOf(new Date()); IMP.weekGuessed = false; importer(); };
  const cm = $('#cMonth'), cy = $('#cYear');
  const setMonth = () => { readRows(); const m = +cm.value, y = +cy.value || IMP.year;
    IMP.rows.filter(r => r.kind === 'date').forEach(r => { const d = fromDk(r.date); const nd = new Date(y, m, Math.min(d.getDate(), new Date(y, m + 1, 0).getDate())); r.date = dk(nd); r.dayIndex = (nd.getDay() + 6) % 7; });
    IMP.month = m; IMP.year = y; IMP.monthGuessed = false; importer(); };
  if (cm) { cm.onchange = setMonth; cy.onchange = setMonth; }
  $('#cAdd').onclick = () => { readRows(); IMP.rows.push({ id: 'r' + now(), kind: IMP.kind === 'month' ? 'date' : 'week', on: true, dayIndex: 0, date: IMP.kind === 'month' ? dk(new Date(IMP.year, IMP.month, 1)) : null, title: '', place: '', start: '10:00', end: '', struck: false, uncertain: false, notice: null, conf: null }); importer(); window.scrollTo(0, document.body.scrollHeight); };
  $('#cNext').onclick = () => {
    readRows();
    const bad = IMP.rows.filter(r => r.on && (!r.title || (r.start && !/^\d{1,2}[:.]\d{2}$/.test(r.start))));
    if (bad.length) return toast(`${bad.length} valgte ${bad.length === 1 ? 'linje mangler' : 'linjer mangler'} titel eller har en tid, jeg ikke forstår (skriv fx 10:00).`, 3800);
    if (!IMP.rows.some(r => r.on)) return toast('Vælg mindst én linje.');
    IMP.step = 'approve'; importer();
  };
}
function approveHTML() {
  const { out, skipped, dups } = expand();
  const R = role(), d = IMP.defaults || (IMP.defaults = { by: IMP.mode === 'udbyder' ? 'Aarhus' : '', m: ['v', 'p'], vis: 'offentlig', hvem: [R.mig] });
  const people = [R.mig, ...fam().map(f => f.id)];
  const dates = [...new Set(out.map(o => o.date))];
  return `<div class="note">${out.length ? `<b>Sidste skridt.</b> Sådan kommer det til at se ud: ${out.length} ${out.length === 1 ? 'aktivitet' : 'aktiviteter'} på ${dates.length} ${dates.length === 1 ? 'dag' : 'dage'}. Tryk "Godkend", når det er rigtigt.` : `<b>Intet nyt.</b> Alt i billedet findes allerede ${IMP.mode === 'privat' ? 'i din kalender' : 'i programmet'}.`}</div>
    ${dups.length || IMP.keepDups ? `<div class="card cream"><b>${IMP.keepDups ? 'Dubletter tages med' : `${dups.length} findes allerede ${IMP.mode === 'privat' ? 'i din kalender' : 'i programmet'}`}</b><div class="small muted">${IMP.keepDups ? 'Du har valgt at lægge dem ind alligevel.' : 'Samme dag, samme tid og næsten samme titel. De springes over, så intet kommer dobbelt.'}</div>
      <button class="btn sm" id="aDups" style="margin-top:8px">${IMP.keepDups ? 'Spring dubletter over' : 'Tag dem med alligevel'}</button></div>` : ''}
    ${skipped.length ? `<details class="card cream"><summary>${skipped.length} faste aktiviteter springes over pga. aflysninger og særlige dage i kalenderen</summary><ul class="small" style="padding-left:18px;margin-top:8px">${skipped.map(s => `<li>${fromDk(s.date).getDate()}/${fromDk(s.date).getMonth() + 1}: ${esc(s.title)} <span class="muted">(${esc(s.why)})</span></li>`).join('')}</ul></details>` : ''}
    ${IMP.mode === 'privat' ? `<div class="card cream"><b>Hvem gælder det?</b><div class="chips" style="flex-wrap:wrap;margin-top:8px">${people.map(p => `<button class="chip ${d.hvem.includes(p) ? 'on' : ''}" data-h="${p}">${esc(p === R.mig ? 'Mig' : P(p).navn)}</button>`).join('')}</div></div>` :
    `<div class="card cream"><b>Udgives som Veteranhjem (eksempel)</b>
      <label class="lbl">Kommune</label><select id="aBy">${KOMMUNER.map(k => `<option ${k === d.by ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <label class="lbl">For hvem?</label><div class="chips">${[['v', 'Veteraner'], ['p', 'Pårørende'], ['b', 'Børn og unge']].map(([k, l]) => `<button class="chip ${d.m.includes(k) ? 'on' : ''}" data-m="${k}">${l}</button>`).join('')}</div>
      <label class="lbl">Synlighed</label><div class="chips"><button class="chip ${d.vis === 'offentlig' ? 'on' : ''}" data-v="offentlig">Offentlig</button><button class="chip ${d.vis === 'medlemmer' ? 'on' : ''}" data-v="medlemmer">Kun medlemmer</button></div></div>`}
    <div class="week" style="max-height:58vh;overflow:auto">${dates.map(k => { const day = fromDk(k), rs = out.filter(o => o.date === k);
      return `<div class="d"><div class="n">${cap(DAGE[(day.getDay() + 6) % 7]).slice(0, 3)}<small>${day.getDate()}/${day.getMonth() + 1}</small></div><div>${rs.map(o => `<div class="p"><i>${o.kl ? esc(o.kl) + (o.slut ? '–' + esc(o.slut) : '') : 'hele dagen'}</i>${esc(o.title)}${o.place ? ` <span class="tiny" style="opacity:.75">· ${esc(o.place)}</span>` : ''}${o.weekly ? ' <span class="tiny" style="opacity:.6">↻</span>' : ''}</div>`).join('')}</div></div>`; }).join('')}</div>
    <p class="tiny muted" style="margin:-6px 8px 12px;position:relative;z-index:1">↻ = fast ugentlig aktivitet fra billedet</p>
    <div class="row wrap" style="position:relative;z-index:1"><button class="btn" id="aBack">${svg('back')} Tilbage og ret</button>${out.length ? `<button class="btn teal grow" id="aOk">${svg('check')} Godkend ${out.length} og ${IMP.mode === 'privat' ? 'læg i min kalender' : 'udgiv'}</button>` : `<a class="btn teal grow" href="${IMP.mode === 'privat' ? '#/familiekompas' : '#/aktiviteter'}">Færdig</a>`}</div>`;
}
function bindApprove() {
  const d = IMP.defaults;
  $$('[data-h]').forEach(b => b.onclick = () => { const p = b.dataset.h; d.hvem = d.hvem.includes(p) ? d.hvem.filter(x => x !== p) : [...d.hvem, p]; b.classList.toggle('on'); });
  $$('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m; d.m = d.m.includes(k) ? d.m.filter(x => x !== k) : [...d.m, k]; b.classList.toggle('on'); });
  $$('[data-v]').forEach(b => b.onclick = () => { d.vis = b.dataset.v; $$('[data-v]').forEach(x => x.classList.toggle('on', x === b)); });
  const by = $('#aBy'); if (by) by.onchange = () => d.by = by.value;
  $('#aBack').onclick = () => { IMP.step = 'check'; importer(); };
  const ad = $('#aDups'); if (ad) ad.onclick = () => { IMP.keepDups = !IMP.keepDups; importer(); };
  const okB = $('#aOk'); if (okB) okB.onclick = () => {
    const { out } = expand(); const t = now();
    out.forEach((o, i) => {
      if (IMP.mode === 'privat') S.plans.push({ id: 'i' + t + '_' + i, date: o.date, kl: o.kl, t: o.title + (o.place ? ` (${o.place})` : ''), hvem: d.hvem.length ? d.hvem : [role().mig], src: 'billede' });
      else S.myAkt.push({ id: 'i' + t + '_' + i, titel: o.title, org: 'Veteranhjem (eksempel)', by: d.by, date: o.date, dag: (fromDk(o.date).getDay() + 6) % 7, kl: o.kl, slut: o.slut, sted: o.place, m: d.m.length ? d.m : ['v'], vis: d.vis, kommer: 0, maaske: 0, src: 'billede' });
    });
    S.ocrDict = S.ocrDict || {}; IMP.rows.filter(r => r.on && r.title).forEach(r => { S.ocrDict[r.title] = (S.ocrDict[r.title] || 0) + 1; });
    IMP.added = out.length; IMP.lastOut = out; save(); vib(30); IMP.step = 'done'; importer();
  };
}


/* ================================================================== kalenderfil (.ics) til iPhone, Google og Outlook */
const ICS_TZ = 'BEGIN:VTIMEZONE\r\nTZID:Europe/Copenhagen\r\nBEGIN:DAYLIGHT\r\nTZOFFSETFROM:+0100\r\nTZOFFSETTO:+0200\r\nTZNAME:CEST\r\nDTSTART:19700329T020000\r\nRRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU\r\nEND:DAYLIGHT\r\nBEGIN:STANDARD\r\nTZOFFSETFROM:+0200\r\nTZOFFSETTO:+0100\r\nTZNAME:CET\r\nDTSTART:19701025T030000\r\nRRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU\r\nEND:STANDARD\r\nEND:VTIMEZONE\r\n';
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const icsFold = l => { const out = []; while (l.length > 74) { out.push(l.slice(0, 74)); l = ' ' + l.slice(74); } out.push(l); return out.join('\r\n'); };
/* items: [{ date: 'YYYY-MM-DD', kl: '10.00' | '', slut: '14.00' | '', title, place }] */
function makeICS(items, name) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const ev = items.map((o, i) => {
    const d = o.date.replace(/-/g, '');
    const t = (o.kl || '').replace(/[.:]/, ''), e = (o.slut || '').replace(/[.:]/, '');
    let when;
    if (/^\d{4}$/.test(t)) {
      let end = /^\d{4}$/.test(e) && e > t ? e : pad(Math.min(23, +t.slice(0, 2) + 1)) + t.slice(2);
      when = `DTSTART;TZID=Europe/Copenhagen:${d}T${t}00\r\nDTEND;TZID=Europe/Copenhagen:${d}T${end}00`;
    } else { const nd = dk(addDays(fromDk(o.date), 1)).replace(/-/g, ''); when = `DTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${nd}`; }
    return ['BEGIN:VEVENT', `UID:hb-${d}-${t || 'dag'}-${i}-${Math.random().toString(36).slice(2, 8)}@hjemmebasen`, `DTSTAMP:${stamp}`, when, icsFold(`SUMMARY:${icsEsc(o.title)}`), o.place ? icsFold(`LOCATION:${icsEsc(o.place)}`) : '', 'END:VEVENT'].filter(Boolean).join('\r\n');
  });
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Hjemmebasen//DA\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n${icsFold('X-WR-CALNAME:' + icsEsc(name))}\r\nX-WR-TIMEZONE:Europe/Copenhagen\r\n${ICS_TZ}${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`;
}
async function shareICS(items, name, file = 'hjemmebasen.ics') {
  if (!items.length) return toast('Der er ingen planer at sende.');
  const blob = new Blob([makeICS(items, name)], { type: 'text/calendar;charset=utf-8' });
  // iPhone: del-arket kan sende filen direkte til Kalender. Ellers hentes filen, og telefonen spørger, om begivenhederne skal tilføjes.
  try {
    const f = new File([blob], file, { type: 'text/calendar' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: name }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(`${items.length} ${items.length === 1 ? 'begivenhed' : 'begivenheder'} klar til din kalender`);
}

/* ================================================================== OPLEVELSER & TILBUD */
function locBar() {
  const h = here();
  return `<button class="locbar" id="locBtn" style="width:100%">${svg('pin')}<span class="grow">${h.away ? `Du er i <b>${esc(h.cur)}</b> · bor i ${esc(h.home)}` : `Du er hjemme i <b>${esc(h.home)}</b>`}</span><span class="small" style="text-decoration:underline">Skift</span></button>`;
}
function locSheet() {
  const h = here();
  sheet(`<h2>Hvor er du?</h2><p class="small muted">Din hjemkommune fra profilen er grundlaget. Er du væk hjemmefra, viser appen først det, der er tæt på dig, og derefter din hjemkommune.</p>
    <div class="card cream list" style="margin-top:12px">
      <button class="li" data-l="home">${svg('home', 'chev')}<div class="grow"><b>Jeg er hjemme</b><div class="small muted">${esc(h.home)}</div></div>${!h.away ? svg('check', 'chev') : ''}</button>
      <button class="li" data-l="gps">${svg('nav', 'chev')}<div class="grow"><b>Brug min placering</b><div class="small muted">Spørger om lov. Finder den nærmeste af ${BYER.length} større byer. Gemmes ikke.</div></div></button></div>
    <label class="lbl">Eller vælg selv, hvor du er</label><select id="lManual"><option value="">Vælg kommune</option>${KOMMUNER.map(k => `<option ${S.loc && S.loc.mode === 'manual' && S.loc.kommune === k ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <button class="btn block" style="margin-top:10px" id="lKbh">Demo: Jeg er i København i dag</button>`, (el, close) => {
    const set = (loc, msg) => { S.loc = loc; save(); close(); rerender(); const n = notifs().list.find(x => x.type === 'naer'); toast(n ? `${msg} · ${n.t}` : msg, 3600); };
    $('[data-l="home"]', el).onclick = () => set({ mode: 'home' }, `Hjemme i ${h.home}`);
    $('[data-l="gps"]', el).onclick = () => {
      if (!navigator.geolocation) return toast('Placering er ikke tilgængelig i denne browser.');
      navigator.geolocation.getCurrentPosition(p => {
        const { latitude: la, longitude: lo } = p.coords;
        const best = BYER.map(([n, a, b]) => [n, Math.hypot(a - la, (b - lo) * Math.cos(la * Math.PI / 180))]).sort((x, y) => x[1] - y[1])[0];
        set(best[0] === h.home ? { mode: 'home' } : { mode: 'gps', kommune: best[0], at: now() }, `Nærmeste by: ${best[0]}`);
      }, () => toast('Du sagde nej til placering. Vælg selv i listen.'), { timeout: 8000, maximumAge: 600000 });
    };
    $('#lManual', el).onchange = e => e.target.value && set(e.target.value === h.home ? { mode: 'home' } : { mode: 'manual', kommune: e.target.value }, `Du er i ${e.target.value}`);
    $('#lKbh', el).onclick = () => set(h.home === 'København' ? { mode: 'manual', kommune: 'Aarhus' } : { mode: 'manual', kommune: 'København' }, h.home === 'København' ? 'Du er i Aarhus' : 'Du er i København');
  });
}
function bindLoc() { const b = $('#locBtn'); if (b) b.onclick = locSheet; }
function oplevelser() {
  const v = vidsteIdag();
  const T = [
    ['aktiviteter', 't-teal', 'activity', 'Aktiviteter & oplevelser', 'Find fællesskab og nye oplevelser'],
    ['hjaelp', 't-mustard', 'help', 'Hjælp & støtte', 'Få hjælp og støtte, når du har brug for det'],
    ['naer', 't-petrol', 'pin', 'I nærheden', 'Se tilbud og aktiviteter tæt på dig'],
    ['viden', 't-sage', 'book', 'Viden & information', 'Læs om rettigheder, støtte og muligheder'],
    ['veteranhjem', 't-mustard', 'home', 'Veteranhjem & centre', 'Find veteranhjem og centre tæt på'],
    ['familietilbud', 't-petrol', 'family', 'Familie & pårørende', 'Støtte og aktiviteter for hele familien'],
  ];
  shell(`${locBar()}
    ${v && on('vidste') ? `<a class="red" href="#/tilbud/${v.id}"><h2>Vidste du at</h2><p>${esc(v.didYouKnow.replace(/^Vidste du,? at /i, '… '))}</p><span class="more">Læs mere</span></a>` : ''}
    <div class="tiles">${T.map(([h, c, ic, b, s]) => `<a class="tile ${c}" href="#/${h}"><span class="ic">${svg(ic)}</span><div><b>${b}</b><span>${s}</span></div></a>`).join('')}</div>
    ${helpLine()}${foot()}`, { title: 'Oplevelser & tilbud', icon: 'info' });
  bindLoc();
}
/* Samme titel, sted, tid og ugedag på flere datoer (fx fra en månedskalender) vises som én serie. */
function seriesOf(list) {
  const groups = {}, out = [];
  for (const a of list) {
    if (!a.date) { out.push(a); continue; }
    const k = [a.titel, a.by, a.kl, a.org, (fromDk(a.date).getDay() + 6) % 7].join('|');
    (groups[k] = groups[k] || []).push(a);
  }
  for (const g of Object.values(groups)) {
    if (g.length < 2) { out.push(g[0]); continue; }
    g.sort((x, y) => x.date.localeCompare(y.date));
    out.push({ ...g[0], id: 'serie-' + g[0].id, serie: g.map(x => x.date) });
  }
  return out;
}
function aktCard(a) {
  const st = S.akt[a.id], d = aktDate(a);
  const kommer = a.kommer + (st === 'deltag' ? 1 : 0), maaske = a.maaske + (st === 'maaske' ? 1 : 0);
  return `<div class="card act"><div class="when">${a.serie ? `Hver ${DAGE[(d.getDay() + 6) % 7]} · ${a.serie.length} datoer: ${a.serie.map(x => fromDk(x).getDate() + '/' + (fromDk(x).getMonth() + 1)).join(', ')} ·` : a.date ? `${cap(DAGE[(d.getDay() + 6) % 7])} ${d.getDate()}. ${MDR[d.getMonth()]}` : `Hver ${DAGE[a.dag]} · næste gang ${d.getDate()}. ${MDR[d.getMonth()].slice(0, 3)}.`} ${esc(klTxt(a.kl))}${a.slut ? '–' + esc(a.slut.replace(':', '.')) : ''}</div>
    <h2 style="margin:4px 0 2px">${esc(a.titel)}</h2><div class="small muted">${esc(a.org)} · ${esc(a.by)}${a.sted ? ', ' + esc(a.sted) : ''} ${a.src === 'billede' ? '<span class="eks">FRA BILLEDE</span>' : '<span class="eks">EKSEMPEL</span>'}</div>
    <div class="tags">${a.drop ? '<span class="tag">Drop-in</span>' : ''}${a.ingenTilm ? '<span class="tag">Ingen tilmelding</span>' : ''}${a.fam ? '<span class="tag">Familievenlig</span>' : ''}${a.alder ? `<span class="tag">Børn ${a.alder[0]}–${a.alder[1]} år</span>` : ''}${a.vis === 'medlemmer' ? '<span class="tag">Kun medlemmer</span>' : ''}<span class="tag">Du behøver ikke fortælle din historie</span></div>
    <div class="small">Kommer: ${kommer} · Måske: ${maaske}${a.min ? ` · <span class="muted">kører, hvis mindst ${a.min} er interesserede</span>` : ''}</div>
    <div class="row wrap" style="margin-top:10px"><button class="btn sm ${st === 'deltag' ? 'sage' : 'cream'}" data-a="${a.id}" data-s="deltag">${st === 'deltag' ? '✔ Deltager' : 'Deltag'}</button>
      <button class="btn sm ${st === 'maaske' ? 'teal' : 'cream'}" data-a="${a.id}" data-s="maaske">Måske</button>${on('buddy') || on('chat') ? `<button class="btn sm cream" data-tag="${a.id}">Tag mig med</button>` : ''}<button class="btn sm cream" data-cal="${a.id}">${svg('cal')}</button></div></div>`;
}
function bindAkt() {
  const all = allAkt();
  $$('[data-a]').forEach(b => b.onclick = () => { const id = b.dataset.a, s = b.dataset.s; S.akt[id] = S.akt[id] === s ? null : s; save(); rerender(); if (S.akt[id]) toast(s === 'deltag' ? 'Du er meldt til. Kunne du alligevel ikke? Helt i orden.' : 'Markeret som måske.'); });
  $$('[data-tag]').forEach(b => b.onclick = () => { const a = seriesOf(all).find(x => x.id === b.dataset.tag) || all.find(x => x.id === b.dataset.tag); addMsg('buddy', role().mig, `Skal vi tage derhen sammen? ${a.titel}, ${DAGE[(aktDate(a).getDay() + 6) % 7]} kl. ${a.kl} i ${a.by}.`); toast(`Sendt til ${P(role().buddy).navn}.`); setTimeout(() => addMsg('buddy', role().buddy, 'Ja, jeg tager med. (demo)'), 2500); });
  $$('[data-cal]').forEach(b => b.onclick = () => { const a = seriesOf(all).find(x => x.id === b.dataset.cal) || all.find(x => x.id === b.dataset.cal); const dates = a.serie || [dk(aktDate(a))];
    dates.forEach(dd => S.plans.push({ id: 'p' + now() + dd, date: dd, kl: a.kl, t: a.titel + ' (' + a.by + ')', hvem: [role().mig] })); save(); toast(dates.length > 1 ? `${dates.length} datoer lagt i din kalender.` : 'Lagt i din kalender.'); });
}
function aktiviteter() {
  const f = S.aktFilt || { m: '' };
  const list = seriesOf(allAkt().filter(a => !f.m || a.m.includes(f.m))).sort((a, b) => aktDate(a) - aktDate(b));
  shell(`${backRow('#/oplevelser', 'Oplevelser & tilbud')}${locBar()}
    <div class="chips">${[['', 'Alle'], ['v', 'Veteran'], ['p', 'Pårørende'], ['b', 'Børn og unge']].map(([k, l]) => `<button class="chip ${f.m === k ? 'on' : ''}" data-m="${k}">${l}</button>`).join('')}</div>
    ${bucket(list, aktPlace).map(([k, arr]) => sectionHead(k) + arr.map(aktCard).join('')).join('') || '<div class="empty">Ingen aktiviteter med det filter.</div>'}
    <div class="row wrap" style="position:relative;z-index:1"><a class="btn teal" href="#/importer/udbyder">${svg('camera')} Udbyder: læg program ind fra billede</a><button class="btn" id="newAkt">${svg('plus')} Opret aktivitet</button><a class="btn" href="#/overblik">Overblik</a></div>
    <div class="note" style="margin-top:12px"><b>Ingen skyld.</b> Ingen påmindelse om, at man udeblev. Aktiviteterne mærket EKSEMPEL er fiktive. I den rigtige app lægger kommuner, veteranhjem og foreninger selv ugens program ind.</div>${foot()}`,
  { title: 'Aktiviteter & oplevelser', icon: 'activity' });
  bindLoc(); bindAkt();
  $$('[data-m]').forEach(b => b.onclick = () => { f.m = b.dataset.m; S.aktFilt = f; save(); aktiviteter(); });
  $('#newAkt').onclick = () => sheet(`<h2>Opret aktivitet</h2><label class="lbl">Titel</label><input id="nT" placeholder="Fx Gåtur ved stranden">
    <div class="row"><div class="grow"><label class="lbl">Dato</label><input id="nD" type="date" value="${dk(addDays(new Date(), 2))}"></div><div style="width:110px"><label class="lbl">Kl.</label><input id="nK" value="10.00"></div></div>
    <label class="lbl">Kommune</label><select id="nB">${KOMMUNER.map(k => `<option ${k === here().cur ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <button class="btn teal block" style="margin-top:12px" id="nOk">Opret</button><p class="tiny muted" style="margin-top:8px">Synlighed: kun medlemmer. Kun verificerede organisationer kan gøre aktiviteter offentlige.</p>`, (el, close) => {
    $('#nOk', el).onclick = () => { const t = $('#nT', el).value.trim(); if (!t) return toast('Giv aktiviteten en titel.');
      S.myAkt.push({ id: 'm' + now(), titel: t, org: P(role().mig).navn + ' (dig)', by: $('#nB', el).value, date: $('#nD', el).value, dag: 0, kl: $('#nK', el).value, m: ['v', 'p'], vis: 'medlemmer', kommer: 0, maaske: 0 }); save(); close(); aktiviteter(); toast('Aktiviteten er oprettet.'); };
  });
}
function koordCard(kommune) {
  const k = koordOf(kommune); if (!k) return '';
  return `<div class="card cream offer"><h3>Veterankontakt i ${esc(kommune)} Kommune</h3>
    ${k.hasCoordinator && (k.phones.length || k.emails.length) ? `<div class="row wrap" style="margin-top:8px">${k.phones.map(p => `<a class="btn sm redb" href="${telHref(p)}">${svg('phone')} ${esc(p)}${k.phoneNote ? ' (' + esc(k.phoneNote) + ')' : ''}</a>`).join('')}${k.emails.map(e => `<a class="btn sm" href="mailto:${esc(e)}">${esc(e)}</a>`).join('')}</div>` :
      '<p class="small" style="margin-top:6px">Ingen kontakt på Veterancentrets liste. Ring til kommunens hovednummer og spørg efter veteranindsatsen.</p>'}
    <div class="src">Kilde: <a href="${KOORD.source}" target="_blank" rel="noopener">Veterancentret: Kommunale indsatser</a> (listen opdateret ${KOORD.sourceUpdated}, tjekket ${KOORD.verified}). ${esc(KOORD.note)}</div></div>`;
}
function naer() {
  const h = here(), akts = seriesOf(allAkt()).sort((a, b) => aktDate(a) - aktDate(b));
  const items = ITEMS.filter(i => ITEM_KOMMUNE[i.id] || i.regionId !== 'hele-landet');
  const block = (key, kommune) => {
    const a = akts.filter(x => aktPlace(x) === key || (key === 'cur' && x.by === kommune) || (key === 'home' && x.by === kommune)).filter((x, i, arr) => arr.indexOf(x) === i);
    const it = items.filter(i => itemPlace(i) === key || (key === 'cur' && itemPlace(i) === 'curRegion') || (key === 'home' && itemPlace(i) === 'homeRegion'));
    return sectionHead(key) + koordCard(kommune) + (a.length ? a.slice(0, 4).map(aktCard).join('') : '') + (it.length ? it.map(i => offerCard(i)).join('') : '') + (!a.length && !it.length ? '<p class="small muted" style="margin:0 8px 12px">Ingen lokale tilbud i kataloget her endnu.</p>' : '');
  };
  shell(`${backRow('#/oplevelser', 'Oplevelser & tilbud')}${locBar()}
    ${h.away ? block('cur', h.cur) : ''}${block('home', h.home)}
    <div class="note">Rækkefølgen følger din hjemkommune og, når du er væk, dit valg af sted. Intet er skjult: alle tilbud findes under Hjælp & støtte.</div>${foot()}`, { title: 'I nærheden', icon: 'pin' });
  bindLoc(); bindAkt();
}
function catalogList(title, icon, filter, intro) {
  const list = ITEMS.filter(filter).sort((a, b) => (b.priority || 0) - (a.priority || 0));
  shell(`${backRow('#/oplevelser', 'Oplevelser & tilbud')}${locBar()}<p class="muted" style="margin:0 6px 10px;position:relative;z-index:1">${intro}</p>
    ${bucket(list, itemPlace).map(([k, arr]) => sectionHead(k) + arr.map(i => offerCard(i)).join('')).join('')}${foot()}`, { title, icon });
  bindLoc();
}
function veteranhjem() { return catalogList('Veteranhjem & centre', 'home', i => /veteranhjem|veterancent|veteranbasen|vesterhavsgaarden|veterancaf|veteran-oasen|veteranhaven/i.test(i.id + ' ' + i.name), 'Steder, hvor du kan komme forbi og møde andre. Det tætteste står først.'); }
function familietilbud() { return catalogList('Familie & pårørende', 'family', i => i.needs.includes('familie') || i.needs.includes('boern'), 'Støtte til partnere, forældre, børn og unge.'); }
function viden() {
  shell(`${S.role ? backRow('#/oplevelser', 'Oplevelser & tilbud') : backRow('./', 'Til login')}
    <a class="card cream" href="#/ordninger" style="display:flex;align-items:center;gap:12px"><span class="av" style="background:var(--sage)">§</span><div class="grow"><b>Ordninger og rettigheder</b><div class="small muted">Kort fortalt, med lovgrundlag og kilde</div></div>${svg('chev', 'chev')}</a>
    <div class="sec">Vidste du at</div>
    ${VIDSTE.map(i => `<a class="red" href="#/tilbud/${i.id}" style="padding:18px 20px"><p>${esc(i.didYouKnow)}</p><span class="more">Læs mere</span></a>`).join('')}${foot()}`, { title: 'Viden & information', icon: 'book', sub: `${VIDSTE.length} ting, mange ikke ved` });
}

/* ------------------------------------------------------------------ hjælp (katalog) */
function offerCard(i, full = false) {
  const c = i.contact || {}, srcs = String(i.source || '').split(' · ').filter(Boolean);
  const kom = ITEM_KOMMUNE[i.id];
  return `<div class="card offer">${i.hub ? '<span class="start">START HER</span>' : ''}<h3>${esc(i.name)}</h3>
    <div class="small muted">${esc(i.provider || '')}${kom ? ' · ' + esc(kom) : i.region && i.regionId !== 'hele-landet' ? ' · ' + esc(i.region) : ''}</div>
    <p style="margin-top:8px">${esc(i.description)}</p>
    ${full || i.hub ? `${i.canDo && i.canDo.length ? `<h4>Det kan de gøre for dig</h4><ul>${i.canDo.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${i.who && i.who.length ? `<h4>Hvem kan få det</h4><ul>${i.who.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${i.howTo ? `<h4>Sådan kommer du i gang</h4><p>${esc(i.howTo)}</p>` : ''}
      ${i.lawRef ? `<p class="small" style="margin-top:6px"><b>Lovgrundlag:</b> ${esc(i.lawRef)}</p>` : ''}
      ${c.hours ? `<p class="small" style="margin-top:6px"><b>Åbent:</b> ${esc(c.hours)}</p>` : ''}${c.address ? `<p class="small"><b>Adresse:</b> ${esc(c.address)}</p>` : ''}
      ${i.note ? `<p class="small muted" style="margin-top:6px">${esc(i.note)}</p>` : ''}` : (i.howTo ? `<p class="small muted" style="margin-top:4px">${esc(i.howTo)}</p>` : '')}
    <div class="row wrap" style="margin-top:10px">${c.phone ? `<a class="btn sm redb" href="${telHref(c.phone)}">${svg('phone')} ${esc(c.phone)}</a>` : ''}${(c.extraPhones || []).filter(() => full).map(x => `<a class="btn sm" href="${telHref(x.phone)}">${esc(x.label)}: ${esc(x.phone)}</a>`).join('')}${c.web ? `<a class="btn sm cream" href="${esc(c.web)}" target="_blank" rel="noopener">Hjemmeside</a>` : ''}${!full ? `<a class="btn sm cream" href="#/tilbud/${i.id}">Mere</a>` : ''}</div>
    ${full ? `<div class="src">Kilde: ${srcs.map(s => /^https?:/.test(s) ? `<a href="${esc(s)}" target="_blank" rel="noopener">${esc(s.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</a>` : esc(s)).join(' · ')} · tjekket ${esc(i.verified)}</div>` : ''}</div>`;
}
function hjaelp() {
  const vc = ITEM('veterancentret'), h = S.role ? here() : null;
  shell(`${S.role ? backRow('#/oplevelser', 'Oplevelser & tilbud') : backRow('./', 'Til login')}
    <a class="call" href="tel:72819700">${svg('phone')}<div class="grow"><b>Ring til Forsvarets Veterancenter</b><span>72 81 97 00 · døgnet rundt · du kan være anonym</span></div></a>
    <div class="sec">Hvad har du brug for?</div>
    <div class="need">${KATALOG.needs.map(n => `<button data-b="${n.id}" class="${n.id === 'akut' ? 'nu' : ''}"><span class="ic">${svg(n.icon)}</span>${esc(n.title)}</button>`).join('')}</div>
    <input id="hs" placeholder="Søg i al hjælp, fx psykolog, job, børn" style="margin-top:14px;position:relative;z-index:1" aria-label="Søg">
    <div id="hsRes" style="position:relative;z-index:1"></div>
    ${h ? `<div class="sec">Din kommune</div>${h.away ? koordCard(h.cur) : ''}${koordCard(h.home)}` : ''}
    <div class="sec">Start her</div>${offerCard(vc)}
    <div class="note">${esc(KATALOG.disclaimer)} Hjemmebasen er ikke et behandlingstilbud.</div>${foot()}`, { title: 'Hjælp & støtte', icon: 'help', sub: `${ITEMS.length} tilbud med kilde og dato` });
  $$('[data-b]').forEach(b => b.onclick = () => location.hash = '#/hjaelp/' + b.dataset.b);
  $('#hs').oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    $('#hsRes').innerHTML = q.length < 2 ? '' : `<div class="card list" style="margin-top:10px">${ITEMS.filter(i => [i.name, i.provider, i.description, ...(i.canDo || [])].join(' ').toLowerCase().includes(q)).sort((a, b) => b.priority - a.priority).slice(0, 25).map(i => `<a class="li" href="#/tilbud/${i.id}"><div class="grow"><b>${esc(i.name)}</b><div class="small muted">${esc(i.description.slice(0, 90))}…</div></div>${svg('chev', 'chev')}</a>`).join('') || '<div class="empty">Intet fundet. Prøv et andet ord, eller ring til Veterancentret.</div>'}</div>`;
  };
}
function behov(id) {
  const n = KATALOG.needs.find(x => x.id === id) || KATALOG.needs[0];
  if (n.id === 'akut') {
    const list = ITEMS.filter(i => i.needs.includes('akut')).sort((a, b) => b.priority - a.priority);
    shell(`${backRow(S.role ? '#/hjaelp' : './', S.role ? 'Hjælp & støtte' : 'Til login')}<p class="muted" style="margin:0 6px 12px;position:relative;z-index:1">Akutte numre. Ingen filtre, intet i vejen.</p>
      ${list.filter(i => i.contact && i.contact.phone).map(i => `<a class="call" href="${telHref(i.contact.phone)}">${svg('phone')}<div class="grow"><b>${esc(i.name)}: ${esc(i.contact.phone)}</b><span>${esc(i.contact.hours || i.description.slice(0, 80))}</span></div></a>`).join('')}
      <div class="note">Er der fare for liv, så ring 112.</div>${foot()}`, { title: 'Hjælp nu', icon: 'alert' });
    return;
  }
  let filt = S.helpFilt || MG();
  const draw = () => {
    const list = ITEMS.filter(i => i.needs.includes(n.id) && (filt === 'alle' || i.audiences.includes(filt)))
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
    $('#offers').innerHTML = S.role ? bucket(list, itemPlace).map(([k, arr]) => sectionHead(k) + arr.map(i => offerCard(i)).join('')).join('') : list.map(i => offerCard(i)).join('');
    if (!list.length) $('#offers').innerHTML = '<div class="empty">Ingen tilbud i denne kombination. Vælg "Alle".</div>';
    $$('[data-f]').forEach(x => x.classList.toggle('on', x.dataset.f === filt));
  };
  shell(`${backRow('#/hjaelp', 'Hjælp & støtte')}<p class="muted" style="margin:0 6px 10px;position:relative;z-index:1">${esc(n.lead)}</p>
    <div class="chips">${[['alle', 'Alle'], ...KATALOG.audiences.map(a => [a.id, a.name])].map(([k, l]) => `<button class="chip" data-f="${k}">${esc(l)}</button>`).join('')}</div>
    <div id="offers"></div><p class="tiny muted" style="margin:6px;position:relative;z-index:1">Rækkefølgen følger, hvor du bor og er. Intet er skjult.</p>${foot()}`, { title: n.title, icon: n.icon });
  $$('[data-f]').forEach(x => x.onclick = () => { filt = x.dataset.f; S.helpFilt = filt; save(); draw(); });
  draw();
}
function tilbud(id) {
  const i = ITEM(id); if (!i) return hjaelp();
  shell(`${backRow('javascript:history.back()', 'Tilbage')}${i.didYouKnow ? `<div class="red" style="padding:18px 20px"><p>${esc(i.didYouKnow)}</p></div>` : ''}${offerCard(i, true)}
    ${ITEM_KOMMUNE[i.id] ? koordCard(ITEM_KOMMUNE[i.id]) : ''}${foot()}`);
}
function ordninger() {
  const o = ITEMS.filter(i => i.kind === 'ordning');
  shell(`${backRow('#/viden', 'Viden & information')}<p class="muted" style="margin:0 6px 12px;position:relative;z-index:1">Kort fortalt. Åbn kun det, du har brug for.</p>
    ${o.map(i => `<details class="card"><summary>${esc(i.name)}${i.lawRef ? ` <span class="small muted">· ${esc(i.lawRef)}</span>` : ''}</summary>${offerCard(i, true).replace('class="card offer"', 'class="offer" style="margin-top:10px"')}</details>`).join('')}
    <div class="note">Dette er ikke juridisk rådgivning. Tal med din kommune, dit jobcenter eller Veterancentret om din situation. Satser ændres hvert år.</div>${foot()}`, { title: 'Ordninger', icon: 'book', sub: `${o.length} ordninger med lovgrundlag` });
}
function overblik() {
  const all = allAkt();
  const regName = a => a.by === 'Online' ? 'Online' : (REGION_NAVN[regionOf(a.by)] || '–');
  const by = fn => { const m = {}; all.forEach(a => [].concat(fn(a)).forEach(v => m[v] = (m[v] || 0) + 1)); return m; };
  const bars = obj => { const max = Math.max(...Object.values(obj), 1); return `<div class="bars">${Object.entries(obj).map(([k, v]) => `<div class="bar2"><span>${esc(k)}</span><i style="width:${v / max * 100}%"></i><b>${v}</b></div>`).join('')}</div>`; };
  shell(`${backRow('#/aktiviteter', 'Aktiviteter')}<p class="muted" style="margin:0 6px 12px;position:relative;z-index:1">For verificerede organisationer: hele landets program. Tallene bygger på demoens eksempler og det, du selv har lagt ind.</p>
    <div class="card"><h2>Landsdel</h2>${bars(by(regName))}</div>
    <div class="card"><h2>Målgruppe</h2>${bars(by(a => a.m.map(k => ({ v: 'Veteran', p: 'Pårørende', b: 'Børn og unge' })[k])))}</div>
    <button class="btn teal block" id="csv" style="position:relative;z-index:1">Hent CSV</button><p class="tiny muted" style="margin:8px 6px;position:relative;z-index:1">Semikolon og UTF-8 med BOM, så filen åbner rigtigt i dansk Excel. Tilmeldinger vises kun som antal.</p>${foot()}`, { title: 'Overblik', icon: 'activity' });
  $('#csv').onclick = () => {
    const rows = [['Titel', 'Organisation', 'Kommune', 'Landsdel', 'Dato/ugedag', 'Tid', 'Målgrupper', 'Kommer', 'Måske']].concat(all.map(a => [a.titel, a.org, a.by, regName(a), a.date || DAGE[a.dag], a.kl, a.m.join(','), a.kommer, a.maaske]));
    const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'hjemmebasen-overblik.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
}

/* ================================================================== BUDDY NETVÆRK */
function buddynet() {
  const R = role(), b = P(R.buddy), st = { ...S.buddy, theirs: theirs() }, h = here();
  const caller = callerP();
  const ev = DEMO_EVENTS.find(e => e.by === h.cur) || DEMO_EVENTS.find(e => e.by === h.home) || DEMO_EVENTS[0];
  const evD = addDays(new Date(), ev.d);
  const posts = (S.live ? S.feed.filter(p => p.live) : S.feed).slice().sort((a, b) => b.at - a.at);
  const chats = liveChatIds() || ['buddy', ...S.groups.map(g => g.id)];
  shell(`
    ${S.live ? liveBoxHTML() : ''}
    ${on('buddy') && S.buddy.call ? `<a class="banner" href="#/buddy">${svg('phone')}<div class="grow"><b>${esc(caller.navn)} har bedt dig ringe</b><div class="small">${siden(S.buddy.theirs.at)}</div></div></a>` : ''}
    ${on('buddy') ? `<a class="buddybar" href="#/buddy">${av(R.buddy, 'lg')}<div class="grow"><div class="small muted">Din buddy</div><b style="font-size:19px">${esc(b.navn)}</b><div class="small" style="color:${st.theirs.type === 'call' ? 'var(--red)' : 'var(--sage-ink)'};font-weight:600">${st.theirs.offline ? 'Ikke i rummet lige nu' : (st.theirs.type === 'call' ? 'Ring til mig' : 'Jeg er OK') + ' · ' + siden(st.theirs.at)}</div></div><span class="btn sm teal">Åbn</span></a>` : ''}
    ${on('feed') ? `<div class="red"><h2>${esc(ev.titel)}</h2><p>${esc(ev.tekst)}</p><div class="meta"><span>${svg('cal')} ${evD.getDate()}. ${MDR[evD.getMonth()]}</span><span>${svg('clock')} ${ev.kl}</span><span>${svg('pin')} ${esc(ev.by)}</span><span class="eks">EKSEMPEL</span></div>
      <div class="row wrap" style="margin-top:12px"><button class="btn sm cream" id="evGo">Jeg kommer</button><button class="btn sm" style="background:rgba(255,255,255,.15);color:#fff" id="evCal">Læg i kalender</button></div></div>
      <div class="seeall"><b>Fra din kreds</b><a href="#/buddynet" id="seeAll">Se alt</a></div>
      ${S.live && !posts.length ? '<p class="small muted" style="margin:0 8px 12px;position:relative;z-index:1">Ingen opslag i rummet endnu. Del det første herunder.</p>' : ''}
      <div class="carousel">${posts.map(p => `<div class="pc"><div class="img">${illu(p.img)}</div><div class="tx"><b>${esc(P(p.fra).navn)}</b> <span class="muted tiny">${siden(p.at)}</span><div>${esc(p.t.slice(0, 70))}${p.t.length > 70 ? '…' : ''}</div></div></div>`).join('')}</div>
      <button class="card cream" id="compose" style="width:100%;display:flex;gap:12px;align-items:center">${av(R.mig)}<span class="muted grow">Del noget med din kreds …</span></button>
      <div id="allPosts">${posts.map(postHTML).join('')}</div>
      <div class="note"><b>Ingen kommentarer.</b> Vil du sige noget, skriver du direkte til personen. Kun positive reaktioner, og man ser kun reaktioner fra folk, man selv er forbundet med. Ingen algoritme, ingen reklamer.</div>` : ''}
    ${on('chat') ? `<div class="seeall"><b>Chat</b><a href="#/chat">Alle samtaler</a></div><div class="card list">${chats.map(chatRowHTML).join('')}</div>` : ''}
    ${foot()}`, { title: 'Buddy netværk', icon: 'people' });
  S.feedSeen = now(); save();
  if (on('feed')) {
    $('#evGo').onclick = e => { e.target.textContent = '✔ Du kommer'; toast('Fint. Kunne du alligevel ikke? Helt i orden.'); };
    $('#evCal').onclick = () => { S.plans.push({ id: 'p' + now(), date: dk(evD), kl: ev.kl, t: ev.titel, hvem: [R.mig, ...S.family.filter(f => f.show).map(f => f.id)] }); save(); toast('Lagt i Familiekompas.'); };
    $('#seeAll').onclick = e => { e.preventDefault(); $('#allPosts').scrollIntoView({ behavior: 'smooth' }); };
    $('#compose').onclick = composeSheet; bindPosts();
  }
}
function postHTML(p) {
  const R = role(), mine = p.fra === R.mig, my = S.reacts[p.id];
  return `<div class="post">${p.img ? `<div class="img">${illu(p.img)}</div>` : ''}<div class="row">${av(p.fra)}<div class="grow who"><b>${esc(P(p.fra).navn)}</b><span>til ${esc(p.til)} · ${siden(p.at)}</span></div></div>
    <p>${esc(p.t)}</p><div class="reacts">${[['godt', '👍 Godt'], ['hjerte', '❤️ Hjerte'], ['respekt', '🫡 Respekt']].map(([k, l]) => `<button class="react ${my === k ? 'on' : ''}" data-r="${p.id}" data-k="${k}">${l} ${(p.r[k] || 0) + (my === k ? 1 : 0) || ''}</button>`).join('')}
    ${mine || !on('chat') ? '' : `<button class="react" data-dm="${p.fra}">Skriv til ${esc(P(p.fra).navn)}</button>`}</div></div>`;
}
function bindPosts() {
  $$('[data-r]').forEach(b => b.onclick = () => { const id = b.dataset.r, k = b.dataset.k; S.reacts[id] = S.reacts[id] === k ? null : k; save(); buddynet(); });
  $$('[data-dm]').forEach(b => b.onclick = () => { const id = 'dm-' + b.dataset.dm; if (!S.chats[id]) { S.chats[id] = []; sysMsg(id, 'Beskedanmodning: den anden skal acceptere, før I kan skrive frit. (I demoen er den accepteret.)'); } save(); location.hash = '#/chat/' + id; });
}
const SYN = ['Alle', 'Venner', 'Inderkreds', 'En gruppe', 'Kun min buddy'];
function composeSheet() {
  const R = role();
  sheet(`<h2>Nyt opslag</h2><textarea id="pT" placeholder="Hvad vil du dele?"></textarea><label class="lbl">Hvem må se det?</label>
    <div class="chips" style="flex-wrap:wrap">${SYN.map((s, i) => `<button class="chip ${i === 1 ? 'on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>
    <p class="tiny muted">"Venner" kræver, at I begge har sagt ja. Ingen placering eller GPS-data på opslag.</p>
    <button class="btn teal block" style="margin-top:12px" id="pOk">Del</button>`, (el, close) => {
    let syn = 'Venner';
    $$('[data-s]', el).forEach(b => b.onclick = () => { syn = b.dataset.s; $$('[data-s]', el).forEach(x => x.classList.toggle('on', x === b)); });
    $('#pOk', el).onclick = () => { const t = $('#pT', el).value.trim(); if (!t) return toast('Skriv noget først.');
      if (S.live) { livePostSend(t, syn === 'Alle' ? 'Rummet' : syn, ['skov', 'sol', 'kaffe', 'baad'][Math.floor(Math.random() * 4)]); close(); buddynet(); toast('Delt med rummet.'); return; }
      S.feed.push({ id: 'p' + now(), fra: R.mig, til: syn === 'En gruppe' ? 'Gruppen ' + (S.groups[0] || {}).navn : syn, t, at: now(), r: {}, img: ['skov', 'sol', 'kaffe', 'baad'][S.feed.length % 4] }); save(); close(); buddynet(); toast('Delt med ' + syn.toLowerCase() + '.'); };
  });
}
function buddy() {
  const R = role(), b = P(R.buddy), st = { ...S.buddy, theirs: theirs() }, caller = callerP();
  const bchat = S.live ? 'live-' + (S.live.buddy || SEAT_BUDDY[S.live.seat]) : 'buddy';
  shell(`${backRow('#/buddynet', 'Buddy netværk')}
    ${S.buddy.call ? `<div class="banner">${svg('phone')}<div class="grow"><b>${esc(caller.navn)} har bedt dig ringe</b><div class="small">${siden(S.buddy.theirs.at)}</div></div><button class="btn sm cream" id="ack">Jeg ringer</button></div>` : ''}
    <div class="buddybar">${av(R.buddy, 'lg')}<div class="grow"><div class="small muted">Din buddy</div><b style="font-size:19px">${esc(b.navn)}</b>
      <div class="small" style="color:${st.theirs.type === 'call' ? 'var(--red)' : 'var(--sage-ink)'};font-weight:600">${st.theirs.offline ? 'Ikke i rummet lige nu' : (st.theirs.type === 'call' ? 'Ring til mig' : 'Jeg er OK') + ' · ' + siden(st.theirs.at)}</div></div>${on('chat') ? `<a class="btn sm teal" href="#/chat/${bchat}">Chat</a>` : ''}</div>
    ${S.live ? `<label class="lbl" style="position:relative;z-index:1">Min buddy i rummet</label><select id="bSel" style="position:relative;z-index:1">${Object.keys(SEATS).filter(k => k !== S.live.seat).map(k => `<option value="${k}" ${k === (S.live.buddy || SEAT_BUDDY[S.live.seat]) ? 'selected' : ''}>${k}: ${esc(P(SEATS[k].p).navn)}${liveOthers().some(m => m.seat === k && m.online) ? ' (her)' : ''}</option>`).join('')}</select>` : ''}
    <div class="sec">Fortæl ${esc(b.navn)}, hvordan det går</div>
    <div class="bigbtns"><button class="bigbtn ok" id="ok">${svg('check')}Jeg er OK<small>${esc(b.navn)} ser status og tid</small></button>
      <button class="bigbtn call" id="call">${svg('phone')}Ring til mig<small>${esc(b.navn)} får besked med det samme</small></button></div>
    <p class="small muted" style="margin:10px 6px;position:relative;z-index:1">Din seneste: <b>${st.mine.type === 'call' ? 'Ring til mig' : 'Jeg er OK'}</b> · ${siden(st.mine.at)}</p>
    <div class="card"><h2>Invitér</h2><p class="small muted">Hjemmebasen vokser gennem tillid. En kode virker én gang i 7 dage.</p>
      ${S.invites.length ? `<div class="code" style="margin-top:10px">${S.invites[S.invites.length - 1].code}</div>` : ''}<button class="btn block cream" style="margin-top:10px" id="inv">Lav en invitationskode</button></div>
    <div class="card"><h2>Skift buddy</h2><p class="small muted">Du har én buddy ad gangen. Spørger du en ny, gælder den gamle stadig, indtil den nye siger ja, så du aldrig står alene.</p></div>
    ${S.live ? '' : `<div class="card"><h2>Demo</h2><button class="btn block cream" style="margin-top:6px" id="sim">Simulér: ${esc(b.navn)} trykker "Ring til mig"</button></div>`}
    <div class="note"><b>En buddy er en kammerat, ikke en behandler.</b> Har du brug for professionel hjælp, så ring til Veterancentret på 72 81 97 00, døgnet rundt.</div>${foot()}`, { title: 'Buddy', icon: 'people' });
  $('#ok').onclick = () => { S.buddy.mine = { type: 'ok', at: now() }; if (!S.live) sysMsg('buddy', `${P(R.mig).navn}: Jeg er OK ✔`); save(); ls(); vib(20); toast(`${b.navn} kan se, at du er OK.`); buddy(); };
  $('#call').onclick = () => { S.buddy.mine = { type: 'call', at: now() }; if (!S.live) sysMsg('buddy', `${P(R.mig).navn} har trykket "Ring til mig"`); save(); ls(); vib([30, 40, 30]); toast(`${b.navn} har fået besked.`); buddy();
    if (!S.live) setTimeout(() => { addMsg('buddy', R.buddy, 'Jeg har set det. Jeg ringer nu. (demo)'); toast(S.discreet ? 'Ny besked' : `${b.navn}: Jeg ringer nu.`); }, 3500); };
  const bs = $('#bSel'); if (bs) bs.onchange = () => { S.live.buddy = bs.value; save(); ls(); buddy(); toast(`Din buddy er nu ${P(SEATS[bs.value].p).navn}.`); };
  $('#inv').onclick = () => { const code = 'HB-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); S.invites.push({ code, until: now() + 7 * DAY }); save(); buddy(); };
  const simB = $('#sim'); if (simB) simB.onclick = () => { S.buddy.theirs = { type: 'call', at: now() }; S.buddy.call = true; save(); vib([60, 60, 60]); toast(S.discreet ? 'Ny notifikation' : `${b.navn} har trykket "Ring til mig"`); location.hash = '#/'; };
  const ack = $('#ack'); if (ack) ack.onclick = () => { S.buddy.call = false; S.buddy.theirs = { type: 'ok', at: now() }; if (S.live) { const f = S.buddy.lastFrom; } else sysMsg('buddy', `${P(R.mig).navn} ringer op`); save(); toast(S.live ? 'Godt. Ring eller gå over til dem.' : 'I en rigtig app ringer du nu op.'); buddy(); };
}

/* ------------------------------------------------------------------ chat */
function addMsg(chat, fra, t) { (S.chats[chat] = S.chats[chat] || []).push({ fra, t, at: now() }); if (fra !== role().mig && !location.hash.endsWith('/' + chat)) S.unread[chat] = (S.unread[chat] || 0) + 1; save(); if (location.hash.endsWith('/chat/' + chat)) renderMsgs(chat); }
function sysMsg(chat, t) { (S.chats[chat] = S.chats[chat] || []).push({ sys: true, t, at: now() }); save(); }
function chatName(id) { const R = role(); if (id === 'live-all') return 'Rummet ' + (S.live ? S.live.code : '') + ' (alle)'; if (id.startsWith('live-')) { const s = id.slice(5); return (SEATS[s] ? P(SEATS[s].p).navn : s) + ' · plads ' + s + (S.live && (S.live.buddy || SEAT_BUDDY[S.live.seat]) === s ? ' (buddy)' : ''); } if (id === 'buddy') return P(R.buddy).navn + ' (buddy)'; if (id.startsWith('dm-')) return P(id.slice(3)).navn; const g = S.groups.find(g => g.id === id); return g ? g.navn : 'Chat'; }
function chatRowHTML(id) {
  const R = role(), m = (S.chats[id] || []).slice(-1)[0], n = S.unread[id] || 0;
  const who = id === 'buddy' ? R.buddy : id.startsWith('dm-') ? id.slice(3) : (id.startsWith('live-') && id !== 'live-all' && SEATS[id.slice(5)]) ? SEATS[id.slice(5)].p : null;
  return `<a class="li" href="#/chat/${id}">${who ? av(who) : `<span class="av" style="background:var(--teal)">${svg('people')}</span>`}
    <div class="grow"><b>${esc(chatName(id))}</b><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${m ? esc(S.discreet ? 'Ny besked' : m.sys ? m.t : (m.fra === R.mig ? 'Dig: ' : '') + m.t) : 'Ingen beskeder endnu'}</div></div>
    ${n ? `<span class="tag" style="background:var(--red);color:#fff">${n}</span>` : `<span class="tiny muted">${m ? hhmm(m.at) : ''}</span>`}</a>`;
}
function chatList() {
  const ids = liveChatIds() || ['buddy', ...Object.keys(S.chats).filter(k => k.startsWith('dm-')), ...S.groups.map(g => g.id)];
  shell(`${backRow('#/buddynet', 'Buddy netværk')}${S.live ? liveBoxHTML() : ''}<div class="card list">${ids.map(chatRowHTML).join('')}</div>
    ${S.live ? '<p class="small muted" style="margin:0 8px 12px;position:relative;z-index:1">Beskeder går direkte mellem telefonerne i rummet. Kommer man ind senere, får man de seneste beskeder fra dem, der er her.</p>' : `<button class="btn block cream" id="newGroup" style="position:relative;z-index:1">${svg('plus')} Opret en gruppe</button>`}
    <div class="note" style="margin-top:12px"><b>Lukket og uden titler.</b> Kun inviterede kan skrive sammen. Planlagt: end-to-end-kryptering, billeder og talebeskeder.</div>${foot()}`, { title: 'Chat', icon: 'chat' });
  const ng = $('#newGroup'); if (ng) ng.onclick = () => sheet(`<h2>Opret gruppe</h2><label class="lbl">Navn</label><input id="gN" placeholder="Fx Pårørende København"><button class="btn teal block" style="margin-top:14px" id="gOk">Opret</button>
    <p class="tiny muted" style="margin-top:10px">Grupper uden aktivitet sover efter 30 dage og slettes efter 60.</p>`, (el, close) => {
    $('#gOk', el).onclick = () => { const n = $('#gN', el).value.trim(); if (!n) return toast('Giv gruppen et navn.'); const id = 'g' + now(); S.groups.push({ id, navn: n, medl: 1 }); S.chats[id] = []; sysMsg(id, `Du oprettede gruppen "${n}"`); save(); close(); location.hash = '#/chat/' + id; };
  });
}
function chatRoom(id) {
  if (!S.chats[id]) S.chats[id] = [];
  S.unread[id] = 0; save();
  shell(`${backRow('#/chat', 'Alle samtaler')}<h2 style="margin:0 6px 6px;font-weight:500;position:relative;z-index:1">${esc(chatName(id))}</h2><div class="msgs" id="msgs"></div>`);
  const c = document.createElement('div'); c.className = 'composer';
  c.innerHTML = `<form class="in" id="cf"><input id="ci" placeholder="Skriv en besked" autocomplete="off" aria-label="Besked"><button class="send" aria-label="Send">${svg('send')}</button></form>`;
  app().appendChild(c); renderMsgs(id);
  $('#cf').onsubmit = e => {
    e.preventDefault(); const t = $('#ci').value.trim(); if (!t) return;
    $('#ci').value = '';
    if (id.startsWith('live-')) { if (!S.live) return toast('Du er ikke i et live-rum.'); liveSend(id, t); return; }
    addMsg(id, role().mig, t);
    const R = role(), who = id === 'buddy' ? R.buddy : id.startsWith('dm-') ? id.slice(3) : null;
    if (who) { const pool = SVAR[who] || ['Tak for beskeden.', 'Det lyder godt.', 'Jeg vender tilbage.']; S.replyIdx = ((S.replyIdx || 0) + 1) % pool.length; const txt = pool[S.replyIdx]; setTimeout(() => addMsg(id, who, txt + ' (demo)'), 2200); }
  };
}
function renderMsgs(id) {
  const box = $('#msgs'); if (!box) return;
  const R = role(), grp = !(id === 'buddy' || id.startsWith('dm-') || (id.startsWith('live-') && id !== 'live-all'));
  box.innerHTML = (S.chats[id] || []).map(m => m.sys ? `<div class="msg sys">${esc(m.t)} · ${hhmm(m.at)}</div>` :
    `<div class="msg ${m.fra === R.mig ? 'me' : ''}">${grp && m.fra !== R.mig ? `<div class="who">${esc(P(m.fra).navn)}</div>` : ''}${esc(m.t)}<div class="tm">${hhmm(m.at)}</div></div>`).join('') || '<div class="empty">Skriv den første besked.</div>';
  window.scrollTo(0, document.body.scrollHeight);
}

/* ================================================================== PROFIL: fuld kontrol */
function profil() {
  const R = role(), h = here(), N = notifs();
  const tg = (attr, val, onState, label, dis = false) => `<button class="toggle ${onState ? 'on' : ''}" ${attr}="${val}" aria-label="${esc(label)}" aria-pressed="${onState}" ${dis ? 'disabled' : ''}></button>`;
  shell(`
    <div class="card cream"><div class="row">${av(R.mig, 'lg')}<div class="grow"><b style="font-size:20px">${esc(P(R.mig).navn)}</b><div class="small muted">Demo-profil · ${esc(R.person)}</div></div></div></div>
    <a class="card" href="#/notifikationer" style="display:flex;gap:12px;align-items:center"><span class="av" style="background:var(--red)">${svg('bell')}</span><div class="grow"><b>Notifikationer</b><div class="small muted">${N.list.length} til dig nu${N.hidden ? ` · ${N.hidden} holdt tilbage af dine valg` : ''}</div></div>${svg('chev', 'chev')}</a>

    ${S.live ? `<div class="sec">Live-rum</div>${liveBoxHTML()}<div class="card list">
      <button class="li" data-liveqr>${svg('camera', 'chev')}<div class="grow"><b>Vis QR til rummet</b><div class="small muted">Så andre kan komme ind på en ledig plads</div></div>${svg('chev', 'chev')}</button>
      <button class="li" id="liveSeat">${svg('user', 'chev')}<div class="grow"><b>Skift plads</b><div class="small muted">Du er ${esc(P(R.mig).navn)} på plads ${S.live.seat}</div></div>${svg('chev', 'chev')}</button>
      <button class="li" id="liveOut">${svg('back', 'chev')}<div class="grow"><b>Forlad rummet</b><div class="small muted">Fortsæt alene med demodata</div></div></button></div>` : ''}
    <div class="sec">Hvor bor du og er du?</div>
    <div class="card"><label class="lbl" style="margin-top:0">Din hjemkommune</label><select id="pKom">${KOMMUNER.map(k => `<option ${k === h.home ? 'selected' : ''}>${k}</option>`).join('')}</select>
      <p class="small muted" style="margin-top:8px">Hjemkommunen er grundlaget for dine tilbud og notifikationer.</p>
      <div class="locbar" style="margin:12px 0 0;box-shadow:none" id="locBtn">${svg('pin')}<span class="grow">${h.away ? `Lige nu: <b>${esc(h.cur)}</b>. Det, der er tæt på dig, kommer først, og ${esc(h.home)} kommer bagefter.` : 'Lige nu: hjemme'}</span><span class="small" style="text-decoration:underline">Skift</span></div></div>

    <div class="sec">Det vil jeg se</div>
    <div class="card"><p class="small muted" style="margin-bottom:10px">Vælg en pakke, eller slå de enkelte dele til og fra. Det, du slår fra, forsvinder fra forsiden, menuen i bunden og notifikationerne.</p>
      <div class="preset">${Object.entries(PRESETS).map(([k, p]) => `<button data-preset="${k}" class="${S.preset === k ? 'on' : ''}"><b>${p.navn}</b><span>${p.tekst}</span></button>`).join('')}</div>
      <div class="list" style="margin-top:12px">${MODULER.map(([k, ic, n, d]) => `<div class="set"><span class="ic">${svg(ic)}</span><div class="grow"><b>${n}</b><small>${d}</small></div>${tg('data-mod', k, on(k), n)}</div>`).join('')}</div>
      <p class="tiny muted" style="margin-top:8px">"Hjælp nu" kan aldrig slås fra. Den ligger altid i menuen øverst til venstre.</p></div>

    <div class="sec">Notifikationer</div>
    <div class="card"><div class="list">${NOTIFS.map(([k, ic, n, d, mod]) => { const dis = !on(mod);
      return `<div class="set ${dis ? 'off' : ''}"><span class="ic">${svg(ic)}</span><div class="grow"><b>${n}</b><small>${dis ? 'Slået fra, fordi delen er skjult' : d}</small></div>${tg('data-not', k, S.notif[k] && !dis, n, dis)}</div>
        ${k === 'familie' && !dis && S.notif.familie ? S.family.map(f => `<div class="set sub ${f.show ? '' : 'off'}">${av(f.id)}<div class="grow"><b>${esc(P(f.id).navn)}</b><small>${f.show ? esc(f.rel) : 'Batteriet er skjult'}</small></div>${tg('data-fn', f.id, f.notify && f.show, P(f.id).navn, !f.show)}</div>`).join('') : ''}`; }).join('')}
      <div class="set"><span class="ic">${svg('moon')}</span><div class="grow"><b>Stille timer kl. 22–7</b><small>Kun "Ring til mig" kommer igennem</small></div>${tg('data-x', 'quiet', S.quiet, 'Stille timer')}</div>
      <div class="set"><span class="ic">${svg('eye')}</span><div class="grow"><b>Diskrete notifikationer</b><small>Viser kun "Ny besked", aldrig indhold</small></div>${tg('data-x', 'discreet', S.discreet, 'Diskrete notifikationer')}</div></div></div>

    <div class="sec">Sikkerhed og demo</div>
    <div class="card list">
      <div class="set"><span class="ic">${svg('lock')}</span><div class="grow"><b>PIN-lås</b><small>${S.pin ? 'Slået til' : 'Beskyt appen med 4 cifre'}</small></div>${tg('data-x', 'pin', !!S.pin, 'PIN-lås')}</div>
      ${S.live ? '' : `<button class="li" id="swap">${svg('user', 'chev')}<div class="grow"><b>Prøv den anden rolle</b><div class="small muted">Skift til ${S.role === 'veteran' ? 'pårørende (Camilla, København)' : 'veteran (Kim, Aarhus)'}</div></div>${svg('chev', 'chev')}</button>`}
      <a class="li" href="#/om">${svg('info', 'chev')}<div class="grow"><b>Om Hjemmebasen</b><div class="small muted">Principper og kilder</div></div>${svg('chev', 'chev')}</a></div>
    <button class="btn block" id="out" style="position:relative;z-index:1">Log ud og nulstil demoen</button>${foot()}`, { title: 'Profil', icon: 'user' });
  $('#pKom').onchange = e => { S.kommune = e.target.value; if (S.loc && S.loc.kommune === S.kommune) S.loc = { mode: 'home' }; save(); profil(); toast(`Hjemkommune: ${S.kommune}`); };
  bindLoc();
  $$('[data-preset]').forEach(b => b.onclick = () => { const p = PRESETS[b.dataset.preset]; MODULER.forEach(([k]) => S.mods[k] = p.mods.includes(k)); S.preset = b.dataset.preset; save(); profil(); toast(`${p.navn}: gemt`); });
  $$('[data-mod]').forEach(b => b.onclick = () => { const k = b.dataset.mod; S.mods[k] = !on(k); S.preset = Object.keys(PRESETS).find(pk => MODULER.every(([m]) => PRESETS[pk].mods.includes(m) === on(m))) || 'egen'; save(); profil(); });
  $$('[data-not]').forEach(b => b.onclick = () => { const k = b.dataset.not; S.notif[k] = !S.notif[k]; save(); profil(); });
  $$('[data-fn]').forEach(b => b.onclick = () => { const f = S.family.find(x => x.id === b.dataset.fn); f.notify = !f.notify; save(); profil(); });
  $$('[data-x]').forEach(b => b.onclick = () => { const k = b.dataset.x;
    if (k === 'pin') { if (S.pin) { S.pin = ''; save(); profil(); toast('PIN-lås er slået fra.'); } else pinSetup(); return; }
    S[k] = !S[k]; save(); profil(); });
  const lo = $('#liveOut'); if (lo) lo.onclick = () => { liveLeave(); history.replaceState(null, '', location.pathname + '#/'); startRole(S.role || 'veteran'); route(); toast('Du har forladt rummet.'); };
  const lsb = $('#liveSeat'); if (lsb) lsb.onclick = () => { const code = S.live.code; liveLeave(); S = {}; save(); history.replaceState(null, '', location.pathname + '?rum=' + encodeURIComponent(code)); liveLogin(code); };
  const sw = $('#swap'); if (sw) sw.onclick = () => { startRole(S.role === 'veteran' ? 'paaroerende' : 'veteran'); location.hash = '#/'; rerender(); toast(`Du er nu ${P(role().mig).navn}.`); };
  $('#out').onclick = () => { if (S.live) liveLeave(); S = {}; save(); IMP = null; history.replaceState(null, '', location.pathname); route(); };
}
function notifikationer() {
  const N = notifs();
  shell(`${N.quiet ? '<div class="note"><b>Stille timer.</b> Kun "Ring til mig" kommer igennem lige nu.</div>' : ''}
    <div class="card list">${N.list.map(n => `<a class="notif" href="${n.href}"><span class="ic" style="background:${n.color}">${svg(n.ic)}</span><div class="grow"><b>${esc(S.discreet && n.type === 'chat' ? 'Ny besked' : n.t)}</b><small>${esc(n.small)}</small></div>${svg('chev', 'chev')}</a>`).join('') || '<div class="empty">Ingen notifikationer. Ro på.</div>'}</div>
    ${N.hidden ? `<div class="note">${N.hidden} ${N.hidden === 1 ? 'notifikation er' : 'notifikationer er'} holdt tilbage, fordi du har valgt dem fra. <a href="#/profil">Ret i Profil</a>.</div>` : ''}
    <p class="tiny muted" style="margin:6px;position:relative;z-index:1">Rækkefølge: din buddy og familien først. Er du væk hjemmefra, kommer tilbud tæt på dig før tilbud i din hjemkommune.</p>${foot()}`, { title: 'Notifikationer', icon: 'bell' });
}
function pinSetup() {
  sheet(`<h2>Vælg en PIN-kode</h2><p class="muted small">4 cifre. Gemmes kun på denne telefon.</p><input id="pc" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="••••" style="font-size:28px;letter-spacing:12px;text-align:center;margin-top:10px">
    <button class="btn teal block" style="margin-top:14px" id="pOk">Gem</button>`, (el, close) => {
    $('#pOk', el).onclick = () => { const code = $('#pc', el).value; if (!/^\d{4}$/.test(code)) return toast('Brug præcis 4 cifre.'); S.pin = code; save(); close(); profil(); toast('PIN-lås er slået til.'); };
  });
}
function lockScreen() {
  if (!S.pin) return;
  let entered = '';
  const d = document.createElement('div'); d.className = 'lock';
  const draw = () => { d.innerHTML = `<div class="mark">HJEMMEBASEN</div><b style="font-size:20px">Indtast PIN</b><div class="pin">${[0, 1, 2, 3].map(i => `<i class="${i < entered.length ? 'f' : ''}"></i>`).join('')}</div>
    <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? '<span></span>' : `<button data-k="${k}">${k}</button>`).join('')}</div>
    <a href="#/hjaelp/akut" style="color:#fff;font-size:15px;text-decoration:underline" id="lkHelp">Brug for hjælp? Hjælp virker uden PIN</a>`;
    $$('[data-k]', d).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '⌫') entered = entered.slice(0, -1); else entered += k;
      if (entered.length === 4) { if (entered === S.pin) { d.remove(); return; } vib([40, 40, 40]); entered = ''; toast('Forkert PIN'); } draw(); });
    $('#lkHelp', d).onclick = () => d.remove(); };
  draw(); document.body.appendChild(d);
}

/* ================================================================== værktøjer */
let rec = { mr: null, chunks: [], url: null, t0: 0, timer: null };
function moede() {
  const M = S.meeting, step = S.mStep || 0;
  const body = [
    `<div class="card"><h2>Før mødet</h2><p class="small muted">Tre spørgsmål, du vil have svar på. Skriv dem nu, mens du har overskud.</p>
      ${[0, 1, 2].map(i => `<label class="lbl">Spørgsmål ${i + 1}</label><input data-q="${i}" value="${esc(M.q[i])}" placeholder="${['Fx: Hvad sker der med min sag nu?', 'Fx: Hvem er min kontaktperson?', 'Fx: Hvornår hører jeg fra jer?'][i]}">`).join('')}
      <button class="btn teal block" style="margin-top:14px" data-next>Videre til mødet</button></div>`,
    `<div class="card"><h2>Under mødet</h2><div class="note" style="background:var(--cream)"><b>Husk at sige:</b> "Jeg optager mødet, så jeg kan huske det bagefter."</div>
      ${M.q.some(q => q) ? `<h3>Dine spørgsmål</h3><ul style="padding-left:18px">${M.q.filter(q => q).map(q => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}
      <button class="rec ${rec.mr && rec.mr.state === 'recording' ? 'on' : ''}" id="recBtn" aria-label="Optag">${svg(rec.mr && rec.mr.state === 'recording' ? 'stop' : 'mic')}</button>
      <p class="small muted" id="recTxt" style="text-align:center">${rec.mr && rec.mr.state === 'recording' ? 'Optager …' : 'Tryk for at optage. Optagelsen bliver på telefonen.'}</p>
      ${rec.url ? `<audio controls src="${rec.url}" style="width:100%;margin-top:8px"></audio><button class="btn sm" id="recDel" style="margin-top:6px">Slet optagelsen</button>` : ''}
      <label class="lbl">Stikord</label><textarea id="mNotes">${esc(M.notes)}</textarea>
      <button class="btn teal block" style="margin-top:14px" data-next>Videre til resumé</button></div>`,
    `<div class="card"><h2>Efter mødet</h2><p class="small muted">Resumé på én side, så du eller din pårørende kan huske det i morgen.</p>
      <label class="lbl">Hvad blev aftalt?</label><textarea id="mA">${esc(M.aftalt)}</textarea>
      <label class="lbl">Hvem gør hvad?</label><textarea id="mH">${esc(M.hvem)}</textarea>
      <label class="lbl">Næste frist</label><input id="mF" type="date" value="${esc(M.frist)}">
      <button class="btn teal block" style="margin-top:14px" id="mSend">Send resumé til én person</button><button class="btn block" style="margin-top:8px" id="mNew">Start et nyt møde</button></div>`,
  ][step];
  shell(`<div class="steps">${['Før', 'Under', 'Efter'].map((s, i) => `<button class="${i === step ? 'on' : ''}" data-step="${i}">${s}</button>`).join('')}</div>${body}
    <div class="note"><b>Kun på telefonen.</b> Optagelser gemmes lokalt. Deling sker kun til én person ad gangen. Optagelse og deling skal vurderes af en jurist.</div>${foot()}`, { title: 'Mødeledsager', icon: 'mic' });
  const saveM = () => { $$('[data-q]').forEach(i => M.q[+i.dataset.q] = i.value); const n = $('#mNotes'); if (n) M.notes = n.value; ['mA:aftalt', 'mH:hvem', 'mF:frist'].forEach(p => { const [id, k] = p.split(':'); const e = $('#' + id); if (e) M[k] = e.value; }); save(); };
  $$('[data-step]').forEach(b => b.onclick = () => { saveM(); S.mStep = +b.dataset.step; save(); moede(); });
  $$('[data-next]').forEach(b => b.onclick = () => { saveM(); S.mStep = step + 1; save(); moede(); });
  $$('input,textarea').forEach(e => e.addEventListener('change', saveM));
  const rb = $('#recBtn');
  if (rb) rb.onclick = async () => {
    if (rec.mr && rec.mr.state === 'recording') { rec.mr.stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Optagelse understøttes ikke i denne browser.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      rec.chunks = []; rec.mr = new MediaRecorder(stream);
      rec.mr.ondataavailable = e => rec.chunks.push(e.data);
      rec.mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); if (rec.url) URL.revokeObjectURL(rec.url); rec.url = URL.createObjectURL(new Blob(rec.chunks, { type: rec.mr.mimeType })); clearInterval(rec.timer); saveM(); moede(); };
      rec.mr.start(); rec.t0 = now(); saveM(); moede();
      rec.timer = setInterval(() => { const t = $('#recTxt'); if (t) { const s = Math.floor((now() - rec.t0) / 1000); t.textContent = `Optager … ${Math.floor(s / 60)}:${pad(s % 60)}`; } }, 500);
    } catch (e) { toast('Mikrofonen blev ikke givet fri.'); }
  };
  const rd = $('#recDel'); if (rd) rd.onclick = () => { URL.revokeObjectURL(rec.url); rec.url = null; moede(); toast('Optagelsen er slettet.'); };
  const ms = $('#mSend'); if (ms) ms.onclick = () => { saveM(); const R = role();
    const opts = [['buddy', P(R.buddy).navn + ' (buddy)'], ...S.family.map(f => ['dm-' + f.id, P(f.id).navn + ' (' + f.rel.toLowerCase() + ')'])];
    sheet(`<h2>Send til én person</h2><div class="list card cream">${opts.map(([id, n]) => `<button class="li" data-to="${id}">${esc(n)}</button>`).join('')}</div><p class="tiny muted">Kun teksten sendes. Optagelsen bliver på din telefon.</p>`, (el, close) => {
      $$('[data-to]', el).forEach(b => b.onclick = () => { const id = b.dataset.to; if (!S.chats[id]) S.chats[id] = [];
        addMsg(id, R.mig, `📝 Mødenoter\nAftalt: ${M.aftalt || '–'}\nHvem gør hvad: ${M.hvem || '–'}\nNæste frist: ${M.frist || '–'}`); close(); toast('Resuméet er sendt.'); });
    }); };
  const mn = $('#mNew'); if (mn) mn.onclick = () => { S.meeting = { q: ['', '', ''], notes: '', aftalt: '', hvem: '', frist: '' }; S.mStep = 0; save(); moede(); };
}
function samtykke() {
  const list = S.consents.slice().sort((a, b) => a.til - b.til);
  shell(`<p class="muted" style="margin:0 6px 12px;position:relative;z-index:1">Hvem må hjælpe mig med hvad, og til hvornår?</p>
    ${list.map(c => { const d = Math.ceil((c.til - now()) / DAY), warn = d <= 21;
      return `<div class="card" style="${warn ? 'border-left:8px solid var(--red)' : ''}"><b>${esc(c.hvem)}</b><p style="margin:4px 0">${esc(c.hvad)}</p><div class="small muted">${esc(c.type)}</div>
      <div class="small" style="margin-top:6px;color:${warn ? 'var(--red)' : 'var(--sage-ink)'};font-weight:600">${d > 0 ? `Gyldig til ${kort(c.til)} · ${d} dage tilbage` : 'Udløbet'}</div>
      <div class="row wrap" style="margin-top:10px"><button class="btn sm cream" data-ren="${c.id}">Forny 2 måneder</button><button class="btn sm cream" data-del="${c.id}">Træk tilbage</button></div></div>`; }).join('') || '<div class="empty">Ingen samtykker endnu.</div>'}
    <button class="btn teal block" id="cNew" style="position:relative;z-index:1">${svg('plus')} Giv nogen lov til at hjælpe</button>
    <div class="card" style="margin-top:12px"><h2>Sådan bliver det gyldigt</h2><ul style="padding-left:18px" class="small">
      <li><b>Digital Fuldmagt</b> gives med MitID på <a href="https://www.borger.dk/digital-fuldmagt" target="_blank" rel="noopener">borger.dk</a>.</li>
      <li><b>Partsrepræsentant</b> efter forvaltningsloven § 8: skriftlig fuldmagt, som du selv afleverer til myndigheden.</li>
      <li>Kommunens eget samtykke (retssikkerhedsloven § 11 a) gives på kommunens blanket.</li></ul>
      <p class="small muted" style="margin-top:8px">Appen gør ingenting bindende selv. Den gemmer kun overblikket og minder dig om det 21 dage før udløb.</p></div>${foot()}`, { title: 'Samtykke-pas', icon: 'lock' });
  $$('[data-ren]').forEach(b => b.onclick = () => { const c = S.consents.find(x => x.id === b.dataset.ren); c.til = Math.max(c.til, now()) + 61 * DAY; save(); samtykke(); toast('Husk også at forny den rigtige fuldmagt hos myndigheden.'); });
  $$('[data-del]').forEach(b => b.onclick = () => { S.consents = S.consents.filter(x => x.id !== b.dataset.del); save(); samtykke(); toast('Trukket tilbage i overblikket. Husk også hos myndigheden.'); });
  $('#cNew').onclick = () => sheet(`<h2>Giv nogen lov til at hjælpe</h2><label class="lbl">Hvem?</label><input id="sH"><label class="lbl">Med hvad?</label><input id="sW">
    <label class="lbl">Type</label><select id="sT"><option>Partsrepræsentant (forvaltningsloven § 8)</option><option>Digital Fuldmagt</option><option>Kommunens samtykke (retssikkerhedsloven § 11 a)</option></select>
    <label class="lbl">Gyldig i</label><select id="sL"><option value="61">2 måneder</option><option value="30">1 måned</option><option value="183">6 måneder</option></select>
    <button class="btn teal block" style="margin-top:14px" id="sOk">Gem i overblikket</button>`, (el, close) => {
    $('#sOk', el).onclick = () => { const h = $('#sH', el).value.trim(), w = $('#sW', el).value.trim(); if (!h || !w) return toast('Udfyld hvem og hvad.');
      S.consents.push({ id: 'c' + now(), hvem: h, hvad: w, type: $('#sT', el).value, til: now() + (+$('#sL', el).value) * DAY }); save(); close(); samtykke(); };
  });
}
const KOMP = ['Kommunikation', 'Samarbejde', 'Initiativ', 'Håndtering af pres', 'Anden kompetence'];
function mission() {
  const R = role(), b = P(R.buddy);
  shell(`${S.goals.map(g => { const d = Math.ceil((g.til - now()) / DAY);
      return `<div class="card"><div class="small muted">Mit eget mål · ${d >= 0 ? (d === 0 ? 'i dag' : 'inden ' + new Date(g.til).toLocaleDateString('da-DK', { weekday: 'long' })) : 'fristen er gået, og det er helt i orden'}</div>
      <h2 style="margin:4px 0 8px;${g.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(g.t)}</h2>
      ${g.done ? `<div class="small" style="color:var(--sage-ink);font-weight:600">✔ Klaret. ${esc(b.navn)} har fået besked.</div>` :
        `<div class="note" style="background:var(--cream)"><b>${esc(b.navn)} hepper:</b> "Du kan godt. Ring bagefter, hvis du vil."</div><div class="row"><button class="btn sm sage" data-done="${g.id}">Klaret</button><button class="btn sm cream" data-not>Ikke i dag</button></div>`}</div>`; }).join('')}
    <button class="btn block cream" id="gNew" style="position:relative;z-index:1">${svg('plus')} Nyt mål</button>
    <p class="small muted" style="margin:10px 6px;position:relative;z-index:1">Ingen point, ingen streaks, ingen skam.</p>
    <div class="sec">Kompetencekort-guiden</div>
    <div class="card"><p class="small">Forsvarets kompetencekort beskriver tjenesten i civile vendinger. Guiden spørger: <b>Hvornår har du vist det?</b></p>
      <label class="lbl">Kompetence</label><select id="kK">${KOMP.map(k => `<option>${k}</option>`).join('')}</select>
      <label class="lbl">Situation</label><textarea id="kS" placeholder="Ingen missionsnavne eller tjenestesteder"></textarea><label class="lbl">Handling</label><textarea id="kH"></textarea><label class="lbl">Resultat</label><textarea id="kR"></textarea>
      <button class="btn teal block" style="margin-top:12px" id="kOk">Lav CV-sætning</button>
      <div class="note" style="margin-top:12px;background:var(--cream)"><b>OPSEC:</b> Kompetencekortet indeholder CPR-nummer og missionsnavne og må aldrig uploades.</div></div>
    ${S.comps.map(c => `<div class="card"><div class="small muted">${esc(c.k)}</div><p style="margin-top:4px">${esc(c.s)}</p></div>`).join('')}${foot()}`, { title: 'Næste mission', icon: 'flag' });
  $$('[data-done]').forEach(x => x.onclick = () => { const g = S.goals.find(g => g.id === x.dataset.done); g.done = true; addMsg('buddy', R.mig, `Mission klaret: ${g.t} ✔`); save(); vib(30); mission(); toast(`Godt gået. ${b.navn} har fået besked.`); });
  $$('[data-not]').forEach(x => x.onclick = () => toast('Helt i orden. Næste gang er også en dag.'));
  $('#gNew').onclick = () => sheet(`<h2>Nyt mål</h2><label class="lbl">Mål</label><input id="gT"><label class="lbl">Inden</label><input id="gD" type="date"><button class="btn teal block" style="margin-top:14px" id="gOk">Gem og del med ${esc(b.navn)}</button>`, (el, close) => {
    $('#gOk', el).onclick = () => { const t = $('#gT', el).value.trim(); if (!t) return toast('Skriv et mål.'); const dv = $('#gD', el).value; S.goals.push({ id: 'g' + now(), t, til: dv ? new Date(dv + 'T20:00').getTime() : now() + 3 * DAY, done: false }); save(); close(); mission(); };
  });
  $('#kOk').onclick = () => { const k = $('#kK').value, s = $('#kS').value.trim(), h = $('#kH').value.trim(), r = $('#kR').value.trim();
    if (!s || !h || !r) return toast('Udfyld situation, handling og resultat.');
    const low = x => x.charAt(0).toLowerCase() + x.slice(1).replace(/[.!]+$/, '');
    S.comps.unshift({ k, s: `${k === 'Anden kompetence' ? 'Jeg' : `Jeg har vist ${k.toLowerCase()}, da jeg`} ${low(s)}. Jeg ${low(h)}, og resultatet blev, at ${low(r)}.` }); save(); mission(); };
}
const SNART = {
  dating: { t: 'Dating', d: 'At møde en partner, der forstår livet som veteran eller pårørende, i en tryggere ramme.', p: ['MitID kræves for at oprette en datingprofil (Yakovs idé)', 'Kun 18+, verificeret og frivilligt', 'Separat profil', 'Gensidigt ja før beskeder, ingen præcis placering', '"Del din date med din buddy"'] },
  betaling: { t: 'Betaling', d: 'Betal for aktiviteter og kontingenter, del regninger og saml ind.', p: ['Hjemmebasen rører aldrig pengene selv', 'Bygges på en licenseret udbyder (PSD2)', 'Gemmer aldrig kort- eller kontonumre'] },
  miniapps: { t: 'Mini-apps', d: 'Veteranhjem og foreninger kan lave små apps inde i Hjemmebasen.', p: ['Fx booking af sejlture eller medlemskort', 'Sandkasse uden adgang til øvrige data', 'Tilladelse pr. ting'] },
};
function snart() {
  shell(`<p class="muted" style="margin:0 6px 12px;position:relative;z-index:1">Specificeret, men ikke bygget. Tillid først, netværkseffekt dernæst, penge til sidst.</p>
    ${Object.entries(SNART).map(([k, s]) => `<a class="card" href="#/snart/${k}" style="display:flex;gap:12px;align-items:center"><div class="grow"><b>${s.t}</b> <span class="eks">FASE 4</span><div class="small muted">${esc(s.d)}</div></div>${svg('chev', 'chev')}</a>`).join('')}${foot()}`, { title: 'Snart', icon: 'soon' });
}
function snartDetalje(id) {
  const s = SNART[id]; if (!s) return snart();
  shell(`${backRow('#/snart', 'Snart')}<div class="card"><span class="eks">SNART · FASE 4</span><p style="margin:10px 0">${esc(s.d)}</p><ul style="padding-left:18px">${s.p.map(x => `<li style="margin:4px 0">${esc(x)}</li>`).join('')}</ul></div>${foot()}`, { title: s.t, icon: 'soon' });
}
function om() {
  shell(`<div class="card"><h2>Hvad er det?</h2><p>Hjemmebasen er tjenesten bag Batteriet: dit eget batteri, familiens batterier, kalender, buddy, chat, et lukket fællesskab, hjælp og aktiviteter samlet ét sted. Tidligere arbejdstitel: BuddyChat.</p></div>
    <div class="card"><h2>Designprincipper</h2><ul style="padding-left:18px">
      <li>Bygget til en dag uden overskud: du bestemmer selv, hvad du ser. "Kun batteriet" er en lige så god forside som "Alt".</li>
      <li>Hjemkommunen først, placeringen i anden række. Er du væk hjemmefra, kommer det nære først og hjemmet tydeligt bagefter.</li>
      <li>Hjælp virker uden login, og "Hjælp nu" kan aldrig slås fra.</li>
      <li>Du godkender altid selv: et billede af en kalender bliver kun til planer eller et offentligt program, når du har tjekket hver linje.</li>
      <li>Tryghed før vækst: kun med invitation, ingen algoritme, ingen reklamer, ingen profilering af helbred, ingen kommentarer.</li>
      <li>Ærlighed: planlagte moduler står som "Snart", og alle hjælpedata har kilde og dato.</li></ul></div>
    <div class="card"><h2>Om denne prototype</h2><p class="small">Ren JavaScript, installerbar som app. Alt gemmes kun på telefonen. Personer, planer, opslag og aktiviteter er fiktive, og illustrationerne er tegnede. Hjælpekataloget (${ITEMS.length} tilbud) og veterankontakterne i ${KOORD.kommuner.length} kommuner er rigtige og kommer fra BuddyChat v0.3. Tekstgenkendelsen er Tesseract.js 5.1.1 (Apache-2.0), lagt lokalt.</p>
      <p class="small" style="margin-top:8px">Idé og projektejer: Yakov Munkebo. Familiens batteri: Katalins idé. Design: projektgruppens skitser. Gruppe: Yakov, Luci, Malene og Katalin · Innovation og Entrepreneurship, EAAA.</p></div>${foot()}`, { title: 'Om Hjemmebasen', icon: 'info' });
}

/* ================================================================== start */
if (S.extra) Object.assign(PERSONER, S.extra);
if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js').catch(() => {}); }
/* Opstart sker i live.js (indlæses efter denne fil) */
