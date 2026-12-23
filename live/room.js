'use strict';
// The rules of a class game. No networking in here: server.js passes messages in and sends views out.
const crypto = require('crypto');
const { PATHS, ...modes } = require('./modes');

const ROUNDS = {
  warm: { name: 'Warm-up', about: 'Slow blots. Get your garden growing.', secs: 150 },
  speed: { name: 'Speed garden', about: 'Fast blots, and streaks are worth double.', secs: 90 },
  tug: { name: 'Team tug', about: 'Two sides pull one blot. Every right answer is a tug.', secs: 120 },
  words: { name: 'Word builder', about: 'Spell words and build sentences for extra points.', secs: 150 },
  last: { name: 'Last plant standing', about: 'Three hearts each. A wrong answer or a nibble costs one.', secs: 150 },
  map: { name: 'Treasure map', about: 'Vote for a path, then answer together to reach the treasure.', secs: 0 },
  relay: { name: 'Relay', about: 'Small groups. One runner answers, then the turn passes on.', secs: 140 },
  spy: { name: 'Secret blot', about: 'One student secretly works for the blots. Find out who.', secs: 100 },
  boss: { name: 'Boss rush', about: 'One giant blot. Every right answer from the class hurts it.', secs: 150 },
  final: { name: 'Golden final', about: 'Double points, starting with the questions the class missed.', secs: 120 },
};
const TEAMS = ['Thistle', 'Daisy', 'Mint', 'Pumpkin'];
const AVATARS = ['thistle', 'pumpkin', 'mint', 'wise', 'chili', 'corn', 'berry', 'blueberry', 'cactus', 'mushroom', 'avocado', 'radish'];
const WEARS = ['', 'bow', 'glasses', 'party', 'flowers', 'headphones', 'cape', 'wizard', 'crown'];
const POWERS = ['freeze', 'shield', 'double', 'sun'];
const STEP = 20; // a right answer is worth this much more in each new round
// One surprise in each round. Every kind comes up once before any of them repeats.
const SURPRISES = { meteor: 12, dark: 18, gold: 15, double: 20 };
const CHEERS = ['heart', 'star', 'clap', 'laugh', 'wow', 'fire'];
const OPTIONS = ['sup', 'surprise', 'second', 'cheers', 'smooth', 'asks', 'replay'];
const CHANCE = 25000, ANSWER = 10000;
const READY = 8000, MAX_PLAYERS = 60, MIN_GAP = 600;

const GENERIC = /^(Spell the word|Put the words in order|Put these in order|Match the pairs|Sort the words)$/;

// A question about a marked picture
const SPOT = /^(pic:\w+) (?:Tap: |Put the labels on the picture)/;
class Oops extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
const clean = (v, n) => String(v ?? '').normalize('NFC').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const int = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const id = () => crypto.randomBytes(12).toString('base64url');

