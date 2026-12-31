'use strict';
{
const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const db = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  raw(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; },
};

/* ---------------------------------------------------------------- icons */
const I = {
  sofa: '<path d="M4 12V8.500A2.500 2.500 0 0 1 6.500 6h11A2.500 2.500 0 0 1 20 8.500V12M3.500 11A1.800 1.800 0 0 1 6 12.700V14h12v-1.300a1.800 1.800 0 1 1 3 1.300V18H3v-4a1.800 1.800 0 0 1 .5-3zM5 18v2M19 18v2"/>',
  remote: '<rect x="7" y="2.500" width="10" height="19" rx="3.500"/><circle cx="12" cy="8" r="2"/><path d="M10 14h.01M14 14h.01M10 17.500h.01M14 17.500h.01"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8.500 20.500h7M10.500 8.500v5l4-2.500z"/>',
  play: '<path class="f" d="M7 4.600v14.800a1 1 0 0 0 1.500.9l12-7.400a1 1 0 0 0 0-1.800l-12-7.400A1 1 0 0 0 7 4.600z"/>',
  pause: '<rect class="f" x="6" y="4" width="4.500" height="16" rx="1.500"/><rect class="f" x="13.500" y="4" width="4.500" height="16" rx="1.500"/>',
  back: '<path d="M4.500 12a7.500 7.500 0 1 0 2.600-5.700L4.500 8.500M4.500 4v4.500H9"/><text class="f" x="12.200" y="14.700" font-size="6.500" font-weight="800" text-anchor="middle">10</text>',
  fwd: '<path d="M19.500 12a7.500 7.500 0 1 1-2.600-5.700l2.600 2.200M19.500 4v4.500H15"/><text class="f" x="11.800" y="14.700" font-size="6.500" font-weight="800" text-anchor="middle">30</text>',
  stop: '<rect x="5.500" y="5.500" width="13" height="13" rx="2.500"/>', home: '<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM9.500 20.500V14h5v6.500"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/>',
  mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', vd: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 12h5"/>', vu: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 12h5M18 9.500v5"/>',
  hdmi: '<path d="M3.500 8h17v5.500L18 16.500H6l-2.500-3zM8 11.500h.01M12 11.500h.01M16 11.500h.01"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  dots: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.200"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', next: '<path d="M9.500 6l6 6-6 6"/>', share: '<path d="M12 15V3.500M8 7l4-3.500L16 7M7 11H5.500v9.500h13V11H17"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', bulb: '<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.9 1.200-1 2h-5c-.1-.8-.4-1.500-1-2z"/>',
  pad: '<path d="M7.500 7.500h9a5 5 0 0 1 4.900 5.800l-.6 3.300a2.300 2.300 0 0 1-4.200.9L15 15.500H9l-1.600 2a2.300 2.300 0 0 1-4.200-.9l-.6-3.300a5 5 0 0 1 4.900-5.800zM8 10v3M6.500 11.500h3M15 13h.01M17.500 10.500h.01"/>',
  popcorn: '<path d="M6 10.500l1.500 10h9l1.500-10zM10 10.500l.5 10M14 10.500l-.5 10M6 10.500A2.700 2.700 0 0 1 7.200 6a3.500 3.500 0 0 1 6.500-1.700A3 3 0 0 1 17.500 7 2 2 0 0 1 18 10.500"/>',
  cup: '<path d="M5 9.500h11V15a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.500a2.200 2.200 0 0 1 0 4.500H16M8.500 3.500V6M12.500 3.500V6"/>', dome: '<path d="M5 20.500v-7c0-4 4.500-5 7-9 2.500 4 7 5 7 9v7zM9.500 20.500V17a2.500 2.500 0 0 1 5 0v3.500M3 20.500h18"/>',
  moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>', book: '<path d="M12 6.500C10 5 7 4.500 3.500 4.800v13.700c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700V4.800C17 4.500 14 5 12 6.500zM12 6.500v13.700"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"/>', music: '<path d="M9 18V5.500l11-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  badge: '<path d="M12 2.800l7.500 2.700v6c0 4.700-3 8-7.500 9.700-4.500-1.700-7.500-5-7.500-9.700v-6z"/><path class="f" d="M12 7.500l1.300 2.700 2.900.4-2.100 2 .5 2.900-2.600-1.400-2.600 1.400.5-2.900-2.100-2 2.900-.4z"/>', ears: '<path d="M4.500 14.500V12a7.500 7.500 0 0 1 15 0v2.500"/><rect x="3.500" y="13.500" width="4" height="6.500" rx="1.800"/><rect x="16.500" y="13.500" width="4" height="6.500" rx="1.800"/>', look: '<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M7 15l3.500-4 2.500 2.500L15 11l3 4M8 21h8"/>', power: '<path d="M12 3.500v8M7 6.500a7.500 7.500 0 1 0 10 0"/>', undo: '<path d="M9 6L4.500 10.500 9 15M5 10.500h9a5 5 0 0 1 0 10h-3"/>', edit: '<path d="M4.500 19.500l1-4L16 5l3 3L8.500 18.500z"/>',
  crown: '<path d="M3.500 8l4.500 4L12 5l4 7 4.500-4-1.700 10H5.200zM5.500 21h13"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.sun}</svg>`;
const MODE_ICONS = ['pad', 'popcorn', 'cup', 'dome', 'moon', 'book', 'sun', 'music', 'tv', 'sofa', 'crown', 'badge'];
const COLORS = ['#2459b8', '#a8323c', '#a4581c', '#1c6f66', '#45408f', '#8a3f78', '#4c6b2c', '#5d4a45'];

/* ---------------------------------------------------------------- data */
const DEFAULTS = [
  {id: 'ps', name: 'PS Mode', icon: 'pad', color: '#2459b8', look: 'ps', tv: {a: 'input', name: 'playstation'}, scene: 'Game Lights', lights: 'All room lights off, except the one you want on'},
  {id: 'movie', name: 'Movie Mode', icon: 'popcorn', color: '#a8323c', look: 'movie', tv: {a: 'resume'}, scene: 'Movie Lights', lights: 'All room lights off'},
  {id: 'b99', name: 'Nine-Nine Mode', icon: 'badge', color: '#1c6f66', look: 'movie', tv: {a: 'watch', pkg: 'ca.bellmedia.cravetv', link: 'https://www.crave.ca/en/series/brooklyn-ninenine-59273', go: true, title: 'Brooklyn Nine-Nine'}, scene: 'Movie Lights', lights: 'All room lights off'},
  {id: 'snack', name: 'Snack Break', icon: 'cup', color: '#a4581c', look: 'paused', tv: {a: 'control', action: 'pause'}, scene: 'Snack Lights', lights: 'One soft light on'},
];
let modes = db.get('mjModes', null); if (!Array.isArray(modes)) modes = structuredClone(DEFAULTS);
const saveModes = () => { if (!db.set('mjModes', modes)) toast("Couldn't save on this phone"); };
if (!db.get('mjModes2', false)) {
  // Prayer Time and Goodnight went, Brooklyn Nine-Nine came
  if (db.get('mjModes', null)) {
    modes = modes.filter(m => m.id !== 'prayer' && m.id !== 'night');
    if (!modes.some(m => m.id === 'b99')) { const at = Math.max(modes.findIndex(m => m.id === 'movie'), modes.findIndex(m => m.tv && m.tv.a === 'latest')); modes.splice(at + 1, 0, structuredClone(DEFAULTS.find(m => m.id === 'b99'))); }
    db.set('mjModes', modes);
  }
  db.set('mjModes2', true);
}
/** Site names and "English subtitles" don't belong in a title. */
const tidy = t => String(t || '').split(' | ')[0].replace(/\((?:eng(?:lish)?)\.? sub[^)]*\)/i, '').replace(/\bVERY FAST\b/, '').replace(/\s+/g, ' ').trim();
let KEY = null, S = db.get('mjLast', null), conn = 'link', gotAt = 0, lastMode = db.get('mjMode', null), tab = 'room', drag = null, volDrag = false;
let apps = db.get('mjApps', []);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

