import { test } from "node:test";
import assert from "node:assert/strict";
import { dedupe } from "./main.ts";

function run(input: string): string {
  return dedupe(Buffer.from(input, "utf8")).toString("utf8");
}

test("brief example: cherry, banana, date, apple", () => {
  assert.equal(
    run("banana\napple\ncherry\nbanana\ndate\napple\n"),
    "cherry\nbanana\ndate\napple\n",
  );
});

test("second brief example: repeated single line", () => {
  assert.equal(run("x\nx\nx\n"), "x\n");
});

test("duplicates keep last occurrence order", () => {
  assert.equal(run("a\nb\na\nc\nb\n"), "a\nc\nb\n");
  assert.equal(run("a\nb\nc\n"), "a\nb\nc\n");
  assert.equal(run("only\n"), "only\n");
});

test("byte-exact: case, blanks, tabs and leading zeros differ", () => {
  assert.equal(
    run("apple\nApple\napple \n apple\napple\t\n07\n7\napple\n"),
    "Apple\napple \n apple\napple\t\n07\n7\napple\n",
  );
});

test("blanks-only lines are real lines", () => {
  assert.equal(run("   \na\n \n   \n"), "a\n \n   \n");
  assert.equal(run("  \n"), "  \n");
});

test("BOM is preserved and distinguishes a line", () => {
  const bom = Buffer.from([0xef, 0xbb, 0xbf]);
  const input = Buffer.concat([
    bom,
    Buffer.from("hi\nhi\n", "utf8"),
    bom,
    Buffer.from("hi\n", "utf8"),
  ]);
  const expected = Buffer.concat([
    Buffer.from("hi\n", "utf8"),
    bom,
    Buffer.from("hi\n", "utf8"),
  ]);
  assert.deepEqual(dedupe(Buffer.from(input)), expected);
});

test("unicode: composed vs decomposed accents differ, emoji kept", () => {
  const composed = "caf\u00e9"; // é as one character
  const decomposed = "cafe\u0301"; // e + combining accent
  assert.equal(
    run(`${composed}\n${decomposed}\n😀\n${composed}\n中文\n😀\n`),
    `${decomposed}\n${composed}\n中文\n😀\n`,
  );
});

test("U+2028 and friends do not split lines", () => {
  assert.equal(run("a\u2028b\na\u2029b\na\u2028b\n"), "a\u2029b\na\u2028b\n");
});

test("names every JS object has, and numeric lines", () => {
  assert.equal(
    run("constructor\n__proto__\n10\n9\nconstructor\n10\n"),
    "__proto__\n9\nconstructor\n10\n",
  );
});

test("long lines differing only at the end", () => {
  const base = "z".repeat(5000);
  assert.equal(run(`${base}x\n${base}y\n${base}x\n`), `${base}y\n${base}x\n`);
});

test("many lines: last occurrence wins at scale", () => {
  const lines: string[] = [];
  for (let i = 0; i < 50000; i++) lines.push("line" + (i % 7000));
  const out = run(lines.join("\n") + "\n").trimEnd().split("\n");
  assert.equal(out.length, 7000);
  assert.equal(new Set(out).size, 7000);
  // Last occurrences: line6999 last at i=48999... order is by last place,
  // so the final kept line is the input's final line.
  assert.equal(out[out.length - 1], "line" + (49999 % 7000));
});
