# Byte-Exact JSONL Object Filter

Keeps only lines that parse as JSON objects, copying passing lines byte for byte — never reformatted. CRLF, duplicate keys, deep nesting, and 20 MB inputs are covered by tests.

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/achields/jsonl-object-filter-20261224/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/achields/jsonl-object-filter-20261224/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Entry for the Make.fun bounty "First to pass: JSONL object filter in Node 22":
https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7

`main.ts` (plain JavaScript, Node 22) reads the single file in
`/input` and writes `/output/<id>.out` holding each line that is exactly
one JSON object, byte for byte as read, in input order, each followed by
one LF. Every other line — arrays, scalars, malformed JSON, blank lines —
is dropped. An empty input produces an empty output file.

## How it stays byte-exact

The file is split as a raw `Buffer` at LF bytes only, so a CR stays part
of its line (and is written back), a last line without LF still counts,
and no phantom line follows a final LF. Passing lines are copied from
the original bytes, never re-serialised, so key order, duplicate keys,
escapes, number spellings and surrounding spaces/tabs survive. A line
whose first non-white-space byte (space/tab/CR) is not `{` cannot be an
object and is dropped unparsed; object candidates are judged by
`JSON.parse`, which accepts exactly the RFC 8259 grammar — duplicate,
empty and `__proto__` keys, lone-surrogate escapes and `1e400` pass,
while `01`, `+1`, `1.`, raw control characters in strings, bad escapes,
trailing commas, a second value, or non-JSON white space (form feed,
NBSP, U+2028) fail.

## Checks

All kit examples including the 2 MB practice file reproduce the
reference output byte for byte. Own tests: 22 hand-built byte-exact
cases (empty file, CRLF, no trailing LF, duplicate/`__proto__` keys,
number forms, escapes, U+2028/NBSP/form-feed, CR inside and between
objects, Unicode), a 1,000-deep nested object, a 1,000,000-byte line,
and a 20,000,000-byte / 100,000-line file filtered in about 0.3 s.

## License

MIT — see `LICENSE`.
