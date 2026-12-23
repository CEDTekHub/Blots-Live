'use strict';
// One small file for each class the teacher makes: its garden, the questions to review, and past games to play against.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const AREAS = ['warm', 'speed', 'tug', 'words', 'last', 'boss', 'final'], ROOM = 24; // plants that fit in one part of the garden
const DAY = 864e5, WAIT = [0, 1, 3, 7, 14, 30]; // days until a missed question comes back, longer each time it goes well
const TAG = /^\s*(spell|order|steps|match|gap|mistake|sort|tap|label)\s*:/i;
const split = l => l.split(/\||\t/).map(s => s.trim()).filter(Boolean);

module.exports = class Classes {
  constructor(dir) { this.dir = path.join(dir, 'classes'); fs.mkdirSync(this.dir, { recursive: true }); }
  file(id) { return /^[a-f0-9]{12}$/.test(id) ? path.join(this.dir, id + '.json') : null; }
  get(id) { const f = this.file(String(id)); if (!f) return null; try { return JSON.parse(fs.readFileSync(f)); } catch { return null; } }
  put(c) { const f = this.file(c.id); fs.writeFileSync(f + '.new', JSON.stringify(c)); fs.renameSync(f + '.new', f); }
  all() { return fs.readdirSync(this.dir).filter(f => /^[a-f0-9]{12}\.json$/.test(f)).map(f => this.get(f.slice(0, -5))).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); }
  add(name) { const c = { id: crypto.randomBytes(6).toString('hex'), name, made: Date.now(), games: [], plants: [], trophies: [], cards: [] }; this.put(c); return c.id; }
  remove(id) { const f = this.file(String(id)); if (f) fs.rmSync(f, { force: true }); }
  list(now = Date.now()) {
    return this.all().map(c => ({ id: c.id, name: c.name, games: c.games.length, plants: c.plants.length, areas: this.areas(c), due: this.ready(c, now).length, learning: c.cards.length,
      ghosts: c.games.filter(g => g.trail?.length).map(g => ({ when: g.when, title: g.title, score: g.score, rounds: g.rounds })).reverse().slice(0, 12) }));
  }
  areas(c) { return Math.min(AREAS.length, 1 + Math.floor(c.plants.length / ROOM)); }
  garden(id) { const c = this.get(id); return c && { id: c.id, name: c.name, plants: c.plants, trophies: c.trophies, areas: this.areas(c), room: ROOM, games: c.games.map(({ trail, ...g }) => g), learning: c.cards.length }; }

  /* smart review */
  ready(c, now) { return c.cards.filter(x => x.due <= now).sort((a, b) => a.due - b.due); }
  // Up to eight questions that are due, but never more than a third of a small set.
  review(id, text, now = Date.now()) {
    const c = this.get(id); if (!c) return { due: [], lines: [] };
    const size = text.split('\n').filter(l => l.trim()).length, due = this.ready(c, now).slice(0, Math.max(2, Math.min(8, Math.ceil(size / 3)))), lines = [];
    for (const x of due) if (!text.includes(x.line) && !lines.includes(x.line)) lines.push(x.line);
    return { due: due.map(x => ({ q: x.q, a: x.a })), lines };
  }
  ghost(id, when) { const c = this.get(id), g = c?.games.find(g => g.when === when && g.trail?.length); return g ? { name: c.name, title: g.title, trail: g.trail, rounds: g.rounds, length: g.length } : null; }
  // A flashcard has no wrong answers of its own, so it borrows some before it is kept.
  whole(line, text) {
    if (TAG.test(line)) return line; const f = split(line), y = f.slice(2).find(x => /^why:/i.test(x)), w = f.slice(2).filter(x => x !== y); if (w.length || f.length < 2) return w.length ? line : null;
    const others = [...new Set(text.split('\n').filter(l => !TAG.test(l)).map(l => split(l)[1]).filter(a => a && a !== f[1]))].slice(0, 40), out = []; while (others.length && out.length < 3) out.push(others.splice(crypto.randomInt(others.length), 1)[0]);
    return out.length ? [f[0], f[1], ...out, y].filter(Boolean).join(' | ') : null;
  }

  /* after a game: remember what was missed, and let the garden grow. ended: the class reached the podium */
  commit(r, ended, now = Date.now()) {
    const c = this.get(r.cls); if (!c || !r.asked.size) return null; let mastered = 0;
    if (!r.maths) for (const s of r.asked.values()) {
      const good = s.right / s.of >= 0.75, i = c.cards.findIndex(x => x.q === s.q && x.a === s.a), x = c.cards[i];
      if (!good) { const line = x?.line ?? this.whole(s.line, r.text); if (!line) continue; if (x) { x.box = 1; x.due = now + DAY * WAIT[1] / 2; } else c.cards.push({ q: s.q, a: s.a, line, box: 1, due: now + DAY * WAIT[1] / 2 }); }
      else if (x && x.due <= now) { if (++x.box >= WAIT.length) { c.cards.splice(i, 1); mastered++; } else x.due = now + DAY * WAIT[x.box] - DAY / 2; }
    }
    c.cards = c.cards.slice(-300);
    if (!ended) { this.put(c); return null; }
    /* four to ten new plants, one of them for a beaten boss; students with the fewest plants go first */
    const all = [...r.asked.values()], of = all.reduce((n, s) => n + s.of, 0), right = all.reduce((n, s) => n + s.right, 0), beat = r.moments.some(m => m.k === 'boss'), before = this.areas(c);
    const has = name => c.plants.filter(p => p.name.toLowerCase() === name.toLowerCase()).length, kids = [...r.players.values()].filter(p => p.right).map(p => ({ p, n: has(p.name) })).sort((a, b) => a.n - b.n || b.p.right - a.p.right);
    const many = Math.min(AREAS.length * ROOM - c.plants.length, 4 + Math.round(right / of * 5) + (beat ? 1 : 0)), fresh = kids.length ? Array.from({ length: Math.max(0, many) }, (_, i) => { const { p } = kids[i % kids.length]; return { k: p.avatar, wear: p.wear || '', name: p.name, when: now }; }) : [];
    c.plants.push(...fresh);
    const v = r.versus(), mean = r.us(); r.trail = Array.from(r.trail, L => L || []);
    c.games.push({ when: now, title: r.title, mode: r.mode, score: mean, right, asked: of, students: r.players.size, rounds: r.rounds, length: r.length, ...(r.mode === 'live' && r.trail.length === r.rounds.length ? { trail: r.trail } : {}) });
    for (const g of c.games.slice(0, -12)) delete g.trail;
    const cups = [], cup = (k, title) => { if (!c.trophies.some(t => t.k === k)) cups.push({ k, title, when: now }); };
    cup('first', 'First game'); for (const n of [5, 10, 20, 30, 40]) if (c.games.length >= n) cup('games' + n, `${n} games played`);
    if (beat) cup('boss', 'Boss beaten'); if (of >= 20 && right / of >= 0.9) cup('sharp', '90% right in one game'); if (v && v.us > v.them) cup('ghost', `Won against ${v.name}`); if (r.moments.some(m => m.k === 'map' && /^All/.test(m.note))) cup('map', 'Treasure found'); if (mastered) cup('review', 'A hard question mastered');
    const after = this.areas(c); for (let i = before; i < after; i++) cup('area' + i, `Garden part ${i + 1} opened`);
    c.trophies.push(...cups); this.put(c);
    return { name: c.name, plants: fresh.length, cups: cups.map(t => t.title), opened: after > before, beat: v ? v.us > v.them : null };
  }
};
module.exports.AREAS = AREAS;
