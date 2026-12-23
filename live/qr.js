'use strict';
// Minimal QR encoder: byte mode, versions 3 to 5, error level L, mask 0. Join links fit the smallest (53 bytes);
// remote and homework links need the bigger ones (up to 106 bytes).
const VERSIONS = [{ SIZE: 29, DATA: 55, ECC: 15 }, { SIZE: 33, DATA: 80, ECC: 20 }, { SIZE: 37, DATA: 108, ECC: 26 }];

const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function ecc(data, ECC) {
  let gen = [1];
  for (let i = 0; i < ECC; i++) {
    const next = Array(gen.length + 1).fill(0);
    gen.forEach((c, j) => { next[j] ^= c; next[j + 1] ^= mul(c, EXP[i]); });
    gen = next;
  }
  const rem = [...data, ...Array(ECC).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const f = rem[i];
    if (f) gen.forEach((c, j) => { rem[i + j] ^= mul(c, f); });
  }
  return rem.slice(data.length);
}

function qr(text) {
  const bytes = [...Buffer.from(text)];
  const version = VERSIONS.find(v => bytes.length <= v.DATA - 2);
  if (!version) return null;
  const { SIZE, DATA, ECC } = version;
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map(b => b.toString(2).padStart(8, '0')).join('') + '0000';
  const data = bits.match(/.{8}/g).map(b => parseInt(b, 2));
  for (let pad = 0xec; data.length < DATA; pad ^= 0xec ^ 0x11) data.push(pad);
  bits = [...data, ...ecc(data, ECC)].map(b => b.toString(2).padStart(8, '0')).join('');

  const m = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  const square = (cx, cy, r, dark) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (m[cy + y]?.[cx + x] !== undefined) m[cy + y][cx + x] = dark(Math.max(Math.abs(x), Math.abs(y)));
  };
  for (const [x, y] of [[3, 3], [SIZE - 4, 3], [3, SIZE - 4]]) square(x, y, 4, d => d !== 2 && d !== 4);
  square(SIZE - 7, SIZE - 7, 2, d => d !== 1);
  for (let i = 8; i < SIZE - 8; i++) m[6][i] = m[i][6] = i % 2 === 0;

  const fmt = [...'111011111000100'].map(b => b === '1');
  for (let i = 0; i < 15; i++) {
    const a = i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8];
    m[a[0]][a[1]] = fmt[i];
    const b = i < 7 ? [SIZE - 1 - i, 8] : [8, SIZE - 15 + i];
    m[b[0]][b[1]] = fmt[i];
  }
  m[SIZE - 8][8] = true;

  let n = 0, up = true;
  for (let right = SIZE - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let k = 0; k < SIZE; k++) {
      const y = up ? SIZE - 1 - k : k;
      for (const x of [right, right - 1]) if (m[y][x] === null) m[y][x] = (bits[n++] === '1') !== ((x + y) % 2 === 0);
    }
    up = !up;
  }
  return m.map(row => row.map(v => (v ? '1' : '0')).join(''));
}
module.exports = { qr };
