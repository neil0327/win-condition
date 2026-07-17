const test = require("node:test");
const assert = require("node:assert/strict");
const { buildDemoStoryboard } = require("../src/demoStoryboard");
const { analyzeSubmission, DEFAULT_INPUT } = require("../src/scoring");

test("buildDemoStoryboard creates a judge-ready three-minute shot plan", () => {
  const baseline = analyzeSubmission(DEFAULT_INPUT);
  const upgraded = analyzeSubmission({
    ...DEFAULT_INPUT,
    solution: `${DEFAULT_INPUT.solution} It shows before/after win probability and writes generated assets back to the repository.`,
    demoPlan: `${DEFAULT_INPUT.demoPlan} The recording follows a guided shot list with captions.`
  });
  upgraded.autopilotSimulation = {
    before: baseline.prediction,
    after: upgraded.prediction,
    probabilityDelta: upgraded.prediction.winProbability - baseline.prediction.winProbability,
    judgePanel: []
  };

  const storyboard = buildDemoStoryboard(upgraded);

  assert.equal(storyboard.totalRuntime, "2:55");
  assert.ok(storyboard.shots.length >= 6);
  assert.ok(storyboard.shots.every((shot) => shot.time && shot.visual && shot.voiceover && shot.caption));
  assert.ok(storyboard.shots.some((shot) => /probability/i.test(shot.visual + shot.caption)));
  assert.ok(storyboard.proofChecklist.includes("Core functionality is working"));
  assert.match(storyboard.markdown, /Demo Storyboard/);
  assert.match(storyboard.markdown, /Before\/After Probability/);
});
