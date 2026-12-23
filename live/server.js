'use strict';
// Runs the class game on this computer. Students join over the same Wi-Fi with a code, and need no account.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const { Room, Oops, clean } = require('./room');
const { qr } = require('./qr');
const History = require('./history');
const Classes = require('./classes');
const { openTunnel } = require('./tunnel');

let PORT = Number(process.env.PORT) || 3100;
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data'), PUB = path.join(__dirname, 'public');
fs.mkdirSync(DATA, { recursive: true });
const history = new History(DATA), classes = new Classes(DATA);
const rooms = new Map(), streams = new Map(); // code -> room, token -> open stream

// The teacher window only works on the computer that runs the game.
function isLocal(req) {
  if (req.remote) return false;
  const name = (req.headers.host || '').replace(/:\d+$/, '');
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) && ['localhost', '127.0.0.1', '[::1]'].includes(name);
}
function teacher(req, b) {
  if (!isLocal(req)) throw new Oops('Open the teacher window on the computer running the game.', 403);
  const r = rooms.get(String(b.pin));
  if (!r || r.host !== b.token) throw new Oops('That class is no longer open.', 404);
  return r;
}
const tries = new Map(); setInterval(() => tries.clear(), 60e3).unref();
function room(req, pin) {
  const r = rooms.get(String(pin ?? '').replace(/\D/g, ''));
  if (r) return r;
  const who = req.remote ? 'link' : req.socket.remoteAddress, n = (tries.get(who) || 0) + 1; tries.set(who, n);
  if (n > (req.remote ? 120 : 40)) throw new Oops('Too many tries. Wait a minute and try again.', 429);
  throw new Oops('No class has that code. Check the big screen.', 404);
}

/* ---------- live updates, at most four a second for each room ---------- */
const write = (res, d) => res.write(`data: ${JSON.stringify(d)}\n\n`);
function push(r) {
  r.queued = null;
  const h = streams.get(r.host); if (h) write(h, r.hostView());
  for (const t of r.helpers) { const s = streams.get(t); if (s) write(s, r.notesView()); }
  for (const t of r.players.keys()) { const s = streams.get(t); if (s) write(s, r.playerView(t)); }
}
const changed = r => {
  if (r.phase === 'podium' && !r.logged) log(r);
  saveSoon();
  r.queued ??= setTimeout(() => push(r), r.phase === r.sent ? 250 : 20); r.sent = r.phase; };
/* ---------- a class survives a restart: questions are saved once, scores every few seconds ---------- */
const LIVE = path.join(DATA, 'class.json'), setFile = pin => path.join(DATA, `class-${pin}.json`);
let saving = null;
const saveSoon = () => { saving ??= setTimeout(saveNow, 3000); };
function saveNow() {
  clearTimeout(saving); saving = null;
  try { fs.writeFileSync(LIVE + '.new', JSON.stringify([...rooms.values()].map(r => r.save()))); fs.renameSync(LIVE + '.new', LIVE); } catch (e) { console.error(e); }
}
function reload() {
  let list; try { list = JSON.parse(fs.readFileSync(LIVE)); } catch { list = []; }
  for (const d of list) try { if (Date.now() - d.touched < 6 * 3600e3) rooms.set(d.pin, Room.load(d, JSON.parse(fs.readFileSync(setFile(d.pin))), changed)); } catch (e) { console.error(e); }
  for (const f of fs.readdirSync(DATA)) { const m = /^class-(\d{6})\.json$/.exec(f); if (m && !rooms.has(m[1])) fs.rmSync(path.join(DATA, f), { force: true }); }
}
function log(r) { r.logged = true; if (r.asked.size || [...r.players.values()].some(p => p.asked)) try { history.add(r.record(), r.pics); if (r.cls) r.grown = classes.commit(r, r.phase === 'podium'); } catch (e) { console.error(e); } }
const keepSet = r => fs.writeFileSync(setFile(r.pin), JSON.stringify({ text: r.text, words: r.words, pics: r.pics }));
function close(r) {
  if (!r.logged) log(r);
  fs.rmSync(setFile(r.pin), { force: true }); setImmediate(saveNow);
  r.stop(); rooms.delete(r.pin);
  for (const t of [r.host, ...r.helpers, ...r.players.keys()]) { const s = streams.get(t); if (s) { write(s, { phase: 'gone' }); s.end(); } }
  if (!rooms.size) netOff();
}
function openStream(req, res, url) {
  const r = rooms.get(url.searchParams.get('pin')), t = url.searchParams.get('token'), host = !!r && t === r.host && isLocal(req), p = r?.players.get(t), notes = !!r && r.helpers.includes(t);
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  if (!host && !p && !notes) { write(res, { phase: 'gone' }); return res.end(); }
  streams.get(t)?.end(); streams.set(t, res);
  if (host) links(r); if (p) p.online = true;
  push(r);
  const beat = setInterval(() => res.write(': hi\n\n'), 15000);
  res.on('close', () => { clearInterval(beat); if (streams.get(t) !== res) return; streams.delete(t); if (p && r.players.has(t)) { p.online = false; r.hit(); } });
}

