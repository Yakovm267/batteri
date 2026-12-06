/* Hjemmebasen – live-rum for 2–7 personer.
   Telefonerne forbinder sig direkte til hinanden (WebRTC via Trystero, MIT). Offentlige Nostr-relæer bruges kun
   til at finde hinanden; selve batteri, status og chat går krypteret direkte mellem telefonerne.
   Der er ingen server, og intet gemmes andre steder end på telefonerne. */
'use strict';

const SEATS = {
  A: { p: 'kim', role: 'veteran' }, B: { p: 'lise', role: 'paaroerende' }, C: { p: 'jens', role: 'veteran' }, D: { p: 'camilla', role: 'paaroerende' },
  E: { p: 'ahmed', role: 'veteran' }, F: { p: 'sanne', role: 'paaroerende' }, G: { p: 'mathias', role: 'veteran' },
};
const SEAT_BUDDY = { A: 'C', C: 'A', B: 'D', D: 'B', E: 'F', F: 'E', G: 'A' };
const seatOfPerson = pid => Object.keys(SEATS).find(k => SEATS[k].p === pid);
const LIVE_APP = 'yakovm267.github.io/batteri/hjemmebasen';
const LIVE_URL = code => location.origin + location.pathname + '?rum=' + encodeURIComponent(code);

const LIVE = { room: null, code: null, status: 'off', peers: 0, members: {}, act: {}, me: null, joinedAt: 0, lastErr: null, t0: 0 };

