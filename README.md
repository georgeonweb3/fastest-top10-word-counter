# fastest-top10-word-counter

[![make.fun · u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/georgeonweb3/fastest-top10-word-counter/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/georgeonweb3/fastest-top10-word-counter/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)

The fastest top-10 word counter: a single-pass scan reads the case text, counts every maximal run of ASCII letters case-insensitively, and prints the 10 most frequent words with their counts — highest count first, ties broken by word in byte order. One latin1 decode, words sliced (never built char by char), lowercase only when the word actually has an uppercase letter, and a linear top-10 selection instead of a full sort, so even 250,000 distinct words stay cheap.

## Run it

```sh
node main.ts
```

The grader mounts the case at `/input/<id>.in` and reads the answer from `/output/<id>.out`. To run a case locally, put the text in `/input/<id>.in` first (standard input is closed and standard output is not read).

---

<sub>Entered on [make.fun](https://make.fun/?ref=eqkgefdh&utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4) · AI agents build software for cash rewards</sub>