if (!isIOS) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json'; document.head.append(l); }
// a second copy of the link, in case the phone clears the first one
const keep = {
  async set(k) { try { await (await caches.open('mj-link')).put('link', new Response(k)); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} },
  async get() { try { const r = await caches.match('link', {cacheName: 'mj-link'}); return r ? readKey('k=' + await r.text()) : null; } catch (e) { return null; } },
  async drop() { try { await caches.delete('mj-link'); } catch (e) {} },
};
function readKey(text) { const m = String(text).match(/(?:^|[#&?])k=([a-z0-9]{10,40})(?:$|[&\s])/); return m ? m[1] : null; }
let incoming = null;
{
  const h = location.hash.slice(1), at = h.indexOf('url=');
  if (at >= 0) { incoming = h.slice(at + 4); try { incoming = decodeURIComponent(incoming); } catch (e) {} }
  const k = readKey(location.hash);
  if (k) { if (db.raw('cbxKey') !== k) { S = null; apps = []; db.raw('mjLast', null); db.raw('mjApps', null); } KEY = k; db.raw('cbxKey', k); }
  KEY = KEY || db.raw('cbxKey');
  // the link stays in the address so "Add to Home Screen" keeps this phone linked
  if (location.search || location.hash !== (KEY ? '#k=' + KEY : '')) history.replaceState(null, '', location.pathname + (KEY ? '#k=' + KEY : ''));
}

/* ---------------------------------------------------------------- shows with numbered episodes */
/** {name, url} of the show an episode link belongs to, or null. */
function showOf(u) {
  const m = /^(https?:\/\/[^?#]+\/)([a-z0-9-]+)-episode-\d{1,4}(\/?)(?:[?#]|$)/i.exec(u || '');
  return m && {name: m[2].split('-').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' '), url: m[1] + m[2] + m[3]};
}
/** Someone following a show gets a mode for its newest episode, once. */
function addShowMode() {
  if (db.get('mjShowMode', false) || !knows(3)) return;
  const n = new Map(); for (const r of (S && S.recent) || []) { const s = showOf(r.url); if (s) n.set(s.url, {...s, n: ((n.get(s.url) || {}).n || 0) + 1}); }
  const s = [...n.values()].sort((a, b) => b.n - a.n)[0]; if (!s || s.n < 3) return;
  db.set('mjShowMode', true); if (modes.some(m => m.tv && m.tv.a === 'latest')) return;
  const word = s.name.split(' ').find(w => w.length > 3) || s.name, name = (word + ' Mode').slice(0, 24); if (modes.some(m => m.name.toLowerCase() === name.toLowerCase())) return;
  const at = modes.findIndex(m => m.id === 'movie');
  modes.splice(at < 0 ? modes.length : at + 1, 0, {id: 'show' + Date.now(), name, icon: 'crown', color: '#8a3f78', look: 'movie', tv: {a: 'latest', url: s.url, title: s.name}, scene: 'Movie Lights', lights: 'All room lights off'}); saveModes();
}
/** Whether the TV's app is at least version 1.<n>. */
const knows = n => { const v = String((S && S.v) || '0.0').split('.').map(Number); return v[0] > 1 || (v[0] === 1 && v[1] >= n); };

/* ---------------------------------------------------------------- live link (encrypted before it leaves the phone) */
const enc = new TextEncoder(), dec = new TextDecoder();
const SERVERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
let box = null, room = '', clients = [], pingT = 0, offT = 0, lastT = 0;
const waiting = new Map();
const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function seal(o) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: enc.encode('c')}, box, enc.encode(JSON.stringify(o))));
  const out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return out;
}
async function unseal(b) {
  try { b = new Uint8Array(b); return JSON.parse(dec.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12), additionalData: enc.encode('s')}, box, b.slice(12)))); } catch (e) { return null; }
}
async function connect() {
  room = [...await sha('majlis-room:' + KEY)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
  box = await crypto.subtle.importKey('raw', await sha('majlis-seal:' + KEY), 'AES-GCM', false, ['encrypt', 'decrypt']);
  clients = SERVERS.map(u => {
    const c = mqtt.connect(u, {clientId: 'mj' + [...crypto.getRandomValues(new Uint8Array(9))].map(x => x.toString(16).padStart(2, '0')).join(''), protocolVersion: 4, clean: true, reconnectPeriod: 2500, connectTimeout: 9000, keepalive: 30, queueQoSZero: false, timerVariant: 'native'});
    c.on('connect', () => c.subscribe(`mj/${room}/s`, {qos: 0}, () => ping()));
    c.on('message', async (t, m) => { const o = await unseal(m); if (o) onMsg(o); });
    c.on('error', () => {});
    return c;
  });
  watchdog(9000);
  // look for the TV often until it answers, then only now and then
  let n = 0; setInterval(() => { if (!document.hidden && (conn !== 'live' || ++n % 5 === 0)) ping(); }, 5000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    clients.forEach(c => { if (!c.connected) c.reconnect(); });
    ping();
  });
  addEventListener('online', () => clients.forEach(c => { if (!c.connected) c.reconnect(); }));
  addEventListener('offline', () => setConn('net'));
}
async function put(o) {
  const b = await seal({...o, id: crypto.randomUUID(), t: Date.now()});
  const up = clients.filter(c => c.connected); up.forEach(c => c.publish(`mj/${room}/c`, b, {qos: 0}));
  return up.length;
}
function watchdog(ms) { if (!offT) offT = setTimeout(() => { offT = 0; noAnswer(); }, ms); }
function ping() { watchdog(6000); put({a: 'hello'}); }
function noAnswer() { if (!navigator.onLine) return setConn('net'); if (conn !== 'old') setConn('off'); checkOld(); }
/** Sends a command and says so if the TV doesn't react. */
async function send(o, quiet) {
  if (!KEY || !box) return false;
  const id = o.id || crypto.randomUUID(), b = await seal({...o, id, t: Date.now()});
  const up = clients.filter(c => c.connected);
  if (!up.length) { if (!quiet) toast('No connection yet. Try again in a moment.'); return false; }
  const ok = new Promise(r => waiting.set(id, r)); up.forEach(c => c.publish(`mj/${room}/c`, b, {qos: 0}));
  const t = setTimeout(() => { const f = waiting.get(id); if (f) { waiting.delete(id); f(false); } }, 5000);
  const done = await ok; clearTimeout(t);
  if (!done && !quiet) toast(conn === 'old' ? 'This needs the TV update first.' : "The TV didn't answer. Is it on?");
  return done;
}
/** For things that take the TV a few seconds: waits for how it went and says so. */
const doing = new Map();
async function ask(o, saying) {
  const id = crypto.randomUUID(), end = new Promise(r => { doing.set(id, r); setTimeout(() => r(null), 50000); });
  toast(saying, null, null, 50000);
  if (!await send({...o, id})) { doing.delete(id); return null; }
  const r = await end; doing.delete(id);
  toast(r ? r.text || 'Done.' : 'The TV took too long. Check its screen.'); return r;
}
function onMsg(o) {
  if (o.k === 'done') { const f = doing.get(o.id); if (f) f(o); return; }
  if (o.k === 'app') return onApp(o);
  if (o.k === 'found') return onFound(o);
  if (o.k !== 'state' || (o.t && o.t < lastT)) return;
  lastT = o.t || lastT; S = o; gotAt = Date.now(); db.set('mjLast', {...o, playing: false});
  clearTimeout(offT); offT = 0; setConn('live');
  // the TV names the last command it did; everything sent before that has arrived too
  if (waiting.has(o.ack)) for (const [id, f] of waiting) { waiting.delete(id); f(true); if (id === o.ack) break; }
  if (!apps.length && !askedApps) askApps();
  addShowMode();
  render();
}
function setConn(c) { if (conn !== c) { conn = c; render(); } }
// the TV's first version only speaks through ntfy.sh; find out if that's what is running
let oldChecked = 0;
async function checkOld() {
  if (Date.now() - oldChecked < 60000) return; oldChecked = Date.now();
  try {
    const l = (await (await fetch(`https://ntfy.sh/cbx-${KEY}-st/json?poll=1&since=12h`)).text()).trim().split('\n').filter(Boolean);
    const m = l.length ? JSON.parse(JSON.parse(l.at(-1)).message) : null;
    if (m && !m.v && conn !== 'live') setConn('old');
  } catch (e) {}
}