/* ---------- addresses ---------- */
function addresses() {
  const home = a => (/^192\.168\./.test(a) ? 0 : /^10\./.test(a) ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(a) ? 2 : 3);
  return Object.values(os.networkInterfaces()).flat().filter(n => n && !n.internal && n.family === 'IPv4' && !n.address.startsWith('169.254.')).map(n => n.address).sort((a, b) => home(a) - home(b)).map(a => `${a}:${PORT}`);
}
let net = { state: 'off', url: null, error: null }, tunnel = null;
function links(r) {
  const h = streams.get(r.host); if (!h) return;
  const one = (u, s) => ({ url: u, qr: qr(`${s}://${u}/?pin=${r.pin}`) });
  write(h, { links: [...(net.url ? [one(net.url, 'https')] : []), ...addresses().map(a => one(a, 'http'))], net: { state: net.state, error: net.error } });
}
const setNet = (state, url = null, error = null) => { net = { state, url, error }; for (const r of rooms.values()) links(r); };
function netOff(error = null) { const t = tunnel; tunnel = null; t?.close(); if (net.state !== 'off') setNet('off', null, error); }
async function netOn() {
  if (tunnel) return;
  setNet('opening');
  const mine = tunnel = openTunnel(gate.address().port, DATA, () => { if (tunnel === mine) netOff('The internet link closed. Turn it on again for a new one.'); });
  try { const u = await mine.ready; if (tunnel === mine) setNet('on', u); } catch { if (tunnel === mine) netOff("Couldn't open an internet link. Check your connection and try again."); }
}