class Room {
  constructor(pin, c, changed = () => {}) {
    const rounds = [...new Set(Array.isArray(c.rounds) ? c.rounds : [])].filter(r => Object.hasOwn(ROUNDS, r));
    const text = String(c.text ?? '').slice(0, 400e3), maths = int(c.maths, 0, 3, 0);
    if (!text.trim() && !maths) throw new Oops('Choose a question set first.');
    if (c.mode !== 'self' && !rounds.length) throw new Oops('Choose at least one round.');
    Object.assign(this, { pin, changed, host: id(), mode: c.mode === 'self' ? 'self' : 'live', rounds, title: clean(c.title, 60) || 'Class game', maths, text,
      words: String(c.words ?? '').slice(0, 60e3), pics: c.pics && typeof c.pics === 'object' ? c.pics : {}, teams: [0, 2, 3, 4].includes(c.teams) ? c.teams : 0,
      show: [0, 5, 10].includes(c.show) ? c.show : 5, length: [0.7, 1, 1.4].includes(c.length) ? c.length : 1, mins: int(c.mins, 0, 60, 15), adapt: c.adapt !== false, tug: null, logged: false,
      opt: Object.fromEntries(OPTIONS.map(k => [k, c[k] === true])), sup: { n: 0, max: 0, fired: 0 }, sur: null, bag: [], chance: null, again: [], tally: new Map(), key: id(), helpers: [],
      quest: null, relay: null, spy: null, cls: c.cls || null, ghost: c.ghost || null, due: Array.isArray(c.due) ? c.due : [], trail: [], began: 0, held: 0, asks: [], by: {}, ver: 0, moments: [], climb: null, grown: null, best: null,
      players: new Map(), asked: new Map(), phase: 'lobby', at: -1, ends: 0, left: null, boss: null, timer: null, touched: Date.now() });
  }
  get hay() { return this._hay ??= [this.text, this.words].map(t => t.normalize('NFC').replace(/[^\S\n]+/g, ' ').replace(/^\s*(?:steps|mistake)\s*:.*$/gim, l => l.replace(/\s*[>→]\s*/g, ' → '))); }
  // The teacher's own line behind a question, so a review game can use it again.
  line(q, a) { const m = SPOT.exec(q); if (m) return this.spot(m[1], a) ?? `${q} | ${a}`; for (const t of this.hay) for (const l of t.split('\n')) if (l.includes(a) && (l.includes(q) || GENERIC.test(q))) return l.trim(); return `${q} | ${a}`; }

  /* ---------- keeping a class safe through a restart ---------- */
  save() {
    const { changed, timer, st, bt, then, tally, _hay, text, words, pics, queued, sent, players, asked, ...rest } = this;
    return { ...rest, sur: this.sur && { ...this.sur, left: this.phase === 'paused' ? this.sur.left : Math.max(1000, this.sur.ends - Date.now()) }, left: this.clock(), players: [...players.values()].map(p => ({ ...p, missed: [...p.missed.values()] })), asked: [...asked.values()] };
  }
  static load(d, set, changed) {
    const r = Object.assign(Object.create(Room.prototype), { opt: {}, sup: { n: 0, max: 0, fired: 0 }, sur: null, bag: [], chance: null, again: [], key: id(), helpers: [], quest: null, relay: null, spy: null, cls: null, ghost: null, due: [], trail: [], began: 0, held: 0, asks: [], by: {}, ver: 0, moments: [], climb: null, grown: null }, d, set, { changed, timer: null, st: null, bt: null, ends: 0, tally: new Map() });
    r.players = new Map(d.players.map(p => [p.token, { vote: null, crew: null, spy: false, slips: 0, heard: 0, miss: null, cheerAt: 0, chance: null, ...p, online: false, missed: new Map(p.missed.map(m => [m.q + '|' + m.a, m])) }]));
    r.asked = new Map(d.asked.map(s => [s.q + '|' + s.a, s]));
    if (r.phase === 'ready') { r.at--; r.phase = r.at < 0 ? 'lobby' : 'scores'; r.left = null; }
    else if (r.phase === 'second') { r.phase = 'scores'; r.chance = null; r.left = null; }
    else if (r.phase === 'play') { r.phase = 'paused'; r.held = r.touched; } // the teacher presses Resume when everyone is back
    else if (r.phase !== 'paused') r.left = null;
    return r;
  }
  hit() { this.touched = Date.now(); this.changed(this); }
  get round() { return this.mode === 'self' ? null : this.rounds[this.at]; }