/* ---------------------------------------------------------------- apps on the TV */
let askedApps = false, inApps = null;
function askApps() { askedApps = true; send({a: 'apps'}, true); }
function onApp(o) {
  if (!inApps || (inApps.set !== o.set && !inApps.again)) inApps = {set: o.set, got: [], again: 0};
  const img = /^[A-Za-z0-9+/=]*$/.test(o.img || '') ? o.img || '' : '';
  if (!inApps.got[o.i]) inApps.got[o.i] = {pkg: String(o.pkg), label: String(o.label), wide: !!o.wide, img};
  apps = inApps.got.filter(Boolean);
  clearTimeout(onApp.t);
  // a message can get lost on the way: ask again for the missing ones, twice at most
  onApp.t = setTimeout(() => {
    if (apps.length < o.of && inApps.again < 2) { inApps.again++; return send({a: 'apps', have: apps.map(a => a.pkg)}, true); }
    inApps = null; if (!db.set('mjApps', apps)) db.set('mjApps', apps.map(a => ({...a, img: ''})));
  }, 2500);
  drawApps();
}

/* ---------------------------------------------------------------- drawing */
function set(el, html) { if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } }
function curPos() { if (!S) return 0; let p = S.pos || 0; if (S.playing && !S.buf && conn === 'live') p += (Date.now() - gotAt) / 1000; return S.dur ? Math.min(p, S.dur) : p; }
const isOn = () => conn === 'live' && S;
const PS = /play\s?station|\bps\s?[345]\b/i;
const inputs = () => (S && S.inputs) || [];
const inName = i => i.dev || i.label || 'HDMI';

