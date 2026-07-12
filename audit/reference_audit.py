#!/usr/bin/env python3
"""Independent correctness audit for agent-webtool-template (example core).

Re-derives the text-stats result FROM SCRATCH (not copied from the JS), pins it
with hand-computed ANCHOR truths and the fixture `expect` blocks, then cross-checks
the shipped compute.js output (audit/js_compute_dump.cjs) field-by-field.

Run:  node audit/js_compute_dump.cjs > /tmp/js.json && python3 audit/reference_audit.py /tmp/js.json
Exit: 0 all correct · 1 any anchor/parity/fixture failure

When you specialize the template, rewrite ref_analyze() as an INDEPENDENT
re-derivation of your own logic — the whole point is that a second implementation
catches drift the unit test alone would miss.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CASES = json.loads((ROOT / "data/examples.json").read_text())["cases"]

WORDS_PER_MINUTE = 200


def ref_analyze(text):
    """First-principles reference. Mirrors the documented spec, not the JS source."""
    t = text if isinstance(text, str) else ""
    chars = len(t)
    chars_no_space = len(re.sub(r"\s", "", t))
    words = len(re.findall(r"\S+", t.strip()))
    sentences = len(re.findall(r"[.!?]+(?:\s|$)", t))
    lines = 0 if t == "" else len(t.split("\n"))
    avg_word_len = chars_no_space / words if words > 0 else 0
    reading_minutes = words / WORDS_PER_MINUTE
    return dict(chars=chars, charsNoSpace=chars_no_space, words=words, sentences=sentences,
                lines=lines, avgWordLen=avg_word_len, readingMinutes=reading_minutes)


def near(a, b, rel=1e-9, abs_=1e-9):
    if isinstance(a, (bool, str)) or isinstance(b, (bool, str)):
        return a == b
    return abs(a - b) <= max(abs_, rel * max(abs(a), abs(b)))


fail = 0


def check(name, cond):
    global fail
    print(("  PASS " if cond else "  FAIL ") + name)
    if not cond:
        fail += 1


# ---- ANCHORS: hand-computed ground truth, independent of JS/fixtures ----
print("== ANCHORS (hand-computed truth) ==")
check("'Hello world.' -> 2 words", ref_analyze("Hello world.")["words"] == 2)
check("'Hello world.' -> 1 sentence", ref_analyze("Hello world.")["sentences"] == 1)
check("'a b c d' @200wpm -> 0.02 min", near(ref_analyze("a b c d")["readingMinutes"], 4 / 200))
check("empty string -> 0 lines", ref_analyze("")["lines"] == 0)
check("'x\\ny' -> 2 lines", ref_analyze("x\ny")["lines"] == 2)

# ---- FIXTURE expectations (the data/examples.json contract) ----
print("\n== fixture expectations ==")
for c in CASES:
    r = ref_analyze(c["text"])
    for k, v in c["expect"].items():
        check(f"{c['id']}.{k} == {v}", r[k] == v)

# ---- PARITY: JS (shipped) vs reference, every fixture ----
print("\n== JS <-> reference parity ==")
js = json.loads(Path(sys.argv[1]).read_text())
FIELDS = ["chars", "charsNoSpace", "words", "sentences", "lines", "avgWordLen", "readingMinutes"]
mism = []
for row in js:
    rr = ref_analyze(row["text"])
    jr = row["r"]
    for f in FIELDS:
        if not near(jr.get(f), rr.get(f)):
            mism.append(f"{row['id']}: {f} JS={jr.get(f)} REF={rr.get(f)}")
check(f"all {len(js)} JS results match reference on {len(FIELDS)} fields", not mism)
for x in mism[:20]:
    print("     ! " + x)

print(f"\n{'ALL CHECKS PASSED' if fail == 0 else str(fail) + ' CHECK(S) FAILED'}")
sys.exit(1 if fail else 0)
