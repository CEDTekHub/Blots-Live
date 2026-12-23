'use strict';
// Rules for the newer parts of a class game, added to Room: treasure map, relay, secret blot, the ghost class, student questions, the replay.
const crypto = require('crypto');
const any = a => a[crypto.randomInt(a.length)];
const some = (a, n) => { const b = [...a], out = []; while (b.length && out.length < n) out.push(b.splice(crypto.randomInt(b.length), 1)[0]); return out; };

/* per: right answers needed from each student. prize: points for everybody. */
const PATHS = {
  forest: { name: 'Sunny forest', about: 'Short and easy', per: 2, prize: 100 },
  cave: { name: 'Dark cave', about: 'More answers, more treasure', per: 3.5, prize: 300 },
  river: { name: 'Wild river', about: 'Word puzzles all the way', per: 1.5, prize: 200 },
  bridge: { name: 'Old bridge', about: 'A wrong answer is a step back', per: 2, prize: 200 },
};
const LEGS = 3, VOTE = 12, LEG = 45, REST = 4;
const CREWS = ['Foxes', 'Owls', 'Bears', 'Lions', 'Pandas', 'Tigers', 'Koalas', 'Otters', 'Rabbits', 'Dolphins', 'Penguins', 'Eagles', 'Turtles', 'Wolves', 'Zebras', 'Bees', 'Llamas', 'Parrots', 'Seals', 'Frogs'];
const TURN = 18, EACH = 2, MEDALS = [300, 200, 100];
const HATS = ['party', 'headphones', 'wizard', 'crown'];

