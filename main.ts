// JSONL object filter (Node 22, plain JavaScript in main.ts; reviewed 2026-12-24, byte-exact tests pass).
//
// Contract (kit RULES.txt): read the only file in /input/<id>.in, write
// /output/<id>.out holding, byte for byte, each line that is exactly one
// JSON object (RFC 8259) in input order, each followed by one LF.
// A line ends at LF and nowhere else: a CR is a byte of its line (JSON
// white space, kept in the output), a last line without LF is still a
// line, a file ending in LF has no extra line, and an empty file yields
// an empty (but written) output file.
//
// Method: split the raw Buffer at LF bytes so passing lines are copied
// unchanged (no re-serialisation, so key order, duplicate keys, escapes,
// number spellings and surrounding white space survive). A line can only
// be an object if its first non-white-space byte (space/tab/CR; LF cannot
// occur inside a line) is '{', so other lines are dropped without
// parsing. Object candidates are judged by JSON.parse, which accepts
// exactly the RFC 8259 grammar: duplicate/empty/__proto__ keys, lone
// surrogate escapes and huge-exponent numbers pass; leading-zero numbers,
// raw control characters in strings, bad escapes, trailing commas, a
// second value, or non-JSON white space (form feed, NBSP, U+2028) fail.
const fs = require("node:fs");

const name = fs.readdirSync("/input")[0];
const data = fs.readFileSync("/input/" + name);
const LF = Buffer.from([10]);
const parts = [];

function consider(line) {
  let i = 0;
  while (i < line.length && (line[i] === 32 || line[i] === 9 || line[i] === 13)) i++;
  if (line[i] !== 123) return; // not '{': cannot be a JSON object
  try {
    JSON.parse(line.toString("utf8"));
  } catch {
    return; // malformed JSON
  }
  parts.push(line, LF);
}

let start = 0;
for (;;) {
  const nl = data.indexOf(10, start);
  if (nl === -1) break;
  consider(data.subarray(start, nl));
  start = nl + 1;
}
if (start < data.length) consider(data.subarray(start));

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync("/output/" + name.replace(/\.in$/, ".out"), Buffer.concat(parts));
