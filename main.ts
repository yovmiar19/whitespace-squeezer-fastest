// Whitespace Squeezer: fastest Node 22 whitespace normalizer.
//
// Reads the single file in /input (<id>.in) and writes /output/<id>.out.
// Only space (0x20) and tab (0x09) are blanks, and only LF (0x0A) ends a
// line. Every run of blanks inside a line becomes one space; a run at the
// start or end of a line is dropped. Every other byte is copied exactly,
// so UTF-8 text, a byte-order mark, Unicode spaces and control bytes such
// as VT/FF all pass through untouched.
//
// Method: one pass over the raw bytes, compacting the input buffer in
// place (the output is never longer than the input), so there is no second
// allocation and no decoding. The inner loop's first test, `c > 32`,
// covers letters, punctuation and every byte of a multi-byte UTF-8
// sequence; only bytes at or below space need the blank/LF checks, and
// the remaining control bytes (VT, FF, ...) fall through as content.
// A lone blank between two content bytes (the common case) is handled
// without entering the run-skipping loop.

const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

// The grader mounts /input and /output; grade-local's process driver
// hands the same directories over through these variables instead.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const b = readFileSync(inDir + '/' + name);
const n = b.length;
let i = 0;
let o = 0;

while (i < n) {
  // Drop blanks at the start of a line.
  while (i < n && (b[i] === 32 || b[i] === 9)) i++;
  if (i >= n) break;
  if (b[i] === 10) {
    b[o++] = 10;
    i++;
    continue;
  }
  // One line's content: copy words, squeeze the blanks between them.
  for (;;) {
    while (i < n) {
      const c = b[i];
      // Content is every byte except space, tab and LF; the c > 32 arm
      // is tested first because it covers nearly every content byte.
      if (c > 32 || (c !== 32 && c !== 9 && c !== 10)) {
        b[o++] = c;
        i++;
      } else {
        break;
      }
    }
    // Fast path: a single blank followed by content becomes one space.
    if (i + 1 < n && b[i] !== 10 && b[i + 1] > 32) {
      b[o++] = 32;
      i++;
      continue;
    }
    // General blank run: keep one space only if content follows on the
    // same line; a run before LF or at end of file is dropped.
    let j = i;
    while (j < n && (b[j] === 32 || b[j] === 9)) j++;
    if (j === i) break; // At LF or end of file: no blank run to squeeze.
    if (j < n && b[j] !== 10) {
      b[o++] = 32; // j > i here: the empty run broke out above.
      i = j;
      continue;
    }
    i = j;
    break;
  }
  if (i < n) {
    b[o++] = 10;
    i++;
  }
}

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', b.subarray(0, o));
