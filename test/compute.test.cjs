/* Objective gate for the example core. Run: node test/compute.test.cjs
   Loads the SHIPPED compute.js + fixtures, asserts defensible properties.
   Replace with tests for your own core when you specialize the template. */
const fs = require("fs");
const path = require("path");
const { analyze, WORDS_PER_MINUTE } = require("../assets/compute.js");

const root = path.join(__dirname, "..");
const cases = JSON.parse(fs.readFileSync(path.join(root, "data/examples.json"))).cases;

let pass = 0, fail = 0;
function ok(name, cond) { cond ? (pass++, console.log("  PASS " + name)) : (fail++, console.log("  FAIL " + name)); }
function near(a, b, tol = 1e-9) { return Math.abs(a - b) <= tol; }

console.log("compute.js gate:");

// 1. Every fixture matches its hand-verified expectations
for (const c of cases) {
  const r = analyze(c.text);
  for (const [k, v] of Object.entries(c.expect)) ok(`${c.id}.${k} == ${v}`, r[k] === v);
}

// 2. Empty / non-string input is safe (no throw, zeroed)
ok("empty string -> 0 words", analyze("").words === 0);
ok("undefined input -> 0 words (no throw)", analyze(undefined).words === 0);
ok("null input -> 0 chars (no throw)", analyze(null).chars === 0);

// 3. Monotonicity: more words -> more reading time
ok("more words -> more reading time", analyze("a b c d e f").readingMinutes > analyze("a b").readingMinutes);

// 4. Reading time definitional
ok("reading minutes = words / WPM", near(analyze("a b c d").readingMinutes, 4 / WORDS_PER_MINUTE));

// 5. avgWordLen zero-safe on empty
ok("empty -> avgWordLen 0 (no NaN)", analyze("").avgWordLen === 0);

// 6. All numeric fields finite for a normal input
const r = analyze("A short paragraph, with punctuation! And two sentences.");
ok("all fields finite", [r.chars, r.charsNoSpace, r.words, r.sentences, r.lines, r.avgWordLen, r.readingMinutes].every(Number.isFinite));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
