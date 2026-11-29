// Fastest Top-10 Word Counter — make.fun bounty
// u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4
//
// Reads the case text from /input/<id>.in (the only file in /input) and writes
// the 10 most frequent words to /output/<id>.out, one `word count` line each:
// highest count first, ties broken by word in byte order.
//
// Speed design (every microsecond counts — grading is CPU time, net of the
// null entry, over repeated timed runs):
// - One latin1 decode of the whole input: bytes map 1:1 to code points, so a
//   byte >= 128 can never decode to an ASCII letter and every separator stays
//   a separator. Scanning the string with charCodeAt is faster than indexing
//   the Buffer, and slicing a word out of the string is a native copy.
// - Words are sliced, not built char by char, and toLowerCase runs only when
//   the word actually contained an uppercase letter (tracked during the scan).
// - Counting is a single Map<string, number>; the top 10 come from one linear
//   pass over the entries (no full sort — up to 250,000 distinct words).
// - Fully synchronous, no timers, no network, no randomness: two runs on the
//   same input write identical bytes.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inName = readdirSync('/input')[0];
const text = readFileSync('/input/' + inName).toString('latin1');
const counts = new Map<string, number>();
const n = text.length;
let start = -1;
let hasUpper = false;
for (let i = 0; i < n; i++) {
  const c = text.charCodeAt(i);
  if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) {
    if (start < 0) { start = i; hasUpper = false; }
    if (c <= 90) hasUpper = true;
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

// Top 10, kept sorted best-first: count descending, word ascending on ties.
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
writeFileSync('/output/' + inName.replace(/\.in$/, '.out'), out);