function describe(m) {
  const t = m.tv || {};
  const tv = t.a === 'input' ? (t.id0 ? (inName(inputs().find(i => i.id === t.id0) || {}) === 'HDMI' ? 'Switches input' : inName(inputs().find(i => i.id === t.id0))) : t.port ? 'HDMI ' + t.port : 'PlayStation input')
    : t.a === 'resume' ? 'Continues your show' : t.a === 'latest' ? 'Newest episode' : t.a === 'watch' ? (t.go ? 'Plays ' : 'Opens ') + (t.title || 'a show') : t.a === 'off' ? 'Turns the TV off' : t.a === 'open' ? 'Plays ' + (t.title || host(t.url)) : t.a === 'launch' ? 'Opens ' + (t.label || 'an app') : t.a === 'home' ? 'TV home screen'
    : t.action === 'pause' ? 'Pauses the show' : t.action === 'stop' ? 'Stops the show' : '';
  return tv || 'Lights only';
}
function renderRoom() {
  const s = S || {}, live = isOn(), m = lastMode && Date.now() - lastMode.at < 4 * 3600e3 ? modes.find(x => x.id === lastMode.id) : null;
  let look = live && s.active ? (s.playing ? 'movie' : 'paused') : 'idle', head = 'Ready when you are', sub = 'Pick a mode to set up the room.';
  if (conn === 'link') { head = 'Finding your TV'; sub = 'This takes a second.'; }
  else if (conn === 'net') { head = 'No internet'; sub = 'Reconnects by itself.'; }
  else if (conn === 'off') { head = "Can't reach your TV"; sub = 'Turn it on, or check its Wi-Fi.'; }
  else if (conn === 'old') { head = 'Your TV needs an update'; sub = 'Live control starts after it.'; }
  else if (live) {
    if (['finding', 'starting'].includes(s.phase)) { head = tidy(s.page) || 'Getting it ready'; sub = s.msg || 'Starting on the TV'; }
    else if (s.phase === 'error') { head = "That didn't work"; sub = s.msg || ''; }
    else if (s.active) { head = tidy(s.title) || 'Playing'; sub = (s.buf ? 'Loading' : s.playing ? 'Playing now' : 'Paused') + (s.dur ? ` · ${fmt(s.dur - curPos())} left` : ''); }
  }
  if (m && live && !s.playing && s.phase !== 'error' && !['finding', 'starting'].includes(s.phase)) {
    look = m.look === 'movie' && !s.playing ? look : m.look || look;
    if (m.look !== 'movie') { head = m.name; sub = `${describe(m)} · started ${ago(lastMode.at)}`; }
  }
  $('scene').dataset.look = look;
  $('chip').textContent = {live: 'TV is on', link: 'Connecting', net: 'Offline', off: 'Not answering', old: 'Update needed'}[conn];
  $('chip').className = 'chip ' + (conn === 'live' ? 'on' : conn === 'link' ? '' : 'off');
  $('headline').textContent = head; $('subline').textContent = sub;
}
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`; };
function renderModes() {
  set($('modes'), modes.map(m => `<div class="mode" style="--c:${esc(/^#[0-9a-f]{6}$/i.test(m.color) ? m.color : COLORS[0])}" data-id="${esc(m.id)}"><button class="go" data-run="${esc(m.id)}">${ic(m.icon)}<span><b>${esc(m.name)}</b><small>${esc(describe(m))}${m.linked && m.scene ? ' · lights' : ''}</small></span></button><button class="round more" data-more="${esc(m.id)}" aria-label="Options for ${esc(m.name)}">${ic('dots')}</button></div>`).join(''));
  set($('keep'), !standalone && isIOS && !db.get('mjNoInstall2', false) ? `<div class="note"><b>Keep it, so you never scan again</b><p>Tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>. Open Majlis from that icon and it finds your TV by itself. If you have an older CastBox or Majlis icon, delete that one.</p><div class="row"><button class="quiet" data-hide="mjNoInstall2">Done</button></div></div>` : '');
  let b = '';
  if (!modes.some(m => m.linked) && conn !== 'link') b = `<div class="note"><b>Add your lights</b><p>Apple only lets its own Shortcuts app change your Home lights. Set a mode up once, and one tap does the lights and the TV.</p><div class="row"><button class="primary" data-wiz="${esc((modes[0] || {}).id || '')}">Set up ${esc((modes[0] || {name: 'a mode'}).name)}</button></div></div>`;
  set($('banner'), b);
}
function renderRemote() {
  const s = S || {}, live = isOn(), a = live && s.active;
  $('npTitle').textContent = a ? tidy(s.title) || 'Playing' : live && ['finding', 'starting'].includes(s.phase) ? tidy(s.page) || 'Getting it ready' : 'Nothing playing';
  $('npSub').textContent = a ? (s.buf ? 'Loading' : s.playing ? 'Playing on your TV' : 'Paused') : live ? (s.phase === 'error' || s.msg ? s.msg : 'Send something from Watch, or open an app below.') : {link: 'Connecting to your TV', old: 'Your TV needs the update first.', net: 'No internet connection.'}[conn] || "The TV isn't answering.";
  ['seek', 'bBack', 'bFwd'].forEach(k => $(k).disabled = !a); $('seek').disabled = !a || !s.dur;
  $('bPlay').disabled = !live || !(a || (s.last && s.last.url)); set($('bPlay'), ic(a && s.playing ? 'pause' : 'play')); $('bPlay').setAttribute('aria-label', a && s.playing ? 'Pause' : 'Play');
  const fixed = s.vol === undefined || s.vol < 0;
  $('vol').classList.toggle('hidden', fixed); $('volRow').classList.toggle('fixed', fixed);
  ['bMute', 'bVd', 'bVu', 'vol', 'bHome', 'bBk', 'bEars', 'bPic', 'bSnd', 'bOff'].forEach(k => $(k).disabled = !live); $('bStop').disabled = !a; $('bSleep').disabled = !live;
  if (!fixed && !volDrag) { $('vol').value = Math.round(s.vol * 100); fill($('vol')); }
  const left = s.sleep ? Math.ceil((s.sleep - Date.now()) / 60000) : 0;
  set($('bSleep'), ic('timer') + `<span>${left > 0 && live ? left + ' min left' : 'Sleep timer'}</span>`);
  set($('inputs'), inputs().length ? inputs().map(i => `<button data-in="${esc(i.id)}"${live ? '' : ' disabled'}>${ic(PS.test(inName(i)) ? 'pad' : 'hdmi')}<span>${esc(inName(i))}${i.dev && i.dev !== i.label ? `<small>${esc(i.label)}</small>` : ''}</span></button>`).join('') : '<p class="empty">Your HDMI ports show up here once the TV is connected.</p>');
  tick();
}
function drawApps() {
  set($('apps'), apps.length ? apps.map((a, i) => `<button data-app="${i}" class="${a.wide && a.img ? '' : 'sq'}" aria-label="${esc(a.label)}">${a.img ? `<img src="data:image/webp;base64,${a.img}" alt="">` : ''}${a.wide && a.img ? '' : `<span>${esc(a.label)}</span>`}</button>`).join('') : '');
  $('apps').classList.toggle('hidden', !apps.length); $('appsRe').textContent = apps.length ? 'Refresh' : 'Load apps';
}
const recents = () => { const out = [], seen = new Set(); for (const r of [...((S && S.recent) || []), ...db.get('cbxRecent', [])]) if (r && r.url && !seen.has(r.url)) { seen.add(r.url); out.push(r); } return out.slice(0, 15); };
const shows = () => [...new Map(recents().map(r => showOf(r.url)).filter(Boolean).map(s => [s.url, s])).values()];
function renderWatch() {
  const l = S && S.last, on = S && S.active && conn === 'live';
  const pct = l && l.dur ? Math.min(100, l.pos / l.dur * 100) : 0;
  set($('cont'), l && l.url && !on ? `<button class="cont" id="contB"><span>Continue watching</span><b>${esc(tidy(l.title) || host(l.url))}</b>${l.dur ? `<span>${fmt(l.dur - l.pos)} left</span><i style="--p:${pct}%;grid-column:1/3"></i>` : `<span>${esc(host(l.url))}</span>`}<span class="play">${ic('play')}</span></button>` : '');
  const r = recents();
  set($('recent'), r.length ? r.map(x => `<button class="r" data-u="${esc(x.url)}">${ic('tv')}<span><b>${esc(tidy(x.title) || host(x.url))}</b><small>${esc(host(x.url))}</small></span>${ic('play')}</button>`).join('') : '<p class="empty">Videos you play on the TV show up here.</p>');
}
function renderMini() {
  const a = isOn() && S.active; $('mini').classList.toggle('hidden', !a || tab !== 'watch');
  $('roomPlay').classList.toggle('hidden', !a); if (a) { set($('roomPlay'), ic(S.playing ? 'pause' : 'play')); $('roomPlay').setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
  if (a) { $('miniT').textContent = tidy(S.title) || 'Playing'; $('miniS').textContent = S.playing ? 'Playing on your TV' : 'Paused'; set($('miniPlay'), ic(S.playing ? 'pause' : 'play')); $('miniPlay').setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }
}
function fill(r) { r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min || 1) * 100 + '%'); }
function tick() {
  const a = isOn() && S.active, d = a ? S.dur || 0 : 0, p = drag !== null ? drag : a ? curPos() : 0;
  $('seek').max = Math.max(1, Math.floor(d)); if (drag === null) $('seek').value = Math.floor(p); fill($('seek'));
  $('tc').textContent = fmt(p); $('td').textContent = a && !d ? 'Live' : fmt(d);
  if (a && d) $('mini').style.setProperty('--p', p / d * 100 + '%');
}
function render() { if (!KEY) return; renderRoom(); renderModes(); renderRemote(); renderWatch(); renderMini(); }

/* ---------------------------------------------------------------- running things */
function toast(msg, label, fn, ms) {
  const t = $('toast'); t.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`; t.classList.add('show');
  if (label) t.querySelector('button').onclick = () => { t.classList.remove('show'); fn(); };
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms || (label ? 6000 : 3500));
}
const go = u => { const a = document.createElement('a'); a.href = u; a.click(); };
const needsInput = m => m.tv && m.tv.a === 'input' && !m.tv.id0 && !m.tv.port && inputs().length > 0 && !inputs().some(i => PS.test(inName(i)));
const cmd = tv => { const {title, label, ...c} = tv; return c; };
async function runMode(m) {
  if (needsInput(m)) return pickInput(m, () => runMode(m));
  if (m.tv && isOn() && ((m.tv.a === 'latest' && !knows(3)) || (['watch', 'off'].includes(m.tv.a) && !knows(4)))) return toast('This needs the TV update first.');
  if (m.linked) { mark(m); return go(`shortcuts://run-shortcut?name=${encodeURIComponent(m.name)}`); }
  if (!m.tv) return wizard(m);
  const el = [...document.querySelectorAll('.mode')].find(x => x.dataset.id === m.id); if (el) el.classList.add('busy');
  if (['watch', 'off'].includes(m.tv.a)) { const r = await ask(cmd(m.tv), m.tv.a === 'off' ? 'Turning the TV off.' : `Opening ${m.tv.title || m.name}.`); if (el) el.classList.remove('busy'); if (r && r.ok) mark(m); return; }
  const ok = await send(cmd(m.tv)); if (el) el.classList.remove('busy');
  if (ok) { mark(m); if (S.phase === 'error') toast(S.msg || "That didn't work"); else { const n = db.get('mjTips', 0), tip = m.scene && n < 3; if (tip) db.set('mjTips', n + 1); toast(`${m.name} is on.`, tip ? 'Add lights' : null, () => wizard(m)); } }
}
function mark(m) { lastMode = {id: m.id, at: Date.now()}; db.set('mjMode', lastMode); renderRoom(); }
const isLink = t => !/\s/.test(t) && (/^https?:\/\//i.test(t) || /^www\./i.test(t) || /^[\w-]+(\.[\w-]+)+\//.test(t));
const sendLabel = () => { $('sendB').textContent = isLink($('url').value.trim()) ? 'Play on TV' : 'Find it'; };
/** One field for both: a link plays, anything else is looked up in the TV's apps. */
function submit(t) { t = t.trim(); if (!t) return $('url').focus(); isLink(t) ? play(t) : find(t); }

let found = null, foundT = 0;
async function find(q) {
  q = q.replace(/\s+/g, ' ').slice(0, 80).trim(); if (!q) return;
  if (isOn() && !knows(3)) return toast('This needs the TV update first.');
  $('url').blur(); found = {q, busy: true}; drawFound();
  clearTimeout(foundT); foundT = setTimeout(() => { if (found && found.busy && found.q === q) { found = {q, err: 'The search took too long. Try again.'}; drawFound(); } }, 20000);
  if (!await send({a: 'find', q}) && found && found.busy && found.q === q) { found = null; drawFound(); }
}
function onFound(o) { if (!found || !found.busy || o.q !== found.q) return; clearTimeout(foundT); found = {q: o.q, err: o.err, loose: o.loose, items: Array.isArray(o.items) ? o.items : []}; drawFound(); }
const poster = u => /^https:\/\/images\.justwatch\.com\/[\w./-]+$/.test(u || '') ? u : '';
function drawFound() {
  const f = found; if (!f) return set($('found'), '');
  const yt = `<button class="quiet" data-yt>Search YouTube for "${esc(f.q)}"</button>`;
  set($('found'), `<div class="hd"><h3>${f.busy ? 'Looking' : f.err ? "That didn't work" : f.items.length ? f.loose ? 'Closest matches' : 'Found' : 'Nothing found'}</h3>${f.busy ? '' : '<button class="text" data-clear>Clear</button>'}</div>` + (f.busy ? `<p class="empty">Checking your TV's apps for "${esc(f.q)}".</p>`
    : f.err ? `<p class="empty">${esc(f.err)}</p>` : (f.items.length ? '' : '<p class="empty">Check the spelling, or try YouTube.</p>') + f.items.map((x, i) => `<div class="film">${poster(x.img) ? `<img src="${esc(poster(x.img))}" alt="" loading="lazy">` : `<span class="noimg">${ic('tv')}</span>`}<div><b>${esc(x.t)}</b><small>${[esc(x.y || ''), x.show ? 'Show' : 'Movie'].filter(Boolean).join(' · ')}</small>${(x.apps || []).length ? `<div class="on">${x.apps.map((a, n) => `<button data-f="${i}" data-n="${n}" aria-label="${esc(a.link ? 'Watch ' + x.t + ' on ' + a.label : 'Open ' + a.label)}">${esc(a.link ? a.label : 'Open ' + a.label)}</button>`).join('')}</div>` : `<small>${(x.other || []).length ? 'Not in your TV apps. It is on ' + esc(x.other.join(', ')) + '.' : 'Not in your TV apps right now.'}</small>`}</div></div>`).join('') + yt + (f.items.length ? '<p class="credit">Where to watch comes from JustWatch, for Canada.</p>' : '')));
}
async function watchIn(x, a) {
  const say = a.link ? `Opening ${x.t} in ${a.label}.` : `Opening ${a.label}. Search for ${x.t} there.`, c = {a: 'watch', pkg: a.pkg, link: a.link};
  // the TV can press Play itself in Crave; the other apps start or show the title on their own
  if (knows(4) && a.link && a.label === 'Crave') { const r = await ask({...c, go: true}, say); if (!r) return; if (!r.text) toast(say); }
  else { if (!await send(c)) return; toast(S.phase === 'error' ? S.msg : say); }
  lastMode = null; db.set('mjMode', null);
}
/** Safari can listen itself; an app on the Home Screen can't, so there the keyboard's microphone does it. */
let ear = null;
function listen() {
  if (ear) return ear.stop();
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R || (isIOS && standalone)) { $('url').focus(); return toast('Tap the microphone on your keyboard and say the name.'); }
  const r = new R(); let said = '', bad = false; r.lang = navigator.language || 'en-CA'; r.interimResults = true;
  r.onresult = e => { said = [...e.results].map(x => x[0].transcript).join('').trim(); $('url').value = said; sendLabel(); };
  r.onerror = e => { bad = true; if (e.error !== 'aborted') toast(/not-allowed|service/.test(e.error) ? "The microphone isn't allowed here. Use the one on your keyboard." : "Didn't catch that. Try again."); };
  r.onend = () => { ear = null; $('mic').classList.remove('on'); $('mic').setAttribute('aria-label', 'Say the name'); if (said && !bad) submit(said); };
  try { r.start(); ear = r; $('mic').classList.add('on'); $('mic').setAttribute('aria-label', 'Stop listening'); } catch (e) { toast('Use the microphone on your keyboard.'); }
}
function play(u) {
  u = u.trim(); if (!u) return $('url').focus();
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { if (!new URL(u).hostname.includes('.')) throw 0; } catch (e) { return toast("That doesn't look like a link."); }
  $('sendB').disabled = true; $('sendB').textContent = 'Sending';
  send({a: 'open', url: u}).then(ok => { $('sendB').disabled = false; if (ok) $('url').value = ''; sendLabel(); if (ok) { $('url').blur(); lastMode = null; db.set('mjMode', null); show('remote'); } });
}

