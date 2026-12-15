# u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) [![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/shangenb666/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) [![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/shangenb666/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

## ScanIndex Top-10

Top-10 word frequency for lowercase ASCII text, in Node with no
dependencies. `main.ts` (plain JavaScript; `main.mjs` is a one-line
shim for the brief's sample check) reads `/input/<id>.in` and writes
`<word> <count>` lines to `/output/<id>.out`, count descending then
word ascending, fewer than ten lines when fewer distinct words exist.
With no `/input` file it reads stdin and writes stdout.

The counting loop was chosen by measurement on a 4 MB Zipf-shaped
corpus: `split(/\s+/)` + Map ≈ 290 ms, `match(/[a-z]+/g)` + Map
≈ 190 ms, a hand-rolled open-addressing hash table over the raw
Buffer ≈ 200 ms — and the winner at ≈ 107 ms is decoding once to a
latin1 string, scanning word spans with `charCodeAt` (no regex),
counting through a Map from word to an index into parallel
`words[]`/`counts[]` arrays, with a one-word cache that skips the Map
probe when the previous word repeats.

Selection never sorts the whole vocabulary: counts are copied to a
`Uint32Array` and sorted numerically to find the 10th-place count;
words above it sort by count then word, and words tied at it
contribute only the lexicographically smallest few, so the exact
tie-break holds even when half the vocabulary ties at count 1.

Verified against a naive reference on 67 corpora (empty, single word,
tie-heavy, 60k-word random, 5k distinct) plus the public sample.

## Run it

```sh
node main.mjs < sample.txt
```

The public sample prints `alpha 3`, `beta 3`, `delta 1`, `gamma 1`.
In grading the same program reads `/input/<id>.in` and writes
`/output/<id>.out` instead; no flags or environment are involved.

MIT licensed — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