function loadScript(src) {
  return new Promise((res, rej) => { if ([...document.scripts].some(s => s.src.endsWith(src))) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Kunne ikke hente ' + src)); document.head.append(s); });
}
const relayParam = () => new URLSearchParams(location.search).get('relay');

/* Forbind til rummet. seat kan være null: så ser man bare, hvilke pladser der er optaget. */
async function liveConnect(code, seat) {
  if (LIVE.room && LIVE.code === code) { if (seat) livePublish(); return; }
  if (LIVE.room) { try { await LIVE.room.leave(); } catch (e) {} LIVE.room = null; }
  LIVE.code = code; LIVE.status = 'connecting'; LIVE.members = {}; LIVE.t0 = now(); LIVE.joinedAt = LIVE.joinedAt || now();
  await loadScript('vendor/trystero/trystero.min.js');
  const cfg = { appId: LIVE_APP, password: 'hb:' + code, identity: 'none', maxUsers: 12 };
  const relay = relayParam();
  const room = relay ? HBTrystero.joinWs({ ...cfg, relayConfig: { urls: [relay] } }, 'rum-' + code) : HBTrystero.joinNostr(cfg, 'rum-' + code);
  LIVE.room = room;
  LIVE.state = room.makeUserState('p', null);
  LIVE.act.chat = room.makeAction('chat');
  LIVE.act.hist = room.makeAction('hist');
  LIVE.state.onChange((v, ctx) => {
    if (ctx.self) return;
    if (ctx.removed || !v) delete LIVE.members[ctx.userId]; else LIVE.members[ctx.userId] = { ...v, online: ctx.online !== false, seen: now() };
    liveChanged(v, ctx);
  }, { replay: true });
  room.onPeerJoin(({ peerId }) => {
    LIVE.peers = Object.keys(room.getPeers()).length; LIVE.status = 'online';
    // Ny i rummet: send vores seneste beskeder og opslag, så de kan læse med fra start
    if (S.live && S.live.code === code) LIVE.act.hist.send({ msgs: liveHistory('all'), posts: livePosts() }, { target: peerId }).catch(() => {});
    liveRefresh();
  });
  room.onPeerLeave(({ userId }) => { LIVE.peers = Object.keys(room.getPeers()).length; if (LIVE.members[userId]) LIVE.members[userId].online = false; liveRefresh(); });
  room.onUserLeave && room.onUserLeave(({ userId }) => { if (LIVE.members[userId]) LIVE.members[userId].online = false; liveRefresh(); });
  room.onError && room.onError(e => { LIVE.lastErr = e.code || e.message; });
  LIVE.act.chat.onMessage(d => liveReceive(d));
  LIVE.act.hist.onMessage((d, ctx) => {
    if (d.want && S.live) { LIVE.act.hist.send({ msgs: liveHistory(d.seat), posts: livePosts() }, { target: ctx.peerId }).catch(() => {}); return; }
    (d.msgs || []).forEach(m => liveReceive(m, true)); (d.posts || []).forEach(p => livePostIn(p, true)); liveRefresh();
  });
  if (seat) livePublish();
  LIVE.status = 'online';
  // Livstegn: telefoner, der bare lukkes, når ikke at sige farvel. Uden livstegn i 50 sek. vises man som væk.
  clearInterval(LIVE.beat); LIVE.beat = setInterval(() => { if (S.live) livePublish(); if (Object.values(LIVE.members).some(m => m.online && now() - m.seen > 50000)) liveRefresh(); }, 20000);
  setTimeout(liveRefresh, 400);
}
function liveMember(seat) { return Object.values(LIVE.members).find(m => m.seat === seat && m.online); }
const liveTaken = () => new Set(Object.values(LIVE.members).filter(m => m.online && m.seat && now() - (m.seen || 0) < 50000).map(m => m.seat));

/* Min tilstand, som alle i rummet ser */
function livePublish() {
  if (!LIVE.state || !S.live) return;
  const seat = S.live.seat;
  LIVE.state.set({ seat, navn: P(SEATS[seat].p).navn, lvl: S.level, charging: !!S.charging, status: S.buddy.mine.type, statusAt: S.buddy.mine.at, buddy: S.live.buddy || SEAT_BUDDY[seat], joined: S.live.joined, at: now() }).catch(() => {});
}
function liveSync() { if (S.live) livePublish(); }

/* Nogen ændrede deres tilstand */
function liveChanged(v, ctx) {
  if (!S.live || !v) return liveRefresh();
  const prev = ctx.prev;
  // Samme plads to steder: den, der kom sidst, får besked
  if (v.seat === S.live.seat && v.joined && S.live.joined && v.joined < S.live.joined && !LIVE.warned) {
    LIVE.warned = true; toast(`Plads ${v.seat} er allerede taget af en anden telefon. Vælg en anden plads under Profil.`, 6000);
  }
  // Min buddy trykker "Ring til mig"
  const myBuddy = S.live.buddy || SEAT_BUDDY[S.live.seat];
  if (v.status === 'call' && (v.seat === myBuddy || v.buddy === S.live.seat) && (!prev || prev.status !== 'call' || prev.statusAt !== v.statusAt)) {
    S.buddy.theirs = { type: 'call', at: v.statusAt || now(), from: v.seat }; S.buddy.call = true; save(); vib([60, 60, 60]);
    toast(S.discreet ? 'Ny notifikation' : `${v.navn} har trykket "Ring til mig"`, 5000);
  }
  if (v.seat === myBuddy && v.status === 'ok' && prev && prev.status === 'call') { S.buddy.theirs = { type: 'ok', at: v.statusAt || now() }; S.buddy.call = false; save(); }
  // Et batteri bliver rødt
  if (v.lvl <= 2 && !v.charging && (!prev || prev.lvl > 2) && liveNotify(v.seat) && S.notif.familie && on('familie')) toast(S.discreet ? 'Ny notifikation' : `${v.navn} er på trin ${v.lvl}`, 4000);
  liveRefresh();
}
const liveVis = seat => (S.liveVis || {})[seat] || { show: true, notify: true };
const liveNotify = seat => liveVis(seat).notify && liveVis(seat).show;

/* Chat */
/* Historik til en anden telefon: fællesbeskeder, og private beskeder kun mellem mig og netop den plads */
function liveHistory(forSeat) {
  const out = [], me = S.live.seat;
  Object.entries(S.chats || {}).forEach(([k, arr]) => {
    if (!k.startsWith('live-')) return;
    const other = k.slice(5);
    if (k !== 'live-all' && other !== forSeat) return;
    arr.filter(m => m.id && !m.sys).slice(-60).forEach(m => { const fromSeat = seatOfPerson(m.fra); out.push({ id: m.id, fromSeat, to: k === 'live-all' ? 'all' : (fromSeat === me ? other : me), t: m.t, at: m.at }); });
  });
  return out.slice(-200);
}
function liveChatKey(m) { const me = S.live.seat; if (m.to === 'all') return 'live-all'; return 'live-' + (m.fromSeat === me ? m.to : m.fromSeat); }
function liveReceive(m, quiet) {
  if (!S.live || !m || !m.id) return;
  if (m.to !== 'all' && m.to !== S.live.seat && m.fromSeat !== S.live.seat) return; // privat besked til en anden
  const key = liveChatKey(m);
  const arr = (S.chats[key] = S.chats[key] || []);
  if (arr.some(x => x.id === m.id)) return;
  arr.push({ id: m.id, fra: SEATS[m.fromSeat] ? SEATS[m.fromSeat].p : m.fromSeat, t: String(m.t).slice(0, 2000), at: m.at || now() });
  arr.sort((a, b) => a.at - b.at);
  const open = location.hash.endsWith('/chat/' + key);
  if (m.fromSeat !== S.live.seat && !open) S.unread[key] = (S.unread[key] || 0) + 1;
  save();
  if (open) renderMsgs(key);
  else if (!quiet && m.fromSeat !== S.live.seat && S.notif.chat && on('chat')) toast(S.discreet ? 'Ny besked' : `${P(SEATS[m.fromSeat].p).navn}${m.to === 'all' ? ' i Rummet' : ''}: ${String(m.t).slice(0, 60)}`, 3500);
  if (!open && !quiet) liveRefresh();
}
function liveSend(key, text) {
  const to = key === 'live-all' ? 'all' : key.slice(5);
  const m = { id: S.live.seat + '-' + now() + '-' + Math.random().toString(36).slice(2, 6), fromSeat: S.live.seat, to, t: text, at: now() };
  liveReceive(m, true);
  if (LIVE.act.chat) LIVE.act.chat.send(m).catch(() => toast('Beskeden kunne ikke sendes. Er du forbundet?'));
}

/* Opslag i fællesskabet */
function livePosts() { return (S.feed || []).filter(p => p.live).slice(-30).map(p => ({ id: p.id, fromSeat: p.fromSeat, t: p.t, at: p.at, img: p.img, til: p.til })); }
function livePostIn(p, quiet) {
  if (!S.live || !p || !p.id || (S.feed || []).some(x => x.id === p.id)) return;
  S.feed.push({ id: p.id, live: true, fromSeat: p.fromSeat, fra: SEATS[p.fromSeat] ? SEATS[p.fromSeat].p : 'kim', til: p.til || 'Rummet', t: String(p.t).slice(0, 1000), at: p.at, img: p.img, r: {} });
  save();
  if (!quiet && S.notif.feed && on('feed')) toast(`${P(SEATS[p.fromSeat].p).navn} delte et opslag`, 3000);
}
function livePostSend(t, til, img) {
  const p = { id: 'post-' + S.live.seat + '-' + now(), fromSeat: S.live.seat, t, at: now(), img, til };
  livePostIn(p, true);
  if (LIVE.act.chat) LIVE.act.hist.send({ posts: [p] }).catch(() => {});
}

/* Gentegn den aktuelle skærm stille, når noget ændrer sig (ikke mens man skriver) */
let liveTimer = null;
function liveRefresh() {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT')) { const el = $('#liveBox'); if (el) el.innerHTML = liveBoxInner(el.dataset.chips !== '0'); return; }
    if ($('.sheet-bg')) { const el = $('#liveBox'); if (el) el.innerHTML = liveBoxInner(el.dataset.chips !== '0'); return; }
    const h = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (!S.role && $('#seatGrid')) return liveLoginDraw();
    if (['', 'familiekompas', 'buddynet', 'buddy', 'chat', 'profil', 'notifikationer'].includes(h) && !location.hash.includes('/chat/')) { const y = window.scrollY; route(); window.scrollTo(0, y); }
    else { const el = $('#liveBox'); if (el) el.innerHTML = liveBoxInner(el.dataset.chips !== '0'); }
  }, 250);
}

