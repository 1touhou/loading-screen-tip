import { readFileSync, writeFileSync } from "node:fs";

// A loading-screen tip for everyday adult life: second person, fake
// helpfulness, one clean turn — the laundry chair, except it is the bed.
const line =
  "Tip: Fold the laundry straight from the dryer to unlock the rare achievement of sleeping in your bed instead of storing clothes on it.";

function fail(message: string): never {
  console.error(`entry validation failed: ${message}`);
  process.exit(1);
}

if (line.length < 1 || line.length > 160) {
  fail(`length ${line.length} is outside 1-160 characters`);
}
const wordCount = line.split(/\s+/).filter(Boolean).length;
if (wordCount > 25) {
  fail(`word count ${wordCount} exceeds the 25-word limit`);
}
if (line.includes("\n") || line.includes("\r")) {
  fail("entry must be a single line");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  fail("entry contains a control character");
}
if (line !== line.trim()) {
  fail("entry has leading or trailing whitespace");
}
if (!/^[\x20-\x7e]+$/.test(line)) {
  fail("entry must be plain printable ASCII");
}
if (Buffer.byteLength(line, "utf8") !== line.length) {
  fail("entry byte length does not match its character length");
}
for (const keyword of ["tip:", "laundry", "bed"]) {
  if (!line.toLowerCase().includes(keyword)) {
    fail(`entry is missing topic keyword: ${keyword}`);
  }
}

// Hardening: the brief wants a real loading-screen voice — second person,
// a little fake helpfulness, and one clean turn rather than a list of
// complaints — so require the "Tip:" framing and a game-mechanic payoff,
// an imperative chore verb, exactly one sentence, and no comma-list.
if (!/^Tip: [A-Z]/.test(line)) {
  fail("entry must open with loading-screen framing: 'Tip: ' plus a capital");
}
if (!/\b(unlock|achievement|level up|respawn|checkpoint|save point)\b/i.test(line)) {
  fail("entry must carry a loading-screen game-mechanic payoff");
}
if (!/\b(you|your)\b/i.test(line)) {
  fail("entry must address the reader in second person");
}
if (!/\b(fold|wash|pay|answer|book|charge|water|take out)\b/i.test(line)) {
  fail("entry must name a concrete everyday adult chore");
}
if (!line.endsWith(".") || /[.!?]/.test(line.slice(0, -1))) {
  fail("entry must be exactly one sentence ending in a period");
}
if ((line.match(/,/g) ?? []).length > 1) {
  fail("entry reads as a list of complaints; keep one clean turn");
}
if (/\s{2,}/.test(line)) {
  fail("entry contains repeated whitespace");
}

const outputPath = process.env.OUTPUT ?? "/output/entry.txt";
const expected = Buffer.from(line, "utf8");
writeFileSync(outputPath, expected);

const written = readFileSync(outputPath);
if (!written.equals(expected)) {
  fail("read-back bytes do not match the entry that was written");
}