  /* ---------- players ---------- */
  join(name, avatar) {
    if (this.phase === 'podium') throw new Oops('This game has finished.');
    if (this.players.size >= MAX_PLAYERS) throw new Oops('This class is full.');
    name = clean(name, 14);
    if (!name) throw new Oops('Type a nickname first.');
    const used = new Set([...this.players.values()].map(p => p.name.toLowerCase()));
    let n = name; for (let i = 2; used.has(n.toLowerCase()); i++) n = `${name} ${i}`;
    const p = { token: id(), id: id().slice(0, 8), name: n, avatar: AVATARS.includes(avatar) ? avatar : AVATARS[this.players.size % AVATARS.length], team: null, score: 0, before: 0, was: 0,
      right: 0, asked: 0, streak: 0, best: 0, pops: 0, words: 0, power: null, doubles: 0, wear: '', side: null, lives: null, golds: 0, goldAt: 0, level: 0, stars: 0, ok: null, last: 0, slips: 0, heard: Date.now(), miss: null, cheerAt: 0, chance: null, vote: null, crew: null, spy: false, online: false, missed: new Map() };
    if (this.teams) { const sizes = Array(this.teams).fill(0); for (const x of this.players.values()) sizes[x.team]++; p.team = sizes.indexOf(Math.min(...sizes)); }
    if (this.round === 'last') p.lives = 3; if (this.tug) this.sideFor(p); if (this.relay) this.lateRunner(p);
    this.players.set(p.token, p); if (this.sup.max) this.sup.max = Math.max(this.sup.max, this.players.size * 6); this.hit();
    return p;
  }
  player(token) { const p = this.players.get(token); if (!p) throw new Oops('You are not in this game.', 404); return p; }
  remove(pid) { for (const [t, p] of this.players) if (p.id === pid) { this.players.delete(t); this.hit(); return t; } return null; }
  move(pid) { if (!this.teams || this.phase !== 'lobby') return; for (const p of this.players.values()) if (p.id === pid) p.team = (p.team + 1) % this.teams; this.hit(); }