/* Liste over de andre i rummet, til familiebatterier, buddy og chat */
function liveOthers() {
  const seen = {};
  Object.values(LIVE.members).forEach(m => { if (m.seat && m.seat !== (S.live && S.live.seat) && SEATS[m.seat]) { if (!seen[m.seat] || seen[m.seat].at < m.at) seen[m.seat] = m; } });
  return Object.values(seen).map(m => ({ ...m, online: m.online && now() - (m.seen || 0) < 50000 })).sort((a, b) => a.seat.localeCompare(b.seat));
}
/* Familiebatterier i live-tilstand: de andre i rummet */
function liveFamily() {
  return liveOthers().map(m => ({ id: SEATS[m.seat].p, seat: m.seat, rel: `Plads ${m.seat}${m.online ? '' : ' · offline'}`, niveau: m.lvl || 3, charging: !!m.charging, at: m.at, show: liveVis(m.seat).show, notify: liveVis(m.seat).notify, live: true, online: m.online, status: m.status }));
}

function liveBoxInner(chips = true) {
  if (!S.live) return '';
  const others = liveOthers(), on2 = others.filter(m => m.online).length;
  const waiting = on2 === 0 && now() - LIVE.t0 > 15000;
  return `<div class="row"><span class="livedot ${on2 ? 'on' : ''}"></span><div class="grow"><b>Live-rum ${esc(S.live.code)}</b> · plads ${S.live.seat}
    <div class="small muted">${on2 ? `${on2} ${on2 === 1 ? 'anden' : 'andre'} er her: ${others.filter(m => m.online).map(m => esc(m.navn)).join(', ')}` : LIVE.status === 'connecting' ? 'Forbinder …' : 'Venter på de andre …'}</div></div>
    <button class="btn sm cream" data-liveqr>QR</button></div>
    ${chips && others.length && typeof fbHTML === 'function' ? `<div class="fam-wrap" style="justify-content:flex-start;gap:14px 16px;padding:12px 0 0">${others.filter(m => liveVis(m.seat).show).map(m => `<a class="fbw" href="#/chat/live-${m.seat}" style="width:64px">${fbHTML({ niveau: m.lvl || 3, charging: m.charging }, m.seat)}<small>${esc(m.navn)}${m.status === 'call' ? ' 📞' : ''}${m.online ? '' : ' (væk)'}</small></a>`).join('')}</div>` : ''}
    ${waiting ? `<p class="tiny muted" style="margin-top:8px">Ingen fundet endnu. Er I på samme wifi? Er wifi'et et skole- eller gæstenet, så lad én telefon dele hotspot og log de andre på den.</p>` : ''}`;
}
function liveBoxHTML(chips = true) { return S.live ? `<div class="card cream" id="liveBox" data-chips="${chips ? 1 : 0}" style="padding:12px 14px">${liveBoxInner(chips)}</div>` : ''; }

