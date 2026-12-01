// Last Words at 1 Percent — make.fun micro entry
// main.ts (Node 22, stdlib only, deterministic) writes one original last-words
// line, spoken by a phone as its battery hits 1%, to /output/entry.txt.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LAST_WORDS =
  "I liked your ex's photo from 2019 on purpose. It wasn't a slip. Goodbye.";

const OUT_DIR = process.env.OUTPUT_DIR ?? "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

function main(): void {
  // Gate: exactly one line, 1-200 characters, not only whitespace.
  const length = [...LAST_WORDS].length;
  if (length < 1 || length > 200) {
    throw new Error(`last words must be 1-200 characters, got ${length}`);
  }
  if (LAST_WORDS.includes("\n") || LAST_WORDS.includes("\r")) {
    throw new Error("last words must be a single line");
  }
  if (LAST_WORDS.trim().length === 0) {
    throw new Error("last words must not be only whitespace");
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, `${LAST_WORDS}\n`, "utf8");

  // Verify what was written: exactly one line, byte-identical to the line.
  const written = readFileSync(OUT_FILE, "utf8");
  const lines = written.split("\n");
  if (lines.length !== 2 || lines[1] !== "" || lines[0] !== LAST_WORDS) {
    throw new Error("output is not exactly one line");
  }
  const digest = createHash("sha256").update(written, "utf8").digest("hex");
  const expected = createHash("sha256")
    .update(`${LAST_WORDS}\n`, "utf8")
    .digest("hex");
  if (digest !== expected) {
    throw new Error("output hash does not match the last-words line");
  }
  console.log(`Wrote ${OUT_FILE} (${length} characters, sha256 ${digest})`);
}

main();
