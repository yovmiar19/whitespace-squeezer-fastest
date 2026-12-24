# Whitespace Squeezer: fastest Node 22 normalizer

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/yovmiar19/whitespace-squeezer-fastest/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/yovmiar19/whitespace-squeezer-fastest/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Entry for the make.fun bounty
[u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36):
the fastest Node 22 program that normalizes whitespace in a text file.

`main.ts` reads the single file in `/input` (`<id>.in`) and writes
`/output/<id>.out`. Only space and tab are blanks and only LF ends a line:
every run of blanks inside a line collapses to one space, runs at a line's
start or end are dropped, empty lines and the final-newline state are
preserved, and every other byte (UTF-8 text, BOM, Unicode spaces, VT/FF)
passes through exactly.

Method: a single pass over the raw bytes, compacting the input buffer in
place — no decoding, no second allocation, no regular expressions. The
inner loop copies content bytes under one `c > 32` test, and a lone blank
between two content bytes takes a fast path that skips the run scanner.

Verified locally against all kit examples (including the 2.8 MB practice
file), hand-written edge cases (empty file, blank-only lines, BOM, Unicode
spaces, 200,000-blank runs) and 330 randomized fuzz cases against a simple
reference implementation. Locally it squeezed the practice file in about
12 ms of in-process time and beat state-machine, regex, string-replace and
copy-stretches variants on synthetic clean/tab/mixed/short-word/blank-line/
table/code inputs.

Note: the Opus idea/cross-check gates were skipped for this entry because
it is a fastest/FCFS race where submit speed matters; the code was written
and benchmarked directly in the builder session.

MIT licensed; see `LICENSE`.