/* QR i appen, så flere kan komme ind i samme rum */
function liveQrSheet(code) {
  code = code || (S.live && S.live.code);
  const url = LIVE_URL(code);
  let svgTag = '';
  try { const q = qrcode(0, 'M'); q.addData(url); q.make(); svgTag = q.createSvgTag({ cellSize: 6, margin: 3, scalable: true }); } catch (e) {}
  sheet(`<h2>Kom ind i rummet</h2><p class="small muted">Lad de andre scanne koden med kameraet. De vælger selv en ledig plads A–G.</p>
    <div class="qrbox">${svgTag}</div><div class="code" style="margin-top:10px">${esc(code)}</div>
    <p class="tiny muted" style="margin-top:8px;overflow-wrap:anywhere">${esc(url)}</p>
    <button class="btn block teal" style="margin-top:12px" id="qrShare">Del link</button><button class="btn block" style="margin-top:8px" data-x>Luk</button>`, (el, c) => {
    $('[data-x]', el).onclick = c;
    $('#qrShare', el).onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'Hjemmebasen live-rum', url }); else { await navigator.clipboard.writeText(url); toast('Linket er kopieret.'); } } catch (e) {} };
  });
}
document.addEventListener('click', e => { if (e.target.closest('[data-liveqr]')) liveQrSheet(); });

