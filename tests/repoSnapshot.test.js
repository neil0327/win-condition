const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { analyzeRepo } = require("../src/repoSnapshot");

test("analyzeRepo detects submission evidence from project files", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "win-condition-"));
  await fs.mkdir(path.join(root, "submission"));
  await fs.mkdir(path.join(root, "tests"));
  await fs.writeFile(
    path.join(root, "README.md"),
    "# Demo\n\nCodex helped build this project with GPT-5.6.\n\n```bash\nnpm start\n```"
  );
  await fs.writeFile(path.join(root, "submission", "demo-script.md"), "0:00 problem\n2:50 Codex and GPT-5.6");
  await fs.writeFile(path.join(root, "tests", "app.test.js"), "test('works', () => {})");
  await fs.writeFile(path.join(root, "package.json"), JSON.stringify({ scripts: { start: "node server.js", test: "node --test" } }));

  const snapshot = await analyzeRepo(root);

  assert.equal(snapshot.signals.hasReadme, true);
  assert.equal(snapshot.signals.hasDemoScript, true);
  assert.equal(snapshot.signals.hasTests, true);
  assert.equal(snapshot.signals.hasCodexStory, true);
  assert.equal(snapshot.signals.hasGpt56Story, true);
  assert.ok(snapshot.evidence.length >= 4);
  assert.ok(snapshot.gaps.every((gap) => typeof gap === "string"));
});
