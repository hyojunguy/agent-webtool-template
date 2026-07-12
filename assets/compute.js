/* ─────────────────────────────────────────────────────────────────────────
   EXAMPLE pure core for agent-webtool-template.

   Replace this file with your tool's real logic. The ONLY contract the
   template harness relies on:
     • no DOM, no I/O, no globals leaked — a pure function of its inputs;
     • works in the browser (attached to `self`) AND in Node
       (`module.exports`), so the SAME code path is unit-tested and shipped;
     • deterministic — identical inputs -> identical output (enables the
       independent Python audit to reach byte-parity).

   The example computes basic text statistics.
   ───────────────────────────────────────────────────────────────────────── */
(function (root) {
  const WORDS_PER_MINUTE = 200; // average adult silent reading speed

  function analyze(text) {
    const t = typeof text === "string" ? text : "";
    const chars = t.length;
    const charsNoSpace = t.replace(/\s/g, "").length;
    const words = (t.trim().match(/\S+/g) || []).length;
    const sentences = (t.match(/[.!?]+(\s|$)/g) || []).length;
    const lines = t === "" ? 0 : t.split(/\n/).length;
    const avgWordLen = words > 0 ? charsNoSpace / words : 0;
    const readingMinutes = words / WORDS_PER_MINUTE;
    return { chars, charsNoSpace, words, sentences, lines, avgWordLen, readingMinutes };
  }

  const api = { analyze, WORDS_PER_MINUTE };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WebTool = api;
})(typeof self !== "undefined" ? self : this);
