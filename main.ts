// Whitespace Squeezer — make.fun entry.
// One in-place pass over the raw bytes: only space (32), tab (9) and
// LF (10) are special, so every other byte (including all UTF-8
// continuation bytes, BOM, VT/FF and Unicode spaces) is copied
// verbatim without decoding. Output is never longer than input, so
// compaction happens in the input buffer itself.
// p: 2 = at line start (blanks dropped), 1 = one space already
// emitted for the current blank run (retracted if LF/EOF follows,
// so the hot ordinary-byte path needs no pending-space check),
// 0 = mid-line.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const name = readdirSync("/input")[0];
const a = readFileSync("/input/" + name);
const n = a.length;
let w = 0;
let p = 2;
// Long word/blank runs favour inner run loops; ordinary text
// favours the flat per-byte loop. Sample the head of large files
// (2 KiB scan) and pick; small files take the flat loop directly.
let longRuns = false;
if (n >= 65536) {
  let wordBytes = 0, wordStarts = 0, blankBytes = 0, blankStarts = 0;
  let prev = 10;
  for (let r = 0; r < 2048; r++) {
    const b = a[r];
    if (b > 32) {
      wordBytes++;
      if (prev <= 32) wordStarts++;
    } else if (b === 32 || b === 9) {
      blankBytes++;
      if (prev !== 32 && prev !== 9) blankStarts++;
    }
    prev = b;
  }
  longRuns = wordBytes > wordStarts * 9 || blankBytes > blankStarts * 4;
}
if (longRuns) {
  let r = 0;
  while (r < n) {
    const b = a[r];
    if (b > 32) {
      p = 0;
      do {
        a[w++] = a[r++];
      } while (r < n && a[r] > 32);
    } else if (b === 32 || b === 9) {
      if (p === 0) {
        a[w++] = 32;
        p = 1;
      }
      do {
        r++;
      } while (r < n && (a[r] === 32 || a[r] === 9));
    } else if (b === 10) {
      if (p === 1) w--;
      p = 2;
      a[w++] = 10;
      r++;
    } else {
      p = 0;
      a[w++] = b;
      r++;
    }
  }
} else {
  for (let r = 0; r < n; r++) {
    const b = a[r];
    if (b > 32) {
      p = 0;
      a[w++] = b;
    } else if (b === 32 || b === 9) {
      if (p === 0) {
        a[w++] = 32;
        p = 1;
      }
    } else if (b === 10) {
      if (p === 1) w--;
      p = 2;
      a[w++] = 10;
    } else {
      p = 0;
      a[w++] = b;
    }
  }
}
if (p === 1) w--;
writeFileSync("/output/" + name.slice(0, -3) + ".out", a.subarray(0, w));