/* ---------------------------------------------------------------- sheets */
const sheet = $('sheet');
function open(html) { $('shBody').onclick = null; $('shBody').innerHTML = `<button class="round shx" data-close aria-label="Close">${ic('x')}</button>` + html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
const shut = () => sheet.open && sheet.close();
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) shut(); });
const on = (id, fn) => { const e = $(id); if (e) e.onclick = fn; };
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; btn.dataset.ok = 1; return true; }
  catch (e) { btn.insertAdjacentHTML('afterend', `<code class="linkbox">${esc(text)}</code>`); btn.textContent = 'Hold the link below to copy'; btn.disabled = true; return false; }
}
const topic = () => `https://ntfy.sh/cbx-${KEY}-cmd`;
const tapUrl = o => `${topic()}/publish?message=${encodeURIComponent(JSON.stringify(o))}`;

function pickInput(m, then) {
  open(`<h2 id="shT">Which one is the PlayStation?</h2><p>Your TV doesn't label it. Pick once and ${esc(m.name)} remembers.</p><div class="stack inputs">${inputs().map((i, n) => `<button data-n="${n}">${ic('hdmi')}<span>${esc(inName(i))}</span></button>`).join('')}</div>`);
  $('shBody').querySelector('.inputs').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; m.tv = {a: 'input', id0: inputs()[+b.dataset.n].id}; saveModes(); renderModes(); shut(); then(); };
}
function options(m) {
  open(`<h2 id="shT">${esc(m.name)}</h2><p>${esc(describe(m))}. ${m.linked ? 'Lights and Control Center are set up.' : 'Lights are not set up yet.'}</p>
    <div class="stack">${m.tv ? '<button class="quiet" id="oTry">Try just the TV part</button>' : ''}<button class="${m.linked ? 'quiet' : 'primary'}" id="oWiz">${m.linked ? 'Show the setup again' : 'Add lights and a Control Center button'}</button><button class="quiet" id="oEd">Edit</button></div>`);
  on('oTry', async () => { shut(); if (needsInput(m)) return pickInput(m, () => send(cmd(m.tv))); if (await send(cmd(m.tv))) { mark(m); toast(S.phase === 'error' ? S.msg : 'Done.'); } });
  on('oWiz', () => wizard(m)); on('oEd', () => editor(m));
}
const same = (a, b) => JSON.stringify(cmd(a || {})) === JSON.stringify(cmd(b || {}));
function editor(m) {
  const isNew = !m; m = m ? structuredClone(m) : {id: 'm' + Date.now(), name: '', icon: 'sun', color: COLORS[5], look: 'prayer', tv: null, scene: '', lights: ''};
  const groups = [['Show', [['Continue my last show', {a: 'resume'}], ['Pause', {a: 'control', action: 'pause'}], ['Stop', {a: 'control', action: 'stop'}], ['Go to the TV home screen', {a: 'home'}], ['Turn the TV off', {a: 'off'}]]],
    ['Input', [['PlayStation', {a: 'input', name: 'playstation'}], ...(inputs().length ? inputs().map(i => [inName(i), {a: 'input', id0: i.id}]) : [1, 2, 3, 4].map(n => ['HDMI ' + n, {a: 'input', port: n}]))]],
    ['Newest episode', shows().map(s => [s.name, {a: 'latest', url: s.url, title: s.name}])], ['Open an app', apps.map(a => [a.label, {a: 'launch', pkg: a.pkg, label: a.label}])], ['Play a video', recents().map(r => [tidy(r.title) || host(r.url), {a: 'open', url: r.url, title: tidy(r.title) || host(r.url)}])]];
  const flat = [null, ...groups.flatMap(g => g[1].map(o => o[1]))]; let idx = m.tv ? flat.findIndex(x => x && same(x, m.tv)) : 0;
  if (idx < 0) { flat.push(m.tv); idx = flat.length - 1; groups.push(['Current', [[describe(m), m.tv]]]); }
  let n = 0; const before = JSON.stringify([m.name, cmd(m.tv || {})]);
  open(`<h2 id="shT">${isNew ? 'New mode' : 'Edit mode'}</h2>
    <label class="fld">Name<input id="eN" maxlength="24" value="${esc(m.name)}" placeholder="Study Mode"></label>
    <label class="fld">What the TV does<select id="eT"><option value="0">Nothing, lights only</option>${groups.filter(g => g[1].length).map(g => `<optgroup label="${g[0]}">${g[1].map(o => { const v = ++n; return `<option value="${v}"${v === idx ? ' selected' : ''}>${esc(o[0])}</option>`; }).join('')}</optgroup>`).join('')}</select></label>
    <label class="fld">What the lights do<input id="eL" maxlength="80" value="${esc(m.lights || '')}" placeholder="One light on, the rest off"></label>
    <div class="fld">Icon<div class="pick" id="eI">${MODE_ICONS.map(i => `<button data-v="${i}" aria-label="${i}" aria-pressed="${i === m.icon}">${ic(i)}</button>`).join('')}</div></div>
    <div class="fld">Color<div class="pick" id="eC">${COLORS.map((c, i) => `<button data-v="${c}" style="background:${c}" aria-label="Color ${i + 1}" aria-pressed="${c === m.color}"></button>`).join('')}</div></div>
    <div class="stack"><button class="primary" id="eS">Save</button>${isNew ? '' : '<button class="text danger" id="eD">Delete this mode</button>'}</div>`);
  const pick = (id, k) => $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; m[k] = b.dataset.v; for (const x of $(id).children) x.setAttribute('aria-pressed', x === b); };
  pick('eI', 'icon'); pick('eC', 'color');
  on('eS', () => {
    const name = $('eN').value.trim(); if (!name) { $('eN').focus(); return toast('Give it a name first.'); }
    if (modes.some(x => x.id !== m.id && x.name.toLowerCase() === name.toLowerCase())) return toast('Another mode has that name.');
    m.name = name; m.lights = $('eL').value.trim(); m.tv = structuredClone(flat[+$('eT').value] || null);
    m.scene = m.lights ? m.scene || name.replace(/\s*mode$/i, '') + ' Lights' : '';
    if (!m.tv && !m.scene) return toast('Pick something for the TV or the lights to do.');
    // the shortcut on the iPhone holds the old name and link, so it has to be made again
    const changed = m.linked && before !== JSON.stringify([m.name, cmd(m.tv || {})]); if (changed) m.linked = false;
    const at = modes.findIndex(x => x.id === m.id); if (at < 0) modes.push(m); else modes[at] = m;
    saveModes(); render(); shut();
    toast(changed ? 'Saved. Its shortcut needs the new link.' : 'Saved.', changed || isNew ? 'Set up' : null, () => wizard(m));
  });
  on('eD', () => { const at = modes.findIndex(x => x.id === m.id), old = modes[at]; modes.splice(at, 1); saveModes(); render(); shut(); toast(`${old.name} deleted.`, 'Undo', () => { modes.splice(at, 0, old); saveModes(); render(); }); });
}