module.exports = {
  here() { return [...this.players.values()].filter(p => p.online); },
  give(n, f = () => true) { for (const p of this.players.values()) if ((p.online || p.asked) && f(p)) p.score += n; },

  /* ---------- starting and ending ---------- */
  // Returns the length of the first part in seconds, or 0 when this round has no parts of its own.
  begin() {
    clearInterval(this.bt); this.quest = this.relay = this.spy = null; for (const p of this.players.values()) { p.vote = null; p.crew = null; p.spy = false; }
    if (this.round === 'map') { this.fork(0, []); return VOTE; }
    if (this.round === 'relay') { this.line0(); this.pulse(); }
    if (this.round === 'spy') return this.hide();
    return 0;
  },
  pulse() { clearInterval(this.bt); if (this.relay || this.spy) this.bt = setInterval(() => this.beat(), 1000).unref(); },
  beat() { if (this.phase !== 'play') return; if (this.relay) this.relayBeat(); else if (this.spy?.mode === 'play') this.clueBeat(); },
  // The clock ran out: go to the next part, or end the round.
  over() { if (this.phase !== 'play') return; if (this.quest) return this.questOut(); if (this.spy) return this.spyOut(); this.stopRound(); },
  vote(token, v) {
    const p = this.player(token); if (this.phase !== 'play') return; const q = this.quest, s = this.spy;
    if (q?.mode === 'vote' && q.paths.includes(v)) p.vote = v;
    else if (s?.mode === 'vote' && v !== p.id && [...this.players.values()].some(x => x.id === v)) p.vote = v;
    else return;
    p.heard = Date.now(); if (this.here().every(x => x.vote)) this.wait(1200, () => this.over());
    this.hit();
  },
  // Called for every answer that counts.
  advance(p, right) {
    if (this.quest) this.walk(right); if (this.relay) this.run(p, right); if (this.spy?.mode === 'play' && right) this.glow(p);
  },

  /* ---------- treasure map ---------- */
  fork(leg, log) { for (const p of this.players.values()) p.vote = null; this.quest = { leg, mode: 'vote', paths: some(Object.keys(PATHS), 2), path: null, n: 0, need: 0, log }; },
  walk(right) {
    const q = this.quest; if (q.mode !== 'go') return;
    if (right) q.n++; else if (q.path === 'bridge') q.n = Math.max(0, q.n - 1);
    if (q.n >= q.need) this.arrive(true);
  },
  arrive(ok) { const q = this.quest; q.mode = ok ? 'won' : 'lost'; q.log.push({ k: q.path, ok }); if (ok) this.give(PATHS[q.path].prize); this.wait(REST * 1000, () => this.over()); },
  questOut() {
    const q = this.quest;
    if (q.mode === 'vote') {
      const n = q.paths.map(k => [...this.players.values()].filter(p => p.vote === k).length), top = Math.max(...n);
      q.path = any(q.paths.filter((k, i) => n[i] === top)); q.mode = 'go'; q.n = 0; q.need = Math.max(3, Math.ceil(Math.max(1, this.here().length) * PATHS[q.path].per * this.length)); this.wait(LEG * 1000 * this.length, () => this.over());
    } else if (q.mode === 'go') this.arrive(false);
    else if (q.leg + 1 < LEGS) { this.fork(q.leg + 1, q.log); this.wait(VOTE * 1000, () => this.over()); }
    else if (q.mode !== 'done') { q.mode = 'done'; const got = q.log.filter(x => x.ok).length; if (got === LEGS) this.give(300); if (got) this.mark({ k: 'map', title: 'Treasure found', note: got === LEGS ? 'All three paths finished' : `${got} of ${LEGS} paths finished` }); this.wait(6000, () => this.over()); }
    else return this.stopRound();
    this.hit();
  },
  questView() {
    const q = this.quest; if (!q) return null; const all = [...this.players.values()], one = k => ({ k, name: PATHS[k].name, about: PATHS[k].about, prize: PATHS[k].prize });
    return { leg: q.leg, of: LEGS, mode: q.mode, paths: q.paths.map(k => ({ ...one(k), votes: all.filter(p => p.vote === k).length })), path: q.path && one(q.path), n: q.n, need: q.need, log: q.log };
  },

  /* ---------- relay: small groups, one runner at a time ---------- */
  line0() {
    const all = some([...this.players.values()], 99), n = Math.max(1, Math.min(CREWS.length, all.length < 6 ? Math.ceil(all.length / 3) : Math.floor(all.length / 3)));
    this.relay = { goal: Math.max(4, Math.round(12 * this.length)), done: 0, crews: some(CREWS, n).map(name => ({ name, ids: [], turn: 0, left: EACH, t: TURN, steps: 0, place: 0 })) };
    all.forEach((p, i) => { p.crew = i % n; this.relay.crews[i % n].ids.push(p.id); });
    for (const c of this.relay.crews) this.pass(c, -1);
  },
  lateRunner(p) { const c = [...this.relay.crews].sort((a, b) => a.ids.length - b.ids.length)[0]; p.crew = this.relay.crews.indexOf(c); c.ids.push(p.id); },
  who(id) { for (const p of this.players.values()) if (p.id === id) return p; return null; },
  runner(p) { const c = this.relay?.crews[p.crew]; return !c || c.place > 0 || c.ids[c.turn] === p.id; },
  pass(c, from = c.turn) { for (let i = 1; i <= c.ids.length; i++) { const j = (from + i) % c.ids.length; if (this.who(c.ids[j])?.online) { c.turn = j; break; } if (from < 0) c.turn = 0; } c.left = EACH; c.t = TURN; },
  run(p, right) {
    const r = this.relay, c = r.crews[p.crew]; if (!c || c.place) return;
    if (right) c.steps++;
    if (c.steps >= r.goal) { c.place = ++r.done; const n = MEDALS[c.place - 1] ?? 50; this.give(n, x => x.crew === p.crew); if (c.place === 1) this.mark({ k: 'relay', title: 'Relay winners', name: c.name, p, note: c.ids.map(i => this.who(i)?.name).filter(Boolean).join(', ') }); if (r.crews.every(x => x.place)) this.wait(4000, () => this.over()); return; }
    if (--c.left <= 0) this.pass(c);
  },
  relayBeat() { let moved = false; for (const c of this.relay.crews) if (!c.place && c.ids.length > 1) { const off = !this.who(c.ids[c.turn])?.online; if (--c.t <= 0 || off) { this.pass(c); moved = true; } } for (const p of this.players.values()) if (!this.runner(p)) p.heard = Date.now(); if (moved) this.hit(); },
  // Groups still running when time is up share the medals that are left.
  relayEnd() { const r = this.relay; for (const c of r.crews.filter(c => !c.place && c.steps).sort((a, b) => b.steps - a.steps)) { c.place = ++r.done; const n = MEDALS[c.place - 1]; if (n) this.give(n, x => c.ids.includes(x.id)); } },
  relayView() { const r = this.relay; return r && { goal: r.goal, crews: r.crews.map(c => { const face = i => { const p = this.who(c.ids[i]); return p && { id: p.id, name: p.name, avatar: p.avatar, wear: p.wear }; }, now = face(c.turn); let next = null; for (let i = 1; i < c.ids.length && !next; i++) { const f = face((c.turn + i) % c.ids.length); if (f && this.who(f.id).online) next = f.id; } return { name: c.name, steps: c.steps, place: c.place, size: c.ids.length, t: c.t, now, next }; }) }; },

  /* ---------- the secret blot ---------- */
  hide() {
    const here = this.here(); if (here.length < 3) return 0; // too few students to keep a secret: a normal round
    const n = here.length < 14 ? 1 : here.length < 28 ? 2 : 3; for (const p of some(here, n)) p.spy = true;
    this.spy = { mode: 'play', n: 0, max: Math.max(6, Math.round(here.length * 4 * this.length)), took: 0, hidden: n, clues: [], t: 0, full: false }; this.pulse(); return 100 * this.length;
  },
  glow(p) { const s = this.spy; if (p.spy) { const k = Math.min(2, s.n); s.n -= k; s.took += k; } else s.n = Math.min(s.max, s.n + 1); if (s.n >= s.max && !s.full) { s.full = true; this.give(200, x => !x.spy); } },
  clueBeat() { const s = this.spy; if (++s.t % 22 || s.clues.length > 3) return; const c = this.clue(); if (c) { s.clues.push(c); this.hit(); } },
  clue() {
    const spies = [...this.players.values()].filter(p => p.spy); if (!spies.length) return null; const p = any(spies), list = this.ranked(), w = spies.length > 1 ? 'One secret blot' : 'The secret blot', L = [];
    const c = [...p.name][0].toUpperCase(); if (/[A-Z]/.test(c)) L.push(`${w} has a name that starts with ${c < 'N' ? 'A to M' : 'N to Z'}`);
    L.push(`${w} has ${[...p.name].length > 4 ? 'more than 4' : '4 or fewer'} letters in the nickname`, `${w} is in the ${list.indexOf(p) < list.length / 2 ? 'top' : 'bottom'} half of the ranking`, !p.wear ? `${w} has no outfit on` : HATS.includes(p.wear) ? `${w} has something on the head` : `${w} is wearing something special`);
    const other = [...new Set([...this.players.values()].filter(x => !x.spy).map(x => x.avatar))].filter(a => !spies.some(x => x.avatar === a)); if (other.length > 1) L.push({ not: any(other) });
    return any(L.filter(x => !this.spy.clues.some(y => JSON.stringify(y) === JSON.stringify(x)))) ?? null;
  },
  spyOut() {
    const s = this.spy;
    if (s.mode === 'play') { s.mode = 'vote'; for (const p of this.players.values()) p.vote = null; this.wait(25000, () => this.over()); }
    else if (s.mode === 'vote') {
      s.mode = 'show'; const all = [...this.players.values()], spies = all.filter(p => p.spy), n = new Map(); for (const p of all) if (p.vote) n.set(p.vote, (n.get(p.vote) || 0) + 1);
      const top = Math.max(0, ...n.values()); s.right = 0; for (const p of all) if (!p.spy && spies.some(x => x.id === p.vote)) { p.score += 200; s.right++; }
      s.votes = [...n.values()].reduce((a, b) => a + b, 0); s.found = spies.map(p => { const ok = top > 0 && n.get(p.id) === top; if (!ok) p.score += 300; return { name: p.name, avatar: p.avatar, wear: p.wear, ok }; }); s.caught = s.found.some(x => x.ok);
      if (spies[0]) this.mark({ k: 'spy', title: s.caught ? 'Secret blot found' : 'The perfect secret', p: spies[0], note: s.caught ? `${s.right} student${s.right === 1 ? '' : 's'} guessed it` : 'Nobody was sure' });
      this.wait(9000, () => this.over());
    } else return this.stopRound();
    this.hit();
  },
  spyView() { const s = this.spy; return s && { mode: s.mode, n: s.n, max: s.max, took: s.took, hidden: s.hidden, full: s.full, clues: s.clues, voted: s.mode === 'vote' ? [...this.players.values()].filter(p => p.vote).length : undefined, ...(s.mode === 'show' ? { found: s.found, caught: s.caught, right: s.right, votes: s.votes } : {}) }; },

  /* ---------- the ghost class: another class's game, replayed as an average per student ---------- */
  us() { const a = [...this.players.values()].filter(p => p.online || p.asked); return a.length ? Math.round(a.reduce((n, p) => n + p.score, 0) / a.length) : 0; },
  spent() { return this.phase === 'paused' ? this.held - this.began : Date.now() - this.began; },
  sample(end) { if (this.mode !== 'live' || this.at < 0) return; const L = this.trail[this.at] ??= [], t = end ? 1e9 : this.spent(); if (!end && L.length && t - L.at(-1)[0] < 3000) return; if (L.at(-1)?.[0] === 1e9) L.pop(); L.push([t, this.us()]); },
  versus() {
    const g = this.ghost; if (!g || this.mode !== 'live') return null; let them = 0;
    for (let i = 0; i <= Math.min(this.at, g.trail.length - 1); i++) { const L = g.trail[i] || [], now = i === this.at && ['play', 'paused', 'ready'].includes(this.phase), t = !now ? Infinity : this.phase === 'ready' ? -1 : this.spent(); for (const [at, n] of L) if (at <= t) them = n; }
    return { name: g.name, us: this.us(), them };
  },

  /* ---------- questions written by students ---------- */
  propose(token, b, clean, Oops) {
    const p = this.player(token), one = (v, n) => clean(String(v ?? '').replace(/[|\t\n]/g, ' '), n).replace(/^(pic|snd|spell|order|steps|match|gap|mistake|sort|tap|label|why)\s*:\s*/i, '');
    if (!this.opt.asks || this.maths) throw new Oops('Your teacher has turned this off.');
    const q = one(b.q, 140), a = one(b.a, 60), w = [...new Set((Array.isArray(b.w) ? b.w : []).slice(0, 3).map(x => one(x, 60)))].filter(x => x && x.toLowerCase() !== a.toLowerCase());
    if (q.length < 3 || !a) throw new Oops('Write a question and the right answer.'); if (!w.length) throw new Oops('Add at least one wrong answer.');
    if (this.asks.filter(x => x.by === p.id && x.s === 'wait').length > 1) throw new Oops('Your teacher is still reading your questions.'); if (this.asks.length > 150) throw new Oops('The class has enough questions for today.');
    if (this.text.includes(q)) throw new Oops('That question is already in the game.');
    this.asks.push({ id: crypto.randomBytes(6).toString('hex'), by: p.id, name: p.name, q, a, w, s: 'wait' }); this.hit();
  },
  approve(id, ok) {
    const x = this.asks.find(x => x.id === id && x.s === 'wait'); if (!x) return false; x.s = ok ? 'ok' : 'no';
    if (ok) { this.text += '\n' + [x.q, x.a, ...x.w].join(' | '); this._hay = null; this.ver++; this.by[x.q + '|' + x.a] = x.name; const p = this.who(x.by); if (p) p.score += 200; }
    this.hit(); return ok;
  },

  /* ---------- the best moments, shown before the podium ---------- */
  mark(m) { const { p, ...rest } = m; this.moments.push({ ...rest, ...(p ? { name: m.name ?? p.name, avatar: p.avatar, wear: p.wear } : {}), round: this.round ?? 'warm' }); },
  climbs() { this.ranked().forEach((p, i) => { const up = p.was ? p.was - (i + 1) : 0; if (up > (this.climb?.up ?? 1)) this.climb = { up, id: p.id, to: i + 1, round: this.round }; }); },
  replay() {
    if (!this.opt.replay) return []; const list = this.ranked(), out = [], best = [...list].sort((a, b) => b.best - a.best)[0], c = this.climb && this.who(this.climb.id), last = k => this.moments.filter(m => m.k === k).at(-1);
    if (best?.best > 3) out.push({ k: 'streak', title: 'Longest streak', name: best.name, avatar: best.avatar, wear: best.wear, note: `${best.best} right answers in a row`, round: 'warm' });
    if (c) out.push({ k: 'climb', title: 'Biggest comeback', name: c.name, avatar: c.avatar, wear: c.wear, note: `Up ${this.climb.up} places in one round`, round: this.climb.round });
    for (const k of ['last', 'relay', 'spy', 'map', 'super', 'boss']) { const m = last(k); if (m) out.push(m); }
    // The streak and the comeback always stay. The final hit on the boss comes last.
    while (out.length > 5) out.splice(2, 1);
    return out;
  },
};
module.exports.PATHS = PATHS;
