// Last-Line Deduper: keep exactly the last occurrence of each distinct
// line, in order of last occurrence, byte-exactly (LF is the only line
// separator; a BOM and every other byte are preserved as-is).
//
// Method: walk the input buffer backwards line by line, hashing each
// line's bytes during that same backward scan. An open-addressing hash
// table remembers lines already seen (i.e. lines whose last occurrence
// is further down); a line not in the table is a last occurrence and is
// marked to keep. Candidates in the table are always confirmed by an
// exact byte-for-byte comparison, so hash collisions can only cost
// time, never correctness. A final forward pass compacts the kept
// lines together in place, preserving their order.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

export function dedupe(input: Buffer): Buffer {
  let buf = input;
  const n0 = buf.length;
  if (n0 === 0) return buf;
  // The task guarantees the file ends with one LF; tolerate a missing
  // final LF anyway so local use never loses the last line.
  if (buf[n0 - 1] !== 10) {
    const grown = Buffer.allocUnsafe(n0 + 1);
    buf.copy(grown, 0);
    grown[n0] = 10;
    buf = grown;
  }
  const n = buf.length;

  // Hash table, interleaved Int32 slots: [hash, start + 1, length].
  // start + 1 == 0 marks an empty slot. Sized from the input length
  // (distinct lines are far fewer than bytes) and grown at 70% load.
  let cap = 1024;
  while (cap < n / 6) cap <<= 1;
  let mask = cap - 1;
  let table = new Int32Array(cap * 3);
  let tlen = table.length;
  let count = 0;
  let growAt = (cap * 7) / 10;

  const keep = new Uint8Array(n);

  let end = n; // exclusive end of the current line, including its LF
  while (end > 0) {
    // Scan backwards to the previous LF, hashing bytes in reverse
    // order as we go (a valid order-sensitive hash of the line).
    let i = end - 2;
    let h = 0x811c9dc5 | 0;
    while (i >= 0) {
      const b = buf[i];
      if (b === 10) break;
      h = Math.imul(h ^ b, 0x01000193);
      i--;
    }
    const start = i + 1;
    const len = end - 1 - start;
    h = Math.imul(h ^ len, 0x01000193);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;

    if (count >= growAt) {
      // Grow and rehash from the stored hashes.
      const old = table;
      cap <<= 1;
      mask = cap - 1;
      growAt = (cap * 7) / 10;
      table = new Int32Array(cap * 3);
      tlen = table.length;
      for (let s = 0; s < old.length; s += 3) {
        const sp1 = old[s + 1];
        if (sp1 === 0) continue;
        let slot = (old[s] & mask) * 3;
        while (table[slot + 1] !== 0) {
          slot += 3;
          if (slot >= tlen) slot = 0;
        }
        table[slot] = old[s];
        table[slot + 1] = sp1;
        table[slot + 2] = old[s + 2];
      }
    }

    let slot = (h & mask) * 3;
    let found = false;
    for (;;) {
      const sp1 = table[slot + 1];
      if (sp1 === 0) break;
      if (table[slot] === h && table[slot + 2] === len) {
        // Exact byte comparison against the stored line.
        const other = sp1 - 1;
        let k = 0;
        while (k < len && buf[start + k] === buf[other + k]) k++;
        if (k === len) {
          found = true;
          break;
        }
      }
      slot += 3;
      if (slot >= tlen) slot = 0;
    }
    if (!found) {
      table[slot] = h;
      table[slot + 1] = start + 1;
      table[slot + 2] = len;
      count++;
      keep[start] = 1;
    }
    end = start;
  }

  // Compact kept lines together in place, in original order.
  let w = 0;
  let copying = keep[0] === 1;
  for (let i = 0; i < n; i++) {
    const b = buf[i];
    if (copying) buf[w++] = b;
    if (b === 10) copying = i + 1 < n && keep[i + 1] === 1;
  }
  return buf.subarray(0, w);
}

function main(): void {
  const argIn = process.argv[2];
  const argOut = process.argv[3];
  if (argIn !== undefined && argOut !== undefined) {
    // Local test mode: node main.ts <input> <output>
    writeFileSync(argOut, dedupe(readFileSync(argIn)));
    return;
  }
  // Grader mode: no arguments; the only file in the input directory
  // is <id>.in and the answer goes to <id>.out in the output directory.
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inDir);
  let name = names[0];
  for (const candidate of names) {
    if (candidate.endsWith(".in")) {
      name = candidate;
      break;
    }
  }
  const id = name.endsWith(".in") ? name.slice(0, -3) : name;
  const out = dedupe(readFileSync(join(inDir, name)));
  try {
    writeFileSync(join(outDir, id + ".out"), out);
  } catch {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, id + ".out"), out);
  }
}

const invokedAs = process.argv[1] || "";
if (invokedAs.endsWith("main.ts") || invokedAs.endsWith("main.js")) {
  main();
}