/* ---------- requests ---------- */
function body(req, most) {
  // Asking for JSON means other websites can't post here without the browser blocking them.
  if (!(req.headers['content-type'] || '').startsWith('application/json')) throw new Oops('Expected JSON.', 415);
  return new Promise((ok, no) => {
    const c = []; let n = 0;
    req.on('data', d => { n += d.length; if (n > most) { no(new Oops('That is too large.', 413)); req.destroy(); } else c.push(d); });
    req.on('end', () => { try { const v = JSON.parse(Buffer.concat(c).toString() || '{}'); if (!v || typeof v !== 'object') throw 0; ok(v); } catch { no(new Oops('Bad JSON.')); } });
    req.on('error', no);
  });
}
const notes = (req, b) => { const r = room(req, b.pin); if (!r.helpers.includes(b.token)) throw new Oops('This private page was closed. Open it again on the computer.', 403); return r; };
const local = req => { if (!isLocal(req)) throw new Oops('Open the teacher window on the computer running the game.', 403); };
const act = f => (req, b) => { const r = teacher(req, b); f(r, b); return {}; };
const routes = {
  '/api/open': (req, b) => {
    if (!isLocal(req)) throw new Oops('Open the teacher window on the computer running the game.', 403);
    const pics = Object.fromEntries(Object.entries(b.pics ?? {}).filter(([k, v]) => /^[a-z0-9]{1,24}$/.test(k) && /^data:(image\/(jpeg|png|webp|gif)|audio\/wav);base64,[A-Za-z0-9+/=]+$/.test(v)));
    /* questions this class missed on earlier days, and the class to play against */
    const cls = classes.get(b.cls) ? b.cls : null, old = cls && b.review && !b.maths ? classes.review(cls, String(b.text ?? '')) : { due: [], lines: [] };
    if (old.lines.length) { b.text = `${b.text}\n${old.lines.join('\n')}`; Object.assign(pics, history.pictures(old.lines.flatMap(l => [...l.matchAll(/(?:pic|snd):(\w+)/g)].map(m => m[1])).filter(k => !pics[k]))); }
    const ghost = b.ghost && b.mode !== 'self' ? classes.ghost(b.ghost.id, b.ghost.when) : null; if (ghost) { b.rounds = ghost.rounds; b.length = ghost.length; }
    let pin; do pin = String(crypto.randomInt(100000, 1000000)); while (rooms.has(pin));
    const r = new Room(pin, { ...b, pics, cls, ghost, due: old.due }, changed); rooms.set(pin, r);
    keepSet(r);
    return { pin, token: r.host };
  },
  '/api/next': act(r => r.next()), '/api/pause': act(r => r.pause()), '/api/stop': act(r => r.stopRound()), '/api/finish': act(r => r.finish()), '/api/close': act(close),
  '/api/move': act((r, b) => r.move(b.id)),
  '/api/remove': act((r, b) => { const t = r.remove(b.id), s = t && streams.get(t); if (s) { write(s, { phase: 'removed' }); s.end(); streams.delete(t); } }),
  '/api/net': act((r, b) => { if (b.on) netOn(); else netOff(); }),
  '/api/join': (req, b) => { const r = room(req, b.pin), p = r.join(b.name, b.avatar); return { pin: r.pin, token: p.token }; },
  '/api/find': (req, b) => { const r = room(req, b.pin); return { title: r.title, back: r.players.has(b.token) }; },
  '/api/set': (req, b) => { const r = room(req, b.pin), p = r.player(b.token), own = r.asks.filter(x => x.by === p.id && x.s === 'ok').map(x => x.q + '|' + x.a);
    return { title: r.title, text: r.text, words: r.words, pics: b.more ? undefined : Object.fromEntries(Object.entries(r.pics).filter(([, v]) => v.startsWith('data:image'))), maths: r.maths, adapt: r.adapt, due: r.due, by: r.by, own, ver: r.ver }; },
  '/api/vote': (req, b) => { room(req, b.pin).vote(b.token, b.v); return {}; },
  '/api/ask': (req, b) => { room(req, b.pin).propose(b.token, b, clean, Oops); return {}; },
  '/api/notes/judge': (req, b) => { const r = notes(req, b); if (r.approve(b.id, b.ok === true)) keepSet(r); return {}; },
  '/api/classes': (req, b) => { local(req); return { classes: classes.list() }; },
  '/api/classes/add': (req, b) => { local(req); const n = clean(b.name, 30); if (!n) throw new Oops('Type a name for the class.'); if (classes.all().some(c => c.name.toLowerCase() === n.toLowerCase())) throw new Oops('You already have a class with that name.'); return { id: classes.add(n) }; },
  '/api/classes/remove': (req, b) => { local(req); classes.remove(b.id); return {}; },
  '/api/classes/garden': (req, b) => { local(req); const g = classes.garden(b.id); if (!g) throw new Oops('That class is gone.', 404); return g; },
  '/api/play': (req, b) => { const p = room(req, b.pin).play(b.token, b); return { score: p.score, gain: p.gain ?? 0, golden: p.golden ?? 0 }; },
  '/api/wear': (req, b) => { room(req, b.pin).dress(b.token, b.wear); return {}; },
  '/api/again': (req, b) => ({ gain: room(req, b.pin).tryAgain(b.token, b.right) }),
  '/api/cheer': (req, b) => { const r = room(req, b.pin), c = r.cheer(b.token, b.k), h = streams.get(r.host); if (c && h) write(h, { cheer: c }); return { sent: !!c }; },
  '/api/option': act((r, b) => r.option(b.k, b.on)),
  // the private page: opened on this computer, or on the teacher's phone with a link that works once
  '/api/notes/open': (req, b) => { const r = teacher(req, b); return { pin: r.pin, token: r.helper() }; },
  '/api/notes/claim': (req, b) => { const r = room(req, b.pin); return { pin: r.pin, token: r.helper(String(b.key)) }; },
  '/api/notes/link': (req, b) => { local(req); const r = notes(req, b), a = addresses()[0]; if (!a) throw new Oops('Connect this computer to Wi-Fi first.'); return { url: a, qr: qr(`http://${a}/notes?pin=${r.pin}&key=${r.key}`) }; },
  '/api/notes/option': (req, b) => { const r = notes(req, b); if (['cheers', 'smooth'].includes(b.k)) r.option(b.k, b.on); return {}; },
  '/api/notes/only': (req, b) => { const r = notes(req, b); for (const t of r.helpers) if (t !== b.token) { const s = streams.get(t); if (s) { write(s, { phase: 'closed' }); s.end(); streams.delete(t); } } r.helpers = [b.token]; r.hit(); return {}; },
  /* question sets that came with the app: only for the teacher's own computer, because they hold the answers */
  '/api/starter': req => { local(req); try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'starter', 'sets.json'))); } catch { return {}; } },
  '/api/history': (req, b) => { local(req); return { classes: history.list() }; },
  '/api/history/pics': (req, b) => { local(req); return { pics: history.pictures(b.ids) }; },
  '/api/history/delete': (req, b) => { local(req); history.remove(b.id); return {}; },
  '/api/power': (req, b) => { room(req, b.pin).pick(b.token, b.power); return {}; },
};
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; worker-src 'self' blob:; connect-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'";
const VENDOR = Object.fromEntries(fs.readdirSync(path.join(PUB, 'vendor')).map(f => { const b = fs.readFileSync(path.join(PUB, 'vendor', f)), text = /\.(js|css)$/.test(f); return ['/vendor/' + f, { body: text ? zlib.gzipSync(b) : b, head: { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : text ? 'text/css' : 'font/woff2', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff', ...(text ? { 'Content-Encoding': 'gzip' } : {}) } }]; }));
const FILES = { '/extras.js': 'text/javascript', '/world.js': 'text/javascript', '/more.js': 'text/javascript', '/grow.js': 'text/javascript', '/studio.js': 'text/javascript', '/notes.js': 'text/javascript', '/notes.css': 'text/css', '/live.js': 'text/javascript', '/teacher.js': 'text/javascript', '/live.css': 'text/css' };
const handle = remote => async (req, res) => {
  req.remote = remote;
  const send = (s, b, type = 'application/json') => { res.writeHead(s, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': CSP }); res.end(b); };
  try {
    const url = new URL(req.url, 'http://x'), p = url.pathname;
    if (req.method === 'GET' && p === '/api/events') return openStream(req, res, url);
    if (req.method === 'GET' && p === '/api/sound') { const r = room(req, url.searchParams.get('pin')); if (url.searchParams.get('token') !== r.host) r.player(url.searchParams.get('token')); const s = Object.hasOwn(r.pics, url.searchParams.get('id')) ? r.pics[url.searchParams.get('id')] : ''; if (!s.startsWith('data:audio')) return send(404, 'Not found', 'text/plain'); res.writeHead(200, { 'Content-Type': 'audio/wav', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' }); return res.end(Buffer.from(s.slice(s.indexOf(',') + 1), 'base64')); }
    if (req.method === 'POST' && Object.hasOwn(routes, p)) return send(200, JSON.stringify(await routes[p](req, await body(req, isLocal(req) ? 80e6 : 4e3))));
    if (req.method === 'GET' && Object.hasOwn(VENDOR, p)) { res.writeHead(200, VENDOR[p].head); return res.end(VENDOR[p].body); }
    if (req.method === 'GET' && Object.hasOwn(FILES, p)) return send(200, fs.readFileSync(path.join(PUB, p)), FILES[p]);
    if (req.method === 'GET' && p === '/notes') return send(200, fs.readFileSync(path.join(PUB, 'notes.html'), 'utf8'), 'text/html');
    if (req.method === 'GET' && (p === '/' || p === '/teacher')) {
      if (p === '/teacher' && !isLocal(req)) return send(403, 'Open the teacher window on the computer running the game.', 'text/plain');
      const host = p === '/teacher';
      return send(200, fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace('</head>', () => '<link rel="stylesheet" href="/live.css"></head>').replace('<body>', () => `<body class="${host ? 'host' : 'pupil'}">`)
        .replace('</body>', () => `<script src="/extras.js"></script><script src="/world.js"></script><script src="/more.js"></script><script src="/grow.js"></script><script src="/${host ? 'teacher' : 'live'}.js"></script>${host ? '<script src="/studio.js"></script>' : ''}</body>`), 'text/html');
    }
    send(404, 'Not found', 'text/plain');
  } catch (e) {
    if (!(e instanceof Oops)) console.error(e);
    if (!res.headersSent) send(e instanceof Oops ? e.status : 500, JSON.stringify({ error: e instanceof Oops ? e.message : 'Something went wrong on the computer running the game.' }));
  }
};
const server = http.createServer(handle(false));
// The internet link gets its own entrance. Whoever arrives here is a student, never the teacher.
const gate = http.createServer(handle(true)).listen(0, '127.0.0.1');
setInterval(() => { for (const r of rooms.values()) if (Date.now() - r.touched > 6 * 3600e3) close(r); }, 600e3).unref();
reload();
process.on('exit', () => { if (saving) saveNow(); });
process.on('exit', () => tunnel?.close());
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit());
server.on('error', e => {
  if (e.code === 'EADDRINUSE' && !process.env.PORT && PORT < 3120) return server.listen(++PORT);
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy.` : e); process.exit(1);
});
server.on('listening', () => {
  const home = `http://localhost:${PORT}/teacher`;
  console.log(`\n  Teacher window:  ${home}\n  Students join:   ${addresses().map(a => 'http://' + a).join('  or  ') || 'connect to Wi-Fi first'}\n\n  Keep this window open while you play. Press Ctrl+C to stop.\n`);
  if (process.env.IN_APP) { console.log(`ready on port ${PORT}`); process.stdin.resume().on('end', () => process.exit()); }
  if (process.env.OPEN_HOST) require('child_process').spawn(...(process.platform === 'win32' ? ['cmd', ['/c', 'start', '', home]] : ['open', [home]])).on('error', () => {});
});
server.listen(PORT);