  /* ---------- answers ---------- */
  // Only questions that really belong to this game are kept, so nobody can put their own words on the big screen.
  known(q, a) {
    const m = SPOT.exec(q); if (m) return !!this.spot(m[1], a);
    if (this.maths && /^What is [\d\s+−×÷%²of]{1,30}\?$/.test(q) && /^-?\d{1,7}$/.test(a)) return true;
    const [text, words] = this.hay;
    return text.includes(a) && (text.includes(q) || GENERIC.test(q)) || words.includes(a) && (words.includes(q) || GENERIC.test(q));
  }
  // The line of a marked picture: "Tap: pic:x | door = 40 30; ..." or "Label: ..."
  spot(pic, a) { return this.hay[0].split('\n').find(l => /^\s*(tap|label)\s*:/i.test(l) && l.includes(pic) && l.includes(a))?.trim(); }
  play(token, b) {
    const p = this.player(token), t = Date.now();
    if (this.phase !== 'play') return p;
    const pops = int(b.pops, 0, 25, 0), nibbles = int(b.nibbles, 0, 3, 0), half = p.lives === 0 ? 0.5 : 1;
    p.pops += pops; p.score = Math.max(0, p.score + Math.round(pops * 10 * half) - (p.lives === null ? nibbles * 50 : 0));
    if (nibbles) this.lose(p, nibbles);
    // A golden blot pays more to students in the lower half, so anyone can catch up.
    p.golden = 0;
    const rush = this.on('gold');
    if (b.gold === true && t - p.goldAt > (rush ? 1200 : 9000)) { p.goldAt = t; p.golds++; p.golden = rush ? 50 : this.ranked().indexOf(p) >= this.players.size / 2 ? 300 : 150; p.score += p.golden; }
    if (this.mode === 'self') { p.level = Math.max(p.level, int(b.level, 0, 10, 0)); p.stars = Math.max(p.stars, int(b.stars, 0, 30, 0)); }
    if (typeof b.right === 'boolean' && t - p.last >= MIN_GAP && this.runner(p) && !(this.quest && this.quest.mode !== 'go') && !(this.spy && this.spy.mode !== 'play')) {
      p.last = p.heard = t; p.asked++; p.ok = b.right; p.slips = b.right ? 0 : p.slips + 1;
      const q = clean(b.q, 200), a = clean(b.a, 400);
      if (q && a && this.known(q, a)) {
        const k = q + '|' + a, s = this.asked.get(k) ?? { q, a, of: 0, right: 0, line: this.line(q, a) };
        s.of++; if (b.right) s.right++; else { p.missed.set(k, { q, a }); p.miss = { q, a }; }
        const m = this.tally.get(k) ?? { q, a, of: 0, right: 0 }; m.of++; if (b.right) m.right++; if (this.tally.size < 600 || this.tally.has(k)) this.tally.set(k, m);
        if (this.asked.size < 600 || this.asked.has(k)) this.asked.set(k, s);
      }
      if (b.right) {
        p.right++; p.streak++; p.best = Math.max(p.best, p.streak); if (b.word) p.words++;
        const kind = this.round ?? (Object.hasOwn(ROUNDS, b.round) ? b.round : 'warm');
        let pts = this.worth(p) + Math.min(5, p.streak - 1) * 20 * (kind === 'speed' ? 2 : 1) + (b.word ? 60 : 0);
        if (kind === 'final') pts *= 2;
        pts = Math.round(pts * half);
        if (p.doubles > 0) { p.doubles--; pts *= 2; }
        if (this.on('double')) pts *= 2;
        if (this.on('dark')) pts += 50;
        p.score += pts; p.gain = pts; if (this.tug && !this.tug.won) this.pull(p);
        this.hero = p.token; this.strike(this.stage() === 3 && b.quick === true ? 2 : 1); this.charge();
      } else { p.streak = 0; p.gain = 0; this.lose(p, 1); }
      this.advance(p, b.right); this.sample();
    }
    this.hit(); return p;
  }
  // The boss has three stages: a shield, two halves, then a rage in which quick answers hit twice.
  stage() { const b = this.boss; return !b ? 0 : b.hp > b.max * 2 / 3 ? 1 : b.hp > b.max / 3 ? 2 : 3; }
  strike(n) { if (this.boss?.hp > 0) { this.boss.hp = Math.max(0, this.boss.hp - n); if (!this.boss.hp) this.beaten(); } }
  // Every right answer fills one meter for the whole class. When it is full, everyone attacks together.
  charge() {
    const s = this.sup; if (!this.opt.sup || !s.max) return;
    s.n++; if (s.n < s.max) return;
    if (Date.now() - (s.at || 0) < 35e3) { s.n = s.max - 1; return; } // never twice in quick succession
    s.n = 0; s.at = Date.now(); s.fired++; this.fill(); if (s.fired === 1) this.mark({ k: 'super', title: 'Super attack', p: this.players.get(this.hero), note: 'Filled the meter for the whole class' }); for (const p of this.players.values()) if (p.online || p.asked) p.score += 100;
    if (this.boss) this.strike(Math.ceil(this.boss.max * 0.08));
  }
  /* surprises */
  on(k) { return !!this.sur?.on && this.sur.k === k; }
  plan(span) {
    clearTimeout(this.st); this.sur = null; if (!this.opt.surprise) return;
    if (!this.bag.length) { this.bag = Object.keys(SURPRISES); for (let i = this.bag.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } }
    this.sur = { k: this.bag.pop(), on: false }; this.arm(span * (0.35 + Math.random() * 0.2));
  }
  arm(ms) { clearTimeout(this.st); this.sur.ends = Date.now() + ms; this.st = setTimeout(() => this.turn(), ms); }
  turn() {
    if (this.phase !== 'play' || !this.sur) return;
    if (!this.sur.on) { this.sur.on = true; this.arm(SURPRISES[this.sur.k] * 1000); }
    else if (this.mode === 'self') this.plan(300e3); else this.calm();
    this.hit();
  }
  calm() { clearTimeout(this.st); this.sur = null; }
  /* second chance: the question the class missed most in this round comes back once, for everyone */
  hardest() { return [...this.tally.values()].filter(s => s.right < s.of && !this.again.includes(s.q + '|' + s.a)).sort((a, b) => (b.of - b.right) - (a.of - a.right) || a.right / a.of - b.right / b.of)[0]; }
  offer(m) {
    this.again.push(m.q + '|' + m.a); const why = /\bwhy:\s*([^|]+)$/i.exec(this.line(m.q, m.a));
    this.chance = { q: m.q, a: m.a, why: why ? why[1].trim() : '', open: true, n: 0, right: 0 }; for (const p of this.players.values()) p.chance = null;
    this.phase = 'second'; this.wait(CHANCE, () => this.reveal()); this.hit();
  }
  tryAgain(token, right) {
    const p = this.player(token), c = this.chance; if (this.phase !== 'second' || !c.open || p.chance !== null) return 0;
    p.chance = right === true; p.heard = Date.now(); c.n++; if (p.chance) { c.right++; p.score += 200; }
    if ([...this.players.values()].every(x => !x.online || x.chance !== null)) this.wait(1200, () => this.reveal());
    this.hit(); return p.chance ? 200 : 0;
  }
  reveal() { if (this.phase !== 'second' || !this.chance.open) return; this.chance.open = false; this.wait(ANSWER, () => this.stopRound()); this.hit(); }
  cheer(token, k) { const p = this.player(token), t = Date.now(); if (!this.opt.cheers || !CHEERS.includes(k) || t - p.cheerAt < 4000) return null; p.cheerAt = t; return { id: p.id, name: p.name, avatar: p.avatar, wear: p.wear, k }; }
  option(k, on) {
    if (!OPTIONS.includes(k)) return; this.opt[k] = on === true;
    if (k === 'surprise' && !on && this.phase !== 'ready') this.calm();
    if (k === 'sup') { this.sup.n = 0; this.fill(); }
    this.hit();
  }
  fill() { this.sup.max = this.opt.sup ? Math.max(6, [...this.players.values()].filter(p => p.online || p.asked).length * 6) : 0; this.sup.n = Math.min(this.sup.n, Math.max(0, this.sup.max - 1)); }
  // Right answers are worth more as the weapons grow: 100, 120, 140 and so on, up to 220.
  worth(p, at = this.at) { const n = this.mode === 'self' ? Math.floor((p?.level ?? 0) * 2 / 3) : Math.max(0, at); return 100 + STEP * Math.min(6, n); }
  /* last plant standing */
  lose(p, n) {
    if (this.round !== 'last' || !p.lives) return;
    p.lives = Math.max(0, p.lives - n);
    const all = [...this.players.values()].filter(x => x.online || x.asked);
    if (all.length > 1 && all.filter(x => x.lives > 0).length <= 1 && !this.closing) { this.closing = true; this.wait(4000, () => this.stopRound()); }
  }
  /* team tug: with two teams they pull against each other, otherwise the class is split in two */
  sideFor(p) { if (this.teams === 2) p.side = p.team; else { const n = [0, 0]; for (const x of this.players.values()) if (x !== p && x.side !== null) n[x.side]++; p.side = n[0] <= n[1] ? 0 : 1; } }
  pull(p) {
    const size = Math.max(1, [...this.players.values()].filter(x => x.side === p.side && x.online).length);
    this.tug.rope = Math.max(-1, Math.min(1, this.tug.rope + (p.side ? 1 : -1) / size / (6 * this.length)));
    if (Math.abs(this.tug.rope) > 0.999) this.tugWon();
  }
  tugWon() { const side = this.tug.rope < 0 ? 0 : 1; this.tug.won = side + 1; for (const p of this.players.values()) if (p.side === side) p.score += 300; this.wait(5000, () => this.stopRound()); }
  dress(token, wear) { const p = this.player(token); if (WEARS.includes(wear)) p.wear = wear; this.hit(); }
  beaten() { this.mark({ k: 'boss', title: 'The final hit', p: this.players.get(this.hero), note: 'Beat the class boss' }); for (const p of this.players.values()) if (p.online || p.asked) p.score += 300; clearTimeout(this.timer); this.ends = Date.now() + 5000; this.timer = setTimeout(() => this.stopRound(), 5000); }
  pick(token, power) {
    const p = this.player(token);
    if (this.phase !== 'scores' || !POWERS.includes(power)) throw new Oops('Power-ups open between rounds.');
    p.power = power; this.hit(); return p;
  }

