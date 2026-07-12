# Specializing this template

A checklist for turning the skeleton into a real tool. The whole point is that
the **harness stays intact** while you swap the domain logic — so your new tool
inherits the testable core, the independent audit, and the CI gates for free.

## 1. Instantiate

```bash
gh repo create <your-tool> --template hyojunguy/agent-webtool-template --public --clone
cd <your-tool>
```

## 2. Replace the pure core — `assets/compute.js`

- Keep the IIFE wrapper and the `module.exports` / `root.WebTool` dual export.
- Keep it **pure**: no DOM, no `fetch`, no globals, deterministic. Same inputs →
  same output. (This is what lets the Python audit reach parity.)
- Export a small, named API surface.

## 3. Rewrite the fixtures — `data/*.json`

Put a handful of **hand-verifiable** cases with an `expect` block. These are the
ground truth both gates anchor to. If a value is not obvious by hand, it is not
an anchor.

## 4. Rewrite the independent audit — `audit/reference_audit.py`

- Re-derive the result **from the spec, not from the JS**. A second, independent
  implementation is what catches drift the unit test alone misses.
- Keep the three sections: **ANCHORS** (hand-computed), **fixture expectations**,
  **JS ⇄ reference parity**.
- Update `audit/js_compute_dump.cjs` to dump your core's output shape.

## 5. Rewrite the unit gate — `test/compute.test.cjs`

Assert defensible properties: fixture parity, edge-case safety (empty / null),
monotonicity, and finiteness. Exit non-zero on any failure.

## 6. Rewrite the UI — `index.html` + `assets/app.js`

- `app.js` stays thin: read inputs → call the core → render. **No logic in the
  view.**
- Render user-supplied text with `textContent`, never `innerHTML` (XSS-safe).
- Keep the design tokens in `style.css`; adjust copy, not the palette plumbing.

## 7. Update the docs

`README.md` (what it does), `SECURITY.md` (usually unchanged — the client-side
architecture is the same), footer + `<title>` in `index.html`.

## 8. Verify, then ship

```bash
node test/compute.test.cjs
node audit/js_compute_dump.cjs > /tmp/js.json && python3 audit/reference_audit.py /tmp/js.json
git add -A && git commit -m "feat: <tool> core + audit + tests"
git push
```

Then enable Pages: repo **Settings → Pages → Source: GitHub Actions**. The
`pages.yml` workflow publishes on every push to `main`.

## Invariants (do not break)

- No runtime dependencies. No build step. No network calls except same-origin
  static JSON.
- The pure core is the single source of truth; the audit is an independent
  witness; both run in CI.
- Every shipped number is either hand-anchored or derived by two implementations
  that agree.