/* Login: vælg plads i rummet */
function liveLogin(code) {
  LIVE.loginCode = code;
  liveConnect(code, null).catch(e => { LIVE.lastErr = e.message; liveLoginDraw(); });
  liveLoginDraw();
}
function liveLoginDraw() {
  const code = LIVE.loginCode, taken = liveTaken();
  app().innerHTML = `<div class="hills">${hillsSVG()}</div><div class="login">
    <div class="mark">HJEMMEBASEN</div>
    <div class="invite">${svg('people')}<div><b>Live-rum ${esc(code)}</b><br><span class="small">Vælg din plads. Op til 7 personer ser hinandens batteri og status og kan skrive sammen, direkte mellem telefonerne.</span></div></div>
    <div class="small muted" style="text-align:center">${LIVE.lastErr ? 'Forbindelsen drillede: ' + esc(LIVE.lastErr) : LIVE.status === 'connecting' ? 'Forbinder til rummet …' : `${taken.size} ${taken.size === 1 ? 'plads er' : 'pladser er'} taget`}</div>
    <div class="seats" id="seatGrid">${Object.entries(SEATS).map(([k, s]) => { const t = taken.has(k); return `<button class="seat ${t ? 'taken' : ''}" data-seat="${k}" ${t ? 'disabled' : ''}><b>${k}</b>${av(s.p)}<span>${esc(P(s.p).navn)}</span><small>${s.role === 'veteran' ? 'Veteran' : 'Pårørende'}${t ? ' · optaget' : ''}</small></button>`; }).join('')}</div>
    <p class="tiny muted">Rollen er kun et udgangspunkt for demoen. Navnene er fiktive. Intet sendes til en server: telefonerne taler direkte sammen, krypteret, og kun mens appen er åben.</p>
    <a class="btn block" href="./">Prøv i stedet alene (uden live)</a></div>`;
  $$('[data-seat]').forEach(b => b.onclick = () => liveTakeSeat(code, b.dataset.seat));
}
function liveTakeSeat(code, seat) {
  if (liveTaken().has(seat)) return toast('Pladsen er lige blevet taget. Vælg en anden.');
  const s = SEATS[seat];
  startRole(s.role);
  S.live = { code, seat, joined: now(), buddy: SEAT_BUDDY[seat] };
  S.unread = {}; S.feed = S.feed.filter(p => !p.live);
  S.chats = { 'live-all': [{ sys: true, t: `Rummet ${code}. Alle her kan læse med.`, at: now() }] };
  save();
  history.replaceState(null, '', location.pathname + '?rum=' + encodeURIComponent(code) + (relayParam() ? '&relay=' + encodeURIComponent(relayParam()) : '') + '#/');
  livePublish(); route(); toast(`Du er ${P(s.p).navn} på plads ${seat}.`);
  setTimeout(() => { if (LIVE.act.hist) LIVE.act.hist.send({ want: true, seat }).catch(() => {}); }, 600);
}
function liveLeave() {
  if (LIVE.state) LIVE.state.clear().catch(() => {});
  if (LIVE.room) LIVE.room.leave().catch(() => {});
  LIVE.room = null; LIVE.code = null; LIVE.members = {};
  delete S.live; save();
}
/* Start et nyt rum (fra login) */
function liveNewRoom() {
  const code = 'HB-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  history.replaceState(null, '', location.pathname + '?rum=' + code);
  liveLogin(code);
  setTimeout(() => liveQrSheet(code), 300);
}
/* Ved opstart: genoptag rummet */
function liveBoot() {
  const code = new URLSearchParams(location.search).get('rum');
  if (S.live && (!code || code === S.live.code)) { liveConnect(S.live.code, S.live.seat).catch(() => {}); return false; }
  if (code) { if (S.live) liveLeave(); S = {}; save(); liveLogin(code); return true; }
  return false;
}

/* ================================================================== opstart af hele appen */
if (!liveBoot()) route();
lockScreen();
