// ScanIndex Top-10: fastest top-10 word frequency in Node.
//
// Reads UTF-8 ASCII text (lowercase words a-z separated by whitespace)
// from /input/<id>.in and writes the top 10 '<word> <count>' lines to
// /output/<id>.out, count descending then word ascending. With no
// /input file it falls back to stdin/stdout, which is how the public
// sample check runs it.
//
// Measured on a 4 MB Zipf-shaped corpus, the obvious approaches lose:
// split(/\s+/) + Map ~290 ms, match(/[a-z]+/g) + Map ~190 ms, a
// hand-rolled open-addressing hash table over the raw Buffer ~200 ms
// (per-byte JS loops and probe compares cost more than V8's string
// hashing saves). What wins (~112 ms) is decoding once to a latin1
// string, scanning it with charCodeAt to find word spans without any
// regex, and counting through a Map from word to a small integer
// index into parallel words[]/counts[] arrays -- the Map stores one
// number per distinct word, repeats are one probe and one array
// increment, and no [word, count] pair objects are ever allocated.
//
// Selecting the top 10 never sorts every distinct word: the counts are
// copied into a Uint32Array and sorted numerically (native, fast) to
// find the 10th-place count; words above it (at most nine) sort by
// count then word, and words tied at it contribute only the
// lexicographically smallest few, kept by a single pass against the
// current worst keeper. That keeps the exact count-desc/word-asc
// order even when half the vocabulary ties at count 1.

import fs from 'node:fs';

function top10(buf) {
  const s = buf.toString('latin1');
  const n = s.length;
  const index = new Map();
  const words = [];
  const counts = [];
  // One-word cache: natural text repeats the previous word often
  // enough that skipping the Map probe for it pays (~10% measured).
  let lastWord = '';
  let lastIdx = -1;
  let i = 0;
  while (i < n) {
    let c = s.charCodeAt(i);
    if (c < 97 || c > 122) {
      i++;
      continue;
    }
    const start = i;
    i++;
    while (i < n) {
      c = s.charCodeAt(i);
      if (c < 97 || c > 122) break;
      i++;
    }
    const word = s.slice(start, i);
    if (word === lastWord) {
      counts[lastIdx]++;
      continue;
    }
    const idx = index.get(word);
    if (idx === undefined) {
      lastIdx = words.length;
      index.set(word, lastIdx);
      words.push(word);
      counts.push(1);
    } else {
      lastIdx = idx;
      counts[idx]++;
    }
    lastWord = word;
  }

  const distinct = words.length;
  if (distinct === 0) return '';

  const wordCmp = (a, b) => (words[a] < words[b] ? -1 : words[a] > words[b] ? 1 : 0);
  let chosen;
  if (distinct <= 10) {
    chosen = words.map((_, k) => k);
    chosen.sort((a, b) => counts[b] - counts[a] || wordCmp(a, b));
  } else {
    const sortedCounts = Uint32Array.from(counts);
    sortedCounts.sort();
    const threshold = sortedCounts[distinct - 10];
    const above = [];
    const tied = [];
    for (let k = 0; k < distinct; k++) {
      if (counts[k] > threshold) above.push(k);
      else if (counts[k] === threshold) tied.push(k);
    }
    above.sort((a, b) => counts[b] - counts[a] || wordCmp(a, b));
    const need = 10 - above.length;
    // Keep only the `need` lexicographically smallest tied words.
    const keep = [];
    for (const k of tied) {
      if (keep.length < need) {
        keep.push(k);
        if (keep.length === need) keep.sort(wordCmp);
      } else if (wordCmp(k, keep[need - 1]) < 0) {
        keep[need - 1] = k;
        keep.sort(wordCmp);
      }
    }
    keep.sort(wordCmp);
    chosen = above.concat(keep);
  }

  let out = '';
  for (const k of chosen) {
    out += words[k];
    out += ' ';
    out += counts[k];
    out += '\n';
  }
  return out;
}

function main() {
  let names = [];
  try {
    names = fs.readdirSync('/input').filter((name) => name.endsWith('.in')).sort();
  } catch {
    names = [];
  }
  if (names.length > 0) {
    const data = fs.readFileSync('/input/' + names[0]);
    const result = top10(data);
    fs.mkdirSync('/output', { recursive: true });
    fs.writeFileSync('/output/' + names[0].slice(0, -3) + '.out', result);
    return;
  }
  const data = fs.readFileSync(0);
  if (data.length > 0) process.stdout.write(top10(data));
}

main();
