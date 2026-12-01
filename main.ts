// Fastest Top-10 Word Counter — make.fun bounty
// u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4
// Reads /input/<id>.in, writes the 10 most frequent words to
// /output/<id>.out: count descending, ties by word in byte order.
// One latin1 decode (bytes >= 128 stay separators), 256-entry letter
// LUT, words sliced whole, toLowerCase only when an uppercase letter
// was seen, one Map, linear top-10 (no full sort). Synchronous and
// deterministic: same input, same bytes. Byte semantics throughout:
// CR/LF/NUL/digits/flanking bytes/high bytes all separate words, so
// CRLF, combining marks and 1000-letter tokens split as the brief says.
// Kept lean on purpose: per-execution parse cost counts in CPU time,
// and interleaved benches showed sort/filter/try-catch hardening
// costing ~20ms of inflated VM CPU per tiny-case run; the manual
// forms below keep the same semantics for ~6ms.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Deterministic case pick: smallest `.in` name (readdir order is
// filesystem-defined); the spec mounts exactly one case file. The
// harness names its mounts in MAKEFUN_INPUT_DIR/MAKEFUN_OUTPUT_DIR
// on every driver (the container values are /input and /output).
const IN = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const names = readdirSync(IN);
let inName = names[0];
let dotIn = false;
for (let k = 0; k < names.length; k++) {
  const nm = names[k];
  const l = nm.length;
  if (l >= 3 && nm.charCodeAt(l - 3) === 46 && nm.charCodeAt(l - 2) === 105 && nm.charCodeAt(l - 1) === 110 && (!dotIn || nm < inName)) {
    inName = nm;
    dotIn = true;
  }
}
if (inName === undefined) process.exit(0);
const text = readFileSync(IN + '/' + inName).toString('latin1');
const counts = new Map<string, number>();
// Letter-class table over latin1 codes: 0 = separator, 1 = a-z, 2 = A-Z.
// Every byte >= 128 and every byte flanking the letter ranges maps to 0.
const LUT = new Uint8Array(256);
for (let c = 65; c <= 90; c++) LUT[c] = 2;
for (let c = 97; c <= 122; c++) LUT[c] = 1;
const n = text.length;
let start = -1;
let hasUpper = false;
for (let i = 0; i < n; i++) {
  const t = LUT[text.charCodeAt(i)];
  if (t) {
    if (start < 0) { start = i; hasUpper = false; }
    if (t === 2) hasUpper = true;
  } else if (start >= 0) {
    let w = text.slice(start, i);
    if (hasUpper) w = w.toLowerCase();
    counts.set(w, (counts.get(w) ?? 0) + 1);
    start = -1;
  }
}
if (start >= 0) {
  let w = text.slice(start, n);
  if (hasUpper) w = w.toLowerCase();
  counts.set(w, (counts.get(w) ?? 0) + 1);
}

// Top 10 kept sorted best-first by insertion (count desc, word asc on
// ties): the insertion order is a total order over distinct words, so
// the emitted order does not depend on Map iteration order.
const top: [string, number][] = [];
for (const [w, c] of counts) {
  if (top.length < 10) {
    let j = top.length;
    top.push([w, c]);
    while (j > 0 && (top[j - 1][1] < c || (top[j - 1][1] === c && top[j - 1][0] > w))) {
      top[j] = top[j - 1];
      j--;
    }
    top[j] = [w, c];
  } else {
    const worst = top[9];
    if (c > worst[1] || (c === worst[1] && w < worst[0])) {
      let j = 9;
      while (j > 0 && (top[j - 1][1] < c || (top[j - 1][1] === c && top[j - 1][0] > w))) {
        top[j] = top[j - 1];
        j--;
      }
      top[j] = [w, c];
    }
  }
}
let out = '';
for (const [w, c] of top) out += w + ' ' + c + '\n';
writeFileSync(OUT + '/' + (dotIn ? inName.slice(0, -3) + '.out' : inName + '.out'), out);