  /* ---------- the teacher's buttons ---------- */
  ranked() { return [...this.players.values()].sort((a, b) => b.score - a.score || b.right - a.right || a.name.localeCompare(b.name)); }
  next() {
    if (['play', 'ready', 'paused', 'second'].includes(this.phase)) return;
    if (this.phase === 'podium') throw new Oops('This game has finished.');
    if (!this.players.size) throw new Oops('Wait for at least one student to join.');
    this.ranked().forEach((p, i) => { p.was = this.at < 0 ? 0 : i + 1; p.before = p.score; });
    if (this.mode === 'live' && this.at + 1 >= this.rounds.length) return this.finish();
    this.at++; this.phase = 'ready'; this.left = null; this.boss = null; this.tug = null; this.wait(READY, () => this.go()); this.hit();
  }
  go() {
    this.phase = 'play'; this.closing = false; this.tally = new Map(); this.fill();
    for (const p of this.players.values()) { p.heard = Date.now(); p.doubles = p.power === 'double' ? 5 : 0; p.streak = 0; p.side = null; p.lives = this.round === 'last' ? 3 : null; }
    this.began = Date.now(); const part = this.begin();
    if (this.round === 'tug') { this.tug = { rope: 0, won: 0, names: this.teams === 2 ? TEAMS.slice(0, 2) : ['Pink side', 'Gold side'] }; for (const p of this.players.values()) this.sideFor(p); }
    if (this.round === 'boss') { const n = Math.max(1, [...this.players.values()].filter(p => p.online).length), hp = Math.round(n * 11 * this.length); this.boss = { hp, max: hp }; }
    const secs = this.mode === 'self' ? this.mins * 60 : part || ROUNDS[this.round].secs * this.length;
    if (this.round !== 'map') this.plan(this.mode === 'self' ? 200e3 : secs * 1000); // the map has surprises of its own
    if (secs) this.wait(secs * 1000, () => this.over()); else { clearTimeout(this.timer); this.ends = 0; }
    this.hit();
  }
  wait(ms, f) { clearTimeout(this.timer); this.ends = Date.now() + ms; this.then = f; this.timer = setTimeout(f, ms); }
  pause() {
    if (this.phase === 'play') { this.left = this.ends ? Math.max(1000, this.ends - Date.now()) : 0; clearTimeout(this.timer); if (this.sur) { clearTimeout(this.st); this.sur.left = Math.max(1000, this.sur.ends - Date.now()); } this.held = Date.now(); this.phase = 'paused'; }
    else if (this.phase === 'paused') { this.phase = 'play'; this.began += Date.now() - this.held; this.pulse(); for (const p of this.players.values()) p.heard = Date.now(); if (this.sur) this.arm(this.sur.left || 1000); if (this.left) this.wait(this.left, () => this.over()); this.left = null; }
    this.hit();
  }
  stopRound() {
    if (this.phase === 'second') { if (this.chance.open) return this.reveal(); clearTimeout(this.timer); this.ends = 0; this.chance = null; this.phase = 'scores'; return this.hit(); }
    if (!['play', 'paused', 'ready'].includes(this.phase)) return;
    if (this.spy && this.spy.mode !== 'show' && this.phase === 'play') return this.spyOut(); // the class still gets to vote
    clearTimeout(this.timer); clearInterval(this.bt); this.ends = 0; this.left = null; this.calm(); const was = this.phase;
    if (this.mode === 'self') return this.finish();
    if (this.tug && !this.tug.won && Math.abs(this.tug.rope) > 0.02) { this.tugWon(); clearTimeout(this.timer); this.ends = 0; }
    if (this.round === 'last') for (const p of this.players.values()) if (p.lives > 0 && p.asked) p.score += 300;
    if (this.round === 'last' && was !== 'ready') { const alive = [...this.players.values()].filter(p => p.lives > 0 && p.asked); if (alive.length === 1) this.mark({ k: 'last', title: 'Last plant standing', p: alive[0], note: `Finished with ${alive[0].lives} heart${alive[0].lives > 1 ? 's' : ''}` }); }
    if (this.relay) this.relayEnd(); this.quest = this.relay = this.spy = null; if (was !== 'ready') { this.climbs(); this.sample(true); }
    for (const p of this.players.values()) { p.power = null; p.doubles = 0; p.lives = null; }
    const m = this.opt.second && was !== 'ready' && this.hardest(); if (m) return this.offer(m);
    this.phase = 'scores'; this.hit();
  }
  finish() { clearTimeout(this.timer); clearInterval(this.bt); if (this.phase !== 'podium') { this.best = this.replay(); this.sample(true); } this.quest = this.relay = this.spy = null; this.calm(); this.chance = null; this.ends = 0; this.boss = null; this.tug = null; this.phase = 'podium'; this.hit(); }
  stop() { clearInterval(this.bt); clearTimeout(this.timer); clearTimeout(this.st); }

