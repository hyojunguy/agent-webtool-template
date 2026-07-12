/* Dump the SHIPPED compute.js output for every fixture as JSON, so the
   independent Python reference (reference_audit.py) can cross-check it.
   Run: node audit/js_compute_dump.cjs */
const fs = require("fs"), path = require("path");
const { analyze } = require("../assets/compute.js");
const root = path.join(__dirname, "..");
const cases = JSON.parse(fs.readFileSync(path.join(root, "data/examples.json"))).cases;

const out = cases.map((c) => ({ id: c.id, text: c.text, r: analyze(c.text) }));
console.log(JSON.stringify(out));