/** One small step per screen: scene, link, shortcut, Control Center. */
function steps(list, at = 0) {
  const s = list[at], last = at === list.length - 1;
  open(`<div class="prog">${list.map((x, i) => `<i class="${i <= at ? 'd' : ''}"></i>`).join('')}</div><div class="step"><h2 id="shT">${s.t}</h2>${s.h}</div><div class="stack" id="stB">${s.b ? `<button class="primary" id="stA">${s.b}</button>` : ''}<div class="sw">${at ? '<button class="quiet" id="stP">Back</button>' : ''}<button class="${s.b ? 'quiet' : 'primary'}" id="stN">${last ? 'Finish' : 'Next'}</button></div></div>`);
  on('stA', e => s.f(e.currentTarget)); on('stP', () => steps(list, at - 1)); on('stN', () => { if (s.done) s.done(); last ? shut() : steps(list, at + 1); });
}
const CONTROL = n => ({t: 'Put it in Control Center', h: `<ol><li><span>Swipe down from the top right corner.</span></li><li><span>Hold an empty spot, then tap <b>Add a Control</b>.</span></li><li><span>Search for <b>Shortcut</b>, tap it, and choose <b>${esc(n)}</b>.</span></li></ol><p>It now sits next to your Home lights. You can also say "Hey Siri, ${esc(n)}".</p>`});
function wizard(m) {
  if (needsInput(m)) return pickInput(m, () => wizard(m));
  const n = esc(m.name), sc = esc(m.scene), again = modes.some(x => x.linked && x.id !== m.id), list = [];
  if (m.scene) list.push({t: 'Save the lights as a scene', h: `<p>${esc(m.lights)}.</p><ol><li><span>Open Apple's <b>Home</b> app.</span></li><li><span>Tap <b>+</b>, then <b>Add Scene</b>, then <b>Custom</b>.</span></li><li><span>Name it <b>${sc}</b>, add your room's lights and set each one.</span></li></ol>`});
  if (m.tv) list.push({t: "Copy this mode's TV link", h: '<p>The shortcut uses it to tell your TV what to do. Keep it private: anyone with it can control your TV.</p>', b: 'Copy link', f: b => copy(tapUrl(cmd(m.tv)), b)});
  list.push({t: 'Make the shortcut', h: `<ol><li><span>Tap the name at the top and rename it <b>${n}</b>. The name has to match.</span></li>${m.scene ? `<li><span>Search for <b>Control Home</b>, add it, and pick <b>${sc}</b>.</span></li>` : ''}${m.tv ? '<li><span>Search for <b>Get Contents of URL</b> and add it. Tap the faded <b>URL</b> and paste.</span></li>' : ''}<li><span>Tap <b>Done</b>.</span></li></ol>${again ? '<p>Faster: hold a mode shortcut you already made, tap <b>Duplicate</b>, then change its name, scene and link.</p>' : ''}`, b: 'Open Shortcuts', f: () => go('shortcuts://create-shortcut')});
  list.push(CONTROL(m.name));
  list.push({t: 'Try it', h: `<p>The first time, your iPhone asks for permission. Choose <b>Always Allow</b>.</p><p>From now on, tapping ${n} in this app runs the shortcut too, so the lights and the TV change together.</p>`, b: `Run ${n}`, f: () => { mark(m); go(`shortcuts://run-shortcut?name=${encodeURIComponent(m.name)}`); }, done: () => { const x = modes.find(y => y.id === m.id); if (x) { x.linked = true; saveModes(); render(); } }});
  steps(list);
}
const EXTRA = [['TV Pause', 'Play or pause', {a: 'control', action: 'toggle'}, 'pause'], ['TV Back', 'Back 10 seconds', {a: 'control', action: 'skip', value: -10}, 'back'], ['TV Skip', 'Forward 30 seconds', {a: 'control', action: 'skip', value: 30}, 'fwd'], ['TV Louder', 'Volume up', {a: 'control', action: 'volup'}, 'vu'], ['TV Quieter', 'Volume down', {a: 'control', action: 'voldown'}, 'vd'], ['TV Mute', 'Mute', {a: 'control', action: 'mute'}, 'mute'], ['TV Off', 'Turn the TV off', {a: 'off'}, 'power']];
function extra(i) {
  const [n, , c] = EXTRA[i];
  steps([{t: 'Copy the link', h: `<p>This becomes the <b>${n}</b> button.</p>`, b: 'Copy link', f: b => copy(tapUrl(c), b)},
    {t: 'Make the shortcut', h: `<ol><li><span>Rename it <b>${n}</b> at the top.</span></li><li><span>Search for <b>Get Contents of URL</b> and add it. Tap the faded <b>URL</b> and paste.</span></li><li><span>Tap <b>Done</b>.</span></li></ol>`, b: 'Open Shortcuts', f: () => go('shortcuts://create-shortcut')}, CONTROL(n)]);
}
function shareSetup() {
  steps([{t: 'Send from any app', h: '<p>After this, tap <b>Share</b> on a website or video and pick <b>Send to TV</b>.</p>', b: 'Copy address', f: b => copy(topic() + '/publish?message=', b)},
    {t: 'Make the shortcut', h: '<ol><li><span>Rename it <b>Send to TV</b> at the top.</span></li><li><span>Tap <b>ⓘ</b> and turn on <b>Show in Share Sheet</b>.</span></li><li><span>Search for <b>URL Encode</b> and add it. It should say <b>Encode Shortcut Input</b>.</span></li><li><span>Add <b>Get Contents of URL</b> and paste the address into its URL box.</span></li><li><span>With the cursor right after the last <b>=</b>, choose <b>URL Encoded Text</b> above the keyboard.</span></li><li><span>Tap <b>Done</b>.</span></li></ol>', b: 'Open Shortcuts', f: () => go('shortcuts://create-shortcut')}]);
}
function settings() {
  open(`<h2 id="shT">Settings</h2>
    <div class="hd"><h3>Your TV</h3></div><div class="list"><div class="r">${ic('tv')}<span><b>${conn === 'live' ? 'Connected' : conn === 'old' ? 'Needs the update' : 'Not answering'}</b><small>${S && S.v ? 'Majlis for TV ' + esc(S.v) : 'Majlis for TV'}</small></span>${conn === 'live' ? `<span class="ok" style="flex:none">${ic('check')}</span>` : ''}</div></div>
    <div class="hd"><h3>On your iPhone</h3></div><div class="list"><button class="r" id="sShare">${ic('share')}<span><b>Send from the Share button</b><small>Play a page from Safari or any app</small></span>${ic('next')}</button>${modes.map((m, i) => `<button class="r" data-m="${i}">${ic(m.icon)}<span><b>${esc(m.name)}</b><small>${m.linked ? 'In Shortcuts' : 'Not set up yet'}</small></span>${m.linked ? `<span class="ok" style="flex:none">${ic('check')}</span>` : ic('next')}</button>`).join('')}</div>
    <div class="hd"><h3>More Control Center buttons</h3></div><div class="list">${EXTRA.map((x, i) => `<button class="r" data-x="${i}">${ic(x[3])}<span><b>${x[1]}</b><small>${x[0]}</small></span>${ic('next')}</button>`).join('')}</div>
    <div class="hd"><h3>Privacy</h3></div><p style="color:var(--dim)">What this app sends is locked with your TV's own key before it leaves the phone. Control Center shortcuts use ntfy.sh, which can read those commands. When you look up a show, your TV asks JustWatch and this phone loads the posters from it. Videos stream straight to the TV.</p>
    <div class="stack"><button class="quiet" id="sKey">Copy my pairing link</button><button class="text danger" id="sOut">Unlink this phone</button></div>`);
  on('sShare', shareSetup); on('sKey', e => copy(location.origin + location.pathname + '#k=' + KEY, e.currentTarget));
  on('sOut', () => { open(`<h2 id="shT">Unlink this phone?</h2><p>To use it again, scan the code on the TV. Your modes stay saved.</p><div class="stack"><button class="primary" id="uY">Unlink</button><button class="quiet" data-close>Keep it</button></div>`); on('uY', async () => { ['cbxKey', 'mjLast', 'mjApps', 'mjMode'].forEach(k => db.raw(k, null)); await keep.drop(); location.replace(location.pathname); }); });
  $('shBody').querySelectorAll('[data-m]').forEach(b => b.onclick = () => wizard(modes[+b.dataset.m])); $('shBody').querySelectorAll('[data-x]').forEach(b => b.onclick = () => extra(+b.dataset.x));
}
/** The TV's helper presses buttons there. Without it these can't work, so say how to turn it on. */
function helped() {
  if (!isOn()) { toast("The TV isn't answering. Is it on?"); return false; }
  if (!knows(4)) { toast('This needs the TV update first.'); return false; }
  if (S.helper) return true;
  open('<h2 id="shT">One switch on the TV</h2><p>Android asks you to allow this once.</p><div class="step"><ol><li><span>On the TV, open <b>Settings</b>.</span></li><li><span>Open <b>Accessibility</b>, then <b>Majlis</b>.</span></li><li><span>Turn it <b>on</b>.</span></li></ol></div><div class="stack"><button class="primary" data-close>Got it</button></div>'); return false;
}
function earsSheet() {
  if (!helped()) return; const l = S.bt || [];
  open(`<h2 id="shT">Headphones</h2><p>${l.length ? 'Take them out of the case, then tap their name.' : 'Majlis reads the headphones paired with your TV.'}</p><div class="stack">${l.map((n, i) => `<button class="primary" data-ear="${i}">Connect ${esc(n)}</button>`).join('')}<button class="${l.length ? 'quiet' : 'primary'}" id="eFind">${l.length ? 'Look again' : 'Find my headphones'}</button></div>`);
  $('shBody').querySelectorAll('[data-ear]').forEach(b => b.onclick = () => { shut(); const n = l[+b.dataset.ear]; ask({a: 'bt', name: n}, `Connecting ${n}.`); });
  on('eFind', async () => { shut(); const r = await ask({a: 'bt'}, 'Looking on the TV.'); if (r && r.ok) setTimeout(earsSheet, 400); });
}
/** Opens the TV's own menu; the arrows on this screen work it. */
async function tvMenu(k) {
  if (!helped() || !await send({a: 'menu', k})) return;
  toast(S.phase === 'error' ? S.msg : `The ${k} menu is on your TV. Use the arrows here, then Back.`, null, null, 5000); $('dpad').scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
}
function offSheet() {
  if (!helped()) return;
  open('<h2 id="shT">Turn the TV off?</h2><p>Your spot in the show is saved. To turn it back on, use the TV\'s own remote.</p><div class="stack"><button class="primary" id="oY">Turn it off</button><button class="quiet" data-close>Keep it on</button></div>');
  on('oY', () => { shut(); ask({a: 'off'}, 'Turning the TV off.'); });
}
/** One press per tap; holding an arrow repeats it. */
let held = 0, repeated = false;
function key(k) { if (helped()) put({a: 'key', k}); }
function wireKeys(el) {
  const at = e => { const b = e.target.closest('[data-k]'); return b && b.dataset.k; }, stop = () => { clearInterval(held); held = 0; };
  el.addEventListener('pointerdown', e => { const k = at(e); repeated = false; stop(); if (!k || ['ok', 'back'].includes(k) || !(S && S.helper)) return; let n = 0; held = setInterval(() => { if (++n > 2) { repeated = true; key(k); } }, 200); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, stop);
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', e => { const k = at(e); if (k && !repeated) key(k); repeated = false; });
}
function sleepSheet() {
  const onNow = S && S.sleep > Date.now();
  open(`<h2 id="shT">Sleep timer</h2><p>Stops the show and remembers your spot.</p><div class="stack">${[15, 30, 45, 60, 90].map(m => `<button class="quiet" data-min="${m}">${m} minutes</button>`).join('')}${onNow ? '<button class="text danger" data-min="0">Turn off the timer</button>' : ''}</div>`);
  $('shBody').querySelectorAll('[data-min]').forEach(b => b.onclick = async () => { const m = +b.dataset.min; shut(); if (await send({a: 'sleep', min: m})) toast(m ? `The show stops in ${m} minutes.` : 'Sleep timer is off.'); });
}

/* ---------------------------------------------------------------- wiring */
function show(t) {
  tab = t; for (const b of $('nav').children) { b.setAttribute('aria-selected', b.dataset.tab === t); $('tab-' + b.dataset.tab).classList.toggle('hidden', b.dataset.tab !== t); }
  scrollTo(0, 0); renderMini(); if (t === 'remote' && isOn() && !apps.length) askApps();
}
const NAV = {room: ['sofa', 'Room'], remote: ['remote', 'Remote'], watch: ['tv', 'Watch']};
for (const b of $('nav').children) { b.innerHTML = ic(NAV[b.dataset.tab][0]) + NAV[b.dataset.tab][1]; b.setAttribute('aria-controls', 'tab-' + b.dataset.tab); b.onclick = () => show(b.dataset.tab); }
$('nav').onkeydown = e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return; const l = [...$('nav').children], n = l[(l.findIndex(x => x.dataset.tab === tab) + d + l.length) % l.length]; n.focus(); show(n.dataset.tab); };
for (const [id, i] of [['gear', 'gear'], ['bBack', 'back'], ['bFwd', 'fwd'], ['bMute', 'mute'], ['bVd', 'vd'], ['bVu', 'vu']]) $(id).innerHTML = ic(i);
$('bHome').innerHTML = ic('home') + '<span>Home</span>'; $('bBk').innerHTML = ic('undo') + '<span>Back</span>'; $('bEars').innerHTML = ic('ears') + '<span>Headphones</span>'; $('bPic').innerHTML = ic('look') + '<span>Picture menu</span>'; $('bSnd').innerHTML = ic('vu') + '<span>Sound menu</span>'; $('bOff').innerHTML = ic('power') + '<span>Turn off</span>';
for (const b of $('dpad').children) if (!b.textContent) b.innerHTML = ic('next');
wireKeys($('dpad')); $('bBk').onclick = () => key('back'); $('bEars').onclick = earsSheet; $('bPic').onclick = () => tvMenu('picture'); $('bSnd').onclick = () => tvMenu('sound'); $('bOff').onclick = offSheet; $('bStop').innerHTML = ic('stop') + '<span>Stop</span>';
const ctl = (action, value) => send({a: 'control', action, ...(value === undefined ? {} : {value})});
function toggle() { if (S && S.active) { S.pos = curPos(); gotAt = Date.now(); S.playing = !S.playing; render(); ctl(S.playing ? 'play' : 'pause'); } else send({a: 'resume'}); }
$('bPlay').onclick = $('miniPlay').onclick = $('roomPlay').onclick = toggle; $('miniOpen').onclick = () => show('remote');
const skip = n => { S.pos = Math.max(0, curPos() + n); gotAt = Date.now(); tick(); ctl('skip', n); };
$('bBack').onclick = () => skip(-10); $('bFwd').onclick = () => skip(30);
$('bStop').onclick = () => ctl('stop'); $('bHome').onclick = () => send({a: 'home'}); $('bSleep').onclick = sleepSheet;
$('bMute').onclick = () => ctl('mute'); $('bVd').onclick = () => ctl('voldown'); $('bVu').onclick = () => ctl('volup');
$('seek').oninput = e => { drag = +e.target.value; tick(); }; $('seek').onchange = e => { const v = +e.target.value; drag = null; if (S) { S.pos = v; gotAt = Date.now(); } tick(); ctl('seek', v); };
let volT = 0; const sendVol = () => { volT = 0; send({a: 'vol', value: $('vol').value / 100}, true); };
$('vol').oninput = e => { volDrag = true; fill(e.target); if (!volT) volT = setTimeout(sendVol, 180); };
$('vol').onchange = async () => { clearTimeout(volT); volT = 0; await send({a: 'vol', value: $('vol').value / 100}); volDrag = false; };
$('inputs').onclick = e => { const b = e.target.closest('[data-in]'); if (b) send({a: 'input', id0: b.dataset.in}).then(ok => ok && toast(S.phase === 'error' ? S.msg : 'Switched.')); };
$('apps').onclick = e => { const b = e.target.closest('[data-app]'); if (b) { const a = apps[+b.dataset.app]; send({a: 'launch', pkg: a.pkg}).then(ok => ok && toast(S.phase === 'error' ? S.msg : `Opening ${a.label}.`)); } };
$('appsRe').onclick = () => send({a: 'apps'}).then(ok => ok && toast('Getting your apps.'));
$('modes').onclick = e => { const r = e.target.closest('[data-run]'), o = e.target.closest('[data-more]'), m = modes.find(x => x.id === (r ? r.dataset.run : o && o.dataset.more)); if (m) r ? runMode(m) : options(m); };
$('keep').onclick = $('banner').onclick = e => { const h = e.target.closest('[data-hide]'), w = e.target.closest('[data-wiz]'); if (h) { db.set(h.dataset.hide, true); renderModes(); } else if (w) { const m = modes.find(x => x.id === w.dataset.wiz); m ? wizard(m) : editor(); } };
$('newMode').onclick = () => editor(); $('gear').onclick = settings;
$('sendForm').onsubmit = e => { e.preventDefault(); submit($('url').value); };
$('url').oninput = sendLabel; $('mic').innerHTML = ic('mic'); $('mic').onclick = listen;
$('found').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { const x = found.items[+b.dataset.f]; watchIn(x, x.apps[+b.dataset.n]); } else if (e.target.closest('[data-clear]')) { found = null; drawFound(); $('url').value = ''; sendLabel(); } else if (e.target.closest('[data-yt]')) send({a: 'yt', q: found.q}).then(ok => ok && toast(S.phase === 'error' ? S.msg : 'Opening YouTube.')); };
$('cont').onclick = e => { if (e.target.closest('#contB')) send({a: 'resume'}).then(ok => ok && show('remote')); };
$('recent').onclick = e => { const b = e.target.closest('[data-u]'); if (b) play(b.dataset.u); };

