const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { runAutopilot } = require("../src/autopilot");

test("runAutopilot writes a judge-ready winning packet", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "win-condition-autopilot-"));
  await fs.mkdir(path.join(root, "submission"));
  await fs.writeFile(path.join(root, "README.md"), "# Project\n\nRun with npm start.");
  await fs.writeFile(path.join(root, "package.json"), JSON.stringify({ scripts: { start: "node server.js" } }));

  const result = await runAutopilot(root, {
    title: "Win Condition",
    track: "Developer Tools",
    problem: "Builders do not know what judges will reward.",
    solution: "AI gives advice.",
    differentiator: "It uses a rubric."
  });

  assert.equal(result.written.length, 4);
  assert.ok(result.analysis.prediction.winProbability >= 0);
  assert.ok(result.baseline.prediction.winProbability >= 0);
  assert.ok(result.simulation.probabilityDelta > 0);
  assert.equal(result.simulation.judgePanel.length, 4);
  assert.ok(result.simulation.judgePanel.every((judge) => judge.criterion && judge.verdict && judge.reason));
  assert.ok(result.simulation.judgePanel.every((judge) => !/next iteration should/i.test(judge.reason)));
  assert.ok(result.totalExpectedLift > 0);

  const packet = await fs.readFile(path.join(root, "submission", "autopilot-winning-packet.md"), "utf8");
  assert.match(packet, /Before\/After Win Probability/);
  assert.match(packet, /Simulated Judge Panel/);
  assert.match(packet, /Predicted Judging Outcome/);
  assert.match(packet, /Highest-Lift Interventions/);
  assert.match(packet, /Optimized Submission Brief/);

  const optimized = await fs.readFile(path.join(root, "submission", "devpost-description-optimized.md"), "utf8");
  assert.match(optimized, /autonomous AI Product Strategist|judging rubric|expected probability lift/i);

  const storyboard = await fs.readFile(path.join(root, "submission", "demo-storyboard.md"), "utf8");
  assert.match(storyboard, /Demo Storyboard/);
  assert.match(storyboard, /Core functionality is working/);
});
