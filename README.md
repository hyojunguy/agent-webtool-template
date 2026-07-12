# agent-webtool-template

A reusable skeleton for building **100% client-side static web tools** — the kind
you paste into a browser and it just works: no key, no login, no server, no build
step, no data egress. Fork it, replace the core logic, ship to GitHub Pages.

**Live example:** https://hyojunguy.github.io/agent-webtool-template/

> This is a **GitHub template repository**. Click **“Use this template”** (or
> `gh repo create <name> --template hyojunguy/agent-webtool-template`) to start a
> new tool with the whole harness already wired.

## Why this exists

Most single-purpose web tools re-invent the same scaffolding and skip the parts
that keep them honest: a testable core, an independent correctness check, and CI.
This template bakes those in so every derived tool is trustworthy by construction.

## The pattern (five parts)

| File | Role |
|---|---|
| `index.html` | Semantic page: input panel + result panel + `<details>` explainer + footer. |
| `assets/style.css` | Theme-aware design system (light/dark via `prefers-color-scheme`). Tokens only — no hardcoded palette. |
| `assets/compute.js` | **Pure core.** DOM-free, deterministic, runs in the browser *and* Node — so the same code path is unit-tested and shipped. |
| `assets/app.js` | Thin DOM wiring: read inputs → call the pure core → render. No logic here. |
| `data/*.json` | Static data / fixtures. Validated in CI. |
| `audit/reference_audit.py` | **Independent** re-derivation of the result (not copied from the JS) + hand-computed anchors + field-by-field parity against the shipped output. |
| `audit/js_compute_dump.cjs` | Dumps the shipped core's output over the fixtures for the Python audit to check. |
| `test/compute.test.cjs` | Objective unit gate for the pure core (exit 0/1). |
| `.github/workflows/validate.yml` | CI: unit test + audit parity + JSON validation + HTML-wiring sanity. |
| `.github/workflows/pages.yml` | Deploys the static site to GitHub Pages. |

## Run the gates locally

```bash
node test/compute.test.cjs                                   # unit gate
node audit/js_compute_dump.cjs > /tmp/js.json \
  && python3 audit/reference_audit.py /tmp/js.json           # independent audit
python3 -m http.server 8080                                  # preview at :8080
```

No `npm install`, no `pip install` — there are no dependencies.

## Make it your own

See **[TEMPLATE.md](TEMPLATE.md)** for the step-by-step specialization guide. In
short: rewrite `compute.js` (pure), rewrite `reference_audit.py` (independent),
swap the fixtures, update the HTML copy, keep the CI green.

## License

MIT.