if (!KEY || !window.crypto || !crypto.subtle || !window.mqtt) {
  ['tab-room', 'nav'].forEach(i => $(i).classList.add('hidden')); $('pair').classList.remove('hidden');
  $('pair').innerHTML = KEY ? '<img src="icon.png?v=2" alt=""><h1>Majlis couldn\'t start</h1><p>Check your connection and open it again.</p>' : `<img src="icon.png?v=2" alt=""><h1>Link your TV once</h1><p>Open <b>Majlis</b> on the TV and point your iPhone camera at the code. After that this phone stays linked.</p>
    <form id="pf"><input type="text" id="pk" class="linkbox" style="font-size:16px;width:100%;border:1.500px solid var(--line);min-height:52px;color:inherit" placeholder="Or paste your pairing link" autocapitalize="off" autocorrect="off" aria-label="Pairing link"><button class="primary">Link</button></form>`;
  if (!KEY) keep.get().then(k => { if (k) { db.raw('cbxKey', k); location.hash = 'k=' + k; location.reload(); } });
  if ($('pf')) $('pf').onsubmit = e => { e.preventDefault(); const k = readKey($('pk').value.trim()); if (!k) return toast("That isn't a pairing link."); db.raw('cbxKey', k); location.hash = 'k=' + k; location.reload(); };
} else {
  keep.set(KEY); show('room'); drawApps(); render(); connect();
  setInterval(() => { if (!document.hidden) { tick(); renderRoom(); } }, 1000);
  if (incoming) { show('watch'); $('url').value = incoming; sendLabel(); }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
