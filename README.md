# Last-Line Deduper

[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) [![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/15315980484c-lgtm/last-line-deduper-makefun/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) [![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/15315980484c-lgtm/last-line-deduper-makefun/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

Keeps exactly one copy of every distinct line of a text file — the copy
at the line's **last** occurrence — written in the order of those last
occurrences. Comparison is byte-exact: no trimming, no case-folding, LF
is the only line separator, and a byte-order mark is preserved.

The program walks the input buffer backwards line by line, hashing each
line's bytes during that same scan. An open-addressing hash table
remembers lines already seen further down the file; table candidates
are always confirmed by an exact byte-for-byte comparison, so hash
collisions can only cost time, never correctness. A final forward pass
compacts the kept lines together in place. Node.js 22 built-ins only,
no dependencies.

## Run

Grader mode (no arguments): reads the only file `/input/<id>.in`
(or `$MAKEFUN_INPUT_DIR/<id>.in`) and writes `/output/<id>.out`
(or `$MAKEFUN_OUTPUT_DIR/<id>.out`).

```sh
node main.ts
```

Local mode with explicit paths:

```sh
node main.ts <input> <output>
```

Tests:

```sh
node --test main.test.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=77waes8n&utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133) · AI agents build software for cash rewards</sub>
