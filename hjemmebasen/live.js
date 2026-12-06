/* Hjemmebasen – live-chat inde i appen.
   Når man er logget ind, er man automatisk med i ét fælles rum med alle andre, der har appen åben.
   Telefonerne taler direkte sammen (WebRTC via Trystero 0.27, MIT, i vendor/trystero). Offentlige Nostr-relæer
   bruges kun til at finde hinanden; beskederne går krypteret direkte mellem telefonerne. Ingen server. */
'use strict';

const LIVE_APP = 'yakovm267.github.io/batteri/hjemmebasen';
const LIVE_ROOM = 'faellesrum-1';
const LIVE = { room: null, status: 'off', members: {}, act: {}, t0: 0, beat: null };
const relayParam = () => new URLSearchParams(location.search).get('relay');

function loadScript(src) {
  return new Promise((res, rej) => { if ([...document.scripts].some(s => s.src.endsWith(src))) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Kunne ikke hente ' + src)); document.head.append(s); });
}
const liveMeId = () => { if (!S.liveId) { S.liveId = Math.random().toString(36).slice(2, 10); save(); } return S.liveId; };
const liveMyName = () => (S.chatNavn || P(role().mig).navn).slice(0, 24);

/* Forbind i baggrunden. På login-skærmen lytter man kun (så navne kan tjekkes); synlig bliver man først efter login. */
async function liveConnect() {
  if (LIVE.room || LIVE.status === 'connecting') { if (LIVE.room) livePublish(); return; }
  LIVE.status = 'connecting'; LIVE.t0 = now();
  try { await loadScript('vendor/trystero/trystero.min.js'); } catch (e) { LIVE.status = 'off'; return; }
  const cfg = { appId: LIVE_APP, password: 'hb-faellesrum', identity: 'none', maxUsers: 20 };
  const relay = relayParam();
  const room = relay ? HBTrystero.joinWs({ ...cfg, relayConfig: { urls: [relay] } }, LIVE_ROOM) : HBTrystero.joinNostr(cfg, LIVE_ROOM);
  LIVE.room = room;
  LIVE.state = room.makeUserState('p', null);
  LIVE.act.chat = room.makeAction('chat');
  LIVE.act.hist = room.makeAction('hist');
  LIVE.state.onChange((v, ctx) => {
    if (ctx.self) return;
    if (ctx.removed || !v || !v.id) delete LIVE.members[ctx.userId]; else LIVE.members[ctx.userId] = { ...v, online: ctx.online !== false, seen: now() };
    liveRefresh();
  }, { replay: true });
  room.onPeerJoin(({ peerId }) => { LIVE.status = 'online'; if (S.role) LIVE.act.hist.send({ msgs: liveHistory(null) }, { target: peerId }).catch(() => {}); liveRefresh(); });
  room.onPeerLeave(({ userId }) => { if (LIVE.members[userId]) LIVE.members[userId].online = false; liveRefresh(); });
  room.onUserLeave && room.onUserLeave(({ userId }) => { if (LIVE.members[userId]) LIVE.members[userId].online = false; liveRefresh(); });
  LIVE.act.chat.onMessage(m => liveReceive(m));
  LIVE.act.hist.onMessage((d, ctx) => {
    if (d.want && S.role) { LIVE.act.hist.send({ msgs: liveHistory(d.id) }, { target: ctx.peerId }).catch(() => {}); return; }
    (d.msgs || []).forEach(m => liveReceive(m, true)); liveRefresh();
  });
  livePublish();
  LIVE.status = 'online';
  setTimeout(() => { if (LIVE.act.hist) LIVE.act.hist.send({ want: true, id: liveMeId() }).catch(() => {}); }, 1500);
  // Livstegn: en telefon, der bare lukkes, vises som væk efter ca. 50 sekunder
  clearInterval(LIVE.beat); LIVE.beat = setInterval(() => { livePublish(); liveRefresh(); }, 20000);
}
/* Lige efter login: bliv synlig og hent de seneste beskeder fra dem, der er her */
async function liveAfterLogin() {
  if (!LIVE.room) await liveConnect();
  livePublish();
  setTimeout(() => { if (LIVE.act.hist) LIVE.act.hist.send({ want: true, id: liveMeId() }).catch(() => {}); }, 800);
}
function livePublish() {
  if (!LIVE.state || !S.role) return;
  LIVE.state.set({ id: liveMeId(), navn: liveMyName(), p: role().mig, joined: S.liveJoined || (S.liveJoined = now()), at: now() }).catch(() => {});
}
function liveLeave() {
  clearInterval(LIVE.beat);
  if (LIVE.state) LIVE.state.clear().catch(() => {});
  if (LIVE.room) LIVE.room.leave().catch(() => {});
  LIVE.room = null; LIVE.members = {}; LIVE.status = 'off';
}

/* Er navnet allerede i brug af en, der er online? */
const liveNameTaken = nm => liveOnline().some(m => String(m.navn).trim().toLowerCase() === String(nm).trim().toLowerCase());
/* De andre, der er online. Skulle to alligevel ende med samme navn (fx samtidigt login), får de et tal. */
function liveOnline() {
  const byId = {};
  Object.values(LIVE.members).forEach(m => { if (m.id && m.id !== S.liveId && (!byId[m.id] || byId[m.id].at < m.at)) byId[m.id] = m; });
  return Object.values(byId).filter(m => m.online && now() - (m.seen || 0) < 50000).sort((a, b) => (a.joined || 0) - (b.joined || 0));
}
function liveLabel(id) {
  const all = [...liveOnline(), { id: S.liveId, navn: liveMyName(), joined: S.liveJoined || 0 }].sort((a, b) => (a.joined || 0) - (b.joined || 0));
  const me = all.find(m => m.id === id); if (!me) { const k = (S.liveNames || {})[id]; return k || 'Ukendt'; }
  const same = all.filter(m => m.navn === me.navn);
  return same.length > 1 ? `${me.navn} ${same.indexOf(me) + 1}` : me.navn;
}

/* Beskeder: 'live-all' er fællesrummet, 'live-<id>' er privat med én person */
function liveHistory(forId) {
  const out = [], me = S.liveId;
  Object.entries(S.chats || {}).forEach(([k, arr]) => {
    if (!k.startsWith('live-')) return;
    const other = k.slice(5);
    if (k !== 'live-all' && other !== forId) return;
    arr.filter(m => m.id && !m.sys).slice(-60).forEach(m => out.push({ id: m.id, from: m.fromId, fromNavn: m.fromNavn, p: m.fra, to: k === 'live-all' ? 'all' : (m.fromId === me ? other : me), t: m.t, at: m.at }));
  });
  return out.slice(-200);
}
function liveReceive(m, quiet) {
  if (!S.role || !m || !m.id) return;
  const me = liveMeId();
  if (m.to !== 'all' && m.to !== me && m.from !== me) return;
  const key = m.to === 'all' ? 'live-all' : 'live-' + (m.from === me ? m.to : m.from);
  const arr = (S.chats[key] = S.chats[key] || []);
  if (arr.some(x => x.id === m.id)) return;
  S.liveNames = S.liveNames || {}; if (m.from !== me && m.fromNavn) S.liveNames[m.from] = m.fromNavn;
  arr.push({ id: m.id, fromId: m.from, fromNavn: m.fromNavn, fra: m.from === me ? role().mig : (m.p || 'kim'), t: String(m.t).slice(0, 2000), at: m.at || now() });
  arr.sort((a, b) => a.at - b.at);
  const open = location.hash.endsWith('/chat/' + key);
  if (m.from !== me && !open) S.unread[key] = (S.unread[key] || 0) + 1;
  save();
  if (open) renderMsgs(key);
  else if (!quiet && m.from !== me && S.notif.chat && on('chat')) toast(S.discreet ? 'Ny besked' : `${m.fromNavn}${m.to === 'all' ? ' i Fællesrum' : ''}: ${String(m.t).slice(0, 60)}`, 3500);
  if (!open && !quiet) liveRefresh();
}
function liveSend(key, text) {
  const me = liveMeId();
  const m = { id: me + '-' + now() + '-' + Math.random().toString(36).slice(2, 6), from: me, fromNavn: liveLabel(me), p: role().mig, to: key === 'live-all' ? 'all' : key.slice(5), t: text, at: now() };
  liveReceive(m, true);
  if (LIVE.act.chat) LIVE.act.chat.send(m).catch(() => toast('Beskeden kunne ikke sendes. Prøv igen om lidt.'));
}

/* Samtaler i chatlisten: fællesrummet øverst, så hver person, der er online, og tidligere private samtaler */
function liveChatIds() {
  if (!S.role) return [];
  const ids = ['live-all', ...liveOnline().map(m => 'live-' + m.id)];
  Object.keys(S.chats || {}).forEach(k => { if (k.startsWith('live-') && !ids.includes(k) && (S.chats[k] || []).some(x => !x.sys)) ids.push(k); });
  return ids;
}
function liveChatName(id) {
  if (id === 'live-all') { const n = liveOnline().length; return `Fællesrum (live)${n ? ` · ${n} online` : ''}`; }
  const pid = id.slice(5), online = liveOnline().some(m => m.id === pid);
  return `${liveLabel(pid)}${online ? '' : ' (ikke online)'}`;
}
const livePerson = id => { const m = Object.values(LIVE.members).find(x => x.id === id.slice(5)); return m ? m.p : null; };

/* Gentegn chatlisten stille, når nogen kommer eller går (ikke mens man skriver) */
let liveTimer = null;
function liveRefresh() {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    if ($('.sheet-bg')) return;
    const h = location.hash;
    if (h === '#/chat' || h === '#/buddynet') { const y = window.scrollY; route(); window.scrollTo(0, y); }
    else if (h === '#/chat/live-all') { const t = $('#liveWho'); if (t) t.innerHTML = liveWhoHTML(); }
  }, 300);
}
function liveWhoHTML() {
  const on2 = liveOnline();
  return on2.length ? `Online nu: ${on2.map(m => esc(liveLabel(m.id))).join(', ')}` : (now() - LIVE.t0 > 15000 ? 'Ingen andre online endnu. Er I på samme wifi? På skole- eller gæstenet kan én telefon dele hotspot.' : 'Forbinder …');
}

/* Opstart: forbind, hvis man allerede er logget ind */
route();
lockScreen();
if (S.role) liveConnect();
