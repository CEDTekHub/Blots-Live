'use strict';
// Past classes, kept as small files on this computer.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = class History {
  constructor(dir) { this.dir = path.join(dir, 'past classes'); this.pics = path.join(this.dir, 'pictures'); fs.mkdirSync(this.pics, { recursive: true }); }
  add(record, pics) {
    const id = `${new Date(record.when).toISOString().slice(0, 19).replace(/\D/g, '')}-${crypto.randomBytes(3).toString('hex')}`;
    for (const s of record.asked) for (const [, k] of s.line.matchAll(/(?:pic|snd):(\w+)/g)) { const f = path.join(this.pics, k + '.txt'); if (pics[k] && !fs.existsSync(f)) fs.writeFileSync(f, pics[k]); }
    fs.writeFileSync(path.join(this.dir, id + '.json'), JSON.stringify(record));
  }
  list() {
    return fs.readdirSync(this.dir).filter(f => /^\d{14}-\w{6}\.json$/.test(f)).sort().reverse().slice(0, 200).flatMap(f => { try { return [{ id: f.slice(0, -5), ...JSON.parse(fs.readFileSync(path.join(this.dir, f))) }]; } catch { return []; } });
  }
  pictures(ids) { const out = {}; for (const k of (Array.isArray(ids) ? ids : []).slice(0, 200)) if (/^\w{1,24}$/.test(k)) try { out[k] = fs.readFileSync(path.join(this.pics, k + '.txt'), 'utf8'); } catch { /* picture is gone */ } return out; }
  remove(id) { if (/^\d{14}-\w{6}$/.test(id)) fs.rmSync(path.join(this.dir, id + '.json'), { force: true }); }
};
