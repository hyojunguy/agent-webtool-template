/* ─────────────────────────────────────────────────────────────────────────
   EXAMPLE DOM wiring for agent-webtool-template.
   Keep ALL logic in compute.js; app.js only reads inputs, calls the pure
   core, and renders. Replace freely when you specialize the template.
   ───────────────────────────────────────────────────────────────────────── */
(function () {
  const $ = (id) => document.getElementById(id);
  const input = $("input");
  const out = $("out");

  function render() {
    let r;
    try {
      r = WebTool.analyze(input.value);
    } catch (e) {
      out.innerHTML = `<div class="err">Analysis error: <code>${String(e && e.message)}</code></div>`;
      return;
    }
    const row = (label, val) => `<div class="nums"><b>${val}</b> &nbsp;${label}</div>`;
    out.innerHTML =
      `<div class="block"><div class="block-title">Reading time</div>` +
      `<div class="big">${r.readingMinutes.toFixed(1)} min</div>` +
      `<div class="dim">at ${WebTool.WORDS_PER_MINUTE} words/min</div></div>` +
      `<div class="block grid2">` +
      `<div>${row("words", r.words)}${row("sentences", r.sentences)}${row("lines", r.lines)}</div>` +
      `<div>${row("characters", r.chars)}${row("no-space", r.charsNoSpace)}${row("avg word len", r.avgWordLen.toFixed(2))}</div>` +
      `</div>`;
  }

  input.addEventListener("input", render);
  render();
})();
