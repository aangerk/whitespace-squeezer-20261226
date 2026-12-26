# Whitespace Squeezer: fastest Node 22 normalizer

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/aangerk/whitespace-squeezer-20261226/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/aangerk/whitespace-squeezer-20261226/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Entry for the make.fun bounty: https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36
Repository: `whitespace-squeezer-20261226`

## Approach

One in-place pass over the raw input bytes — the file is never
decoded to a string. Only space (32), tab (9) and LF (10) are
special, so every other byte (UTF-8 lead/continuation bytes, BOM,
VT/FF, Unicode spaces, U+2028/U+2029) is copied verbatim, exactly
as the byte-for-byte comparison requires. The output is never
longer than the input, so compaction happens inside the input
buffer itself and the result is written as a subarray: no output
allocation, no string conversion, no regex.

Speed choices, each kept only where it measured faster:

- A blank run mid-line emits its single space immediately; the
  space is retracted if LF or EOF follows. The hot ordinary-byte
  path therefore needs no pending-space check — one compare
  (`b > 32`), one state store, one byte copy.
- Long word/blank runs favour inner run loops, ordinary text
  favours the flat per-byte loop, so large files sample their
  first 2 KiB (average word length / blank-run length) and pick
  the loop. Small files skip the sample.
- Measured slower and rejected: latin1-string regex passes,
  SWAR 32-bit and BigInt 64-bit chunk checks, branchless
  arithmetic, class-table lookup, and native `includes`
  clean-file pre-checks.

Verified byte-for-byte against all public examples (including
the 2.8 MB practice file and the 200,000-blank long-run example),
an empty file, BOM/Unicode-space edges, and randomized fuzzing
against a reference implementation.
