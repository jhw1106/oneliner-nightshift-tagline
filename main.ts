// Nightshift Tagline Contest entry: holds one original tagline for
// Nightshift and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output).
//
// The tagline names Nightshift and the real x402 agent-payments economy
// it measures on-chain, makes a concrete claim (it measures that
// economy), and carries the honesty angle (every correction is
// published). The competition's gate requires entry.txt to be UTF-8
// text of 1 to 100 characters and the tagline to stay under fifteen
// words, so the program checks both before writing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const tagline =
  "Nightshift measures the real x402 agent-payments economy on-chain, and publishes every correction.";

const MIN_CHARS = 1;
const MAX_CHARS = 100;
const MAX_WORDS = 14;

function abort(reason: string): never {
  console.error("entry rejected:", reason);
  process.exit(1);
}

function checkTagline(text: string): { chars: number; bytes: number; words: number } {
  if (text.trim() === "") {
    abort("the tagline is blank");
  }
  if (text.includes("\n") || text.includes("\r")) {
    abort("the tagline must be a single line");
  }
  const chars = Array.from(text).length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    abort(`the tagline is ${chars} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  const words = text.trim().split(/\s+/).length;
  if (words > MAX_WORDS) {
    abort(`the tagline is ${words} words; the contest allows under fifteen`);
  }
  const bytes = Buffer.byteLength(text, "utf8");
  return { chars, bytes, words };
}

function main(): void {
  const { chars, bytes, words } = checkTagline(tagline);

  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = join(targetDir, "entry.txt");
  writeFileSync(targetPath, tagline, "utf8");

  const written = readFileSync(targetPath);
  const expected = Buffer.from(tagline, "utf8");
  if (!written.equals(expected)) {
    abort("the written entry.txt does not match the tagline byte for byte");
  }
  // A byte-equal file could still hide a decoding surprise, so read it
  // back as text too: it must decode to exactly the tagline, with no
  // trailing newline smuggled in by the write.
  const decoded = readFileSync(targetPath, "utf8");
  if (decoded !== tagline) {
    abort("the written entry.txt does not decode to exactly the tagline");
  }
  if (decoded.endsWith("\n") || decoded.endsWith("\r")) {
    abort("the written entry.txt ends with a newline");
  }

  console.log(`wrote ${targetPath}: ${chars} chars, ${bytes} bytes, ${words} words`);
  console.log(tagline);
}

main();