  /* ---------- what each screen is told ---------- */
  clock() { return this.phase === 'paused' ? this.left : this.ends ? Math.max(0, this.ends - Date.now()) : null; }
  common() {
    const r = k => k && { id: k, name: ROUNDS[k].name, about: ROUNDS[k].about };
    return { phase: this.phase, mode: this.mode, title: this.title, maths: !!this.maths, at: this.at, of: this.rounds.length, round: r(this.round), next: r(this.rounds[this.at + 1]) ?? null, left: this.clock(), worth: this.mode === 'self' ? null : this.worth(null) * (this.round === 'final' ? 2 : 1), boss: this.boss && { ...this.boss, stage: this.stage() }, sup: this.sup.max ? this.sup : null, event: this.sur?.on ? { k: this.sur.k, left: this.phase === 'paused' ? this.sur.left : Math.max(0, this.sur.ends - Date.now()) } : null, chance: this.chance, cheers: this.opt.cheers, smooth: this.opt.smooth, tug: this.tug, quest: this.questView(), relay: this.relayView(), spy: this.spyView(), ghost: this.versus(), ver: this.ver, asks: this.opt.asks && !this.maths, replay: this.phase === 'podium' ? this.best : undefined, grown: this.grown, alive: this.round === 'last' && this.phase !== 'scores' ? [...this.players.values()].filter(p => p.lives > 0).length : undefined, teams: this.teamScores() };
  }
  // Teams are compared by their average, so a smaller team has the same chance.
  teamScores() {
    if (!this.teams) return null;
    return Array.from({ length: this.teams }, (_, i) => { const m = [...this.players.values()].filter(p => p.team === i); return { name: TEAMS[i], size: m.length, score: m.length ? Math.round(m.reduce((n, p) => n + p.score, 0) / m.length) : 0 }; });
  }
  hard(n) { return [...this.asked.values()].filter(s => s.right < s.of).sort((a, b) => a.right / a.of - b.right / b.of || b.of - a.of).slice(0, n); }
  playerView(token) {
    const p = this.players.get(token), list = this.ranked();
    return { ...this.common(), me: { id: p.id, name: p.name, avatar: p.avatar, team: p.team, score: p.score, round: p.score - p.before, was: p.was, right: p.right, asked: p.asked, best: p.best, power: p.power, doubles: p.doubles, wear: p.wear, side: p.side, lives: p.lives, level: p.level, stars: p.stars, chance: p.chance, vote: p.vote, crew: p.crew, spy: p.spy || undefined, wrote: this.asks.filter(x => x.by === p.id).map(x => ({ q: x.q, s: x.s })) },
      folk: this.spy?.mode === 'vote' ? [...this.players.values()].filter(x => x !== p).map(x => ({ id: x.id, name: x.name, avatar: x.avatar, wear: x.wear })) : undefined,
      place: this.show ? list.indexOf(p) + 1 : null, players: list.length, hard: this.round === 'final' ? this.hard(12) : undefined,
      top: this.phase === 'podium' && this.show ? list.slice(0, 3).map(x => x.name) : undefined };
  }
  hostView() {
    const list = this.ranked(), end = this.phase === 'podium', all = [...this.asked.values()];
    return { ...this.common(), pin: this.pin, opt: this.opt, helpers: this.helpers.length, waiting: this.asks.filter(x => x.s === 'wait').length, cls: this.cls, show: this.show, list: this.rounds, right: all.reduce((n, s) => n + s.right, 0), asked: all.reduce((n, s) => n + s.of, 0), hard: this.hard(end ? 12 : 3), awards: end ? this.awards(list) : undefined,
      players: list.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, team: p.team, score: p.score, round: p.score - p.before, was: p.was, right: p.right, asked: p.asked, ok: p.ok, online: p.online, wear: p.wear, side: p.side, lives: p.lives, level: p.level, stars: p.stars, ...(end ? { best: p.best, pops: p.pops, missed: [...p.missed.values()] } : {}) })) };
  }
  // The teacher's private page: who may need help, and with what.
  notesView() {
    const t = Date.now(), c = this.common();
    return { phase: c.phase, title: c.title, mode: c.mode, at: c.at, of: c.of, round: c.round, left: c.left, cheers: c.cheers, smooth: c.smooth, helpers: this.helpers.length, hard: this.hard(3), asks: this.asks.filter(x => x.s === 'wait').map(({ id, name, q, a, w }) => ({ id, name, q, a, w })),
      students: [...this.players.values()].map(p => ({ id: p.id, name: p.name, online: p.online, right: p.right, asked: p.asked, slips: p.slips, idle: t - p.heard, miss: p.miss })) };
  }
  // Each private page gets its own token. The link for a phone works once, then changes.
  helper(key) { if (key !== undefined && key !== this.key) throw new Oops('That link was already used. Get a new one on the computer.', 403); const t = id(); this.key = id(); this.helpers.push(t); if (this.helpers.length > 4) this.helpers.shift(); this.hit(); return t; }
  // Kept on this computer, for the Past classes window.
  record() {
    return { when: Date.now(), title: this.title, mode: this.mode, students: this.ranked().map(p => ({ name: p.name, score: p.score, right: p.right, asked: p.asked })), asked: [...this.asked.values()] };
  }
  // Awards go to as many different students as possible, and skip the three already on the podium when they can.
  awards(list) {
    const given = new Set(list.slice(0, 3).map(p => p.id)), out = [];
    const give = (title, f, say, min = 1) => {
      const s = list.filter(p => f(p) >= min).sort((a, b) => f(b) - f(a)), p = s.find(x => !given.has(x.id)) ?? s[0];
      if (p) { given.add(p.id); out.push({ title, name: p.name, avatar: p.avatar, wear: p.wear, note: say(p) }); }
    };
    give('Longest streak', p => p.best, p => `${p.best} in a row`, 2);
    give('Sharpest answers', p => (p.asked >= 5 ? p.right / p.asked : 0), p => `${Math.round(p.right / p.asked * 100)}% right`, 0.01);
    give('Word master', p => p.words, p => `${p.words} word puzzles solved`);
    give('Garden hero', p => p.pops, p => `${p.pops} blots stopped`);
    give('Gold catcher', p => p.golds, p => `${p.golds} golden blots`, 2);
    give('Hardest worker', p => p.asked, p => `${p.asked} questions answered`);
    return out.slice(0, 5);
  }
}
Object.assign(Room.prototype, modes);
module.exports = { Room, Oops, ROUNDS, AVATARS, clean };
