const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const shell = fs.readFileSync(process.env.PDOOM_FIXTURE, "utf8");
const source = fs.readFileSync("src/scripts/audit.js", "utf8");
const cases = fs.readFileSync("src/scripts/cases.js", "utf8");
const context = {
  assert,
  console,
  document: { getElementById() {} },
  localStorage: {
    getItem() {
      throw Error("blocked");
    },
  },
};
vm.runInNewContext(
  shell.slice(
    shell.indexOf("const pools="),
    shell.indexOf("const historyKey="),
  ) +
    cases +
    "\n" +
    source.slice(0, source.indexOf("function intake")) +
    "\n(" +
    verify.toString() +
    ")()",
  context,
);
function verify() {
  assert.equal(matchField("Key Account Manager"), "sales");
  assert.equal(matchField("Programmer"), "tech");
  assert.equal(matchField("Caregiver"), "general");
  for (const [v, b] of [
    [0, 0],
    [19.9, 0],
    [20, 1],
    [39.9, 1],
    [40, 2],
    [59.9, 2],
    [60, 3],
    [79.9, 3],
    [80, 4],
    [96.4, 4],
    [99.9, 4],
    [99.96, 4],
    [100, 5],
  ]) {
    const r = outcome(v, 100);
    assert.equal(r.band, b);
    assert.equal(r.score, (v === 99.96 ? 99.9 : v).toFixed(1) + "%");
  }
  for (const field of Object.keys(fields)) {
    for (const n of [3, 5, 10]) {
      memory = {};
      const seen = new Set();
      let prev = [];
      for (let j = 0; j < 11; j++) {
        const run = [];
        for (let i = 0; i < n; i++) {
          const q = draw(i % 2 ? "common" : field, run);
          assert.equal(q.choices.length, 3);
          assert(!prev.includes(q.id));
          if (n === 5 && j < 10) {
            assert(!seen.has(q.q));
            seen.add(q.q);
          }
          run.push(q);
        }
        assert.equal(new Set(run.map((x) => x.id)).size, n);
        prev = run.map((q) => q.id);
        if (!j) {
          const counts = [0, 0, 0, 0, 0, 0];
          function visit(k, sum) {
            if (k === n) {
              counts[outcome(sum, 100 * n).band]++;
              return;
            }
            for (const a of run[k].choices) visit(k + 1, sum + a.points);
          }
          visit(0, 0);
          assert(counts.every(Boolean));
          assert.equal(counts[5], 1);
          console.log(field, n, counts.join(","));
        }
      }
    }
  }
}
