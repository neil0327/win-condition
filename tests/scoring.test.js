const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeSubmission, normalizeInput } = require("../src/scoring");

test("analyzeSubmission returns all four Build Week criteria", () => {
  const result = analyzeSubmission();
  assert.equal(result.scores.length, 4);
  assert.deepEqual(
    result.scores.map((score) => score.id),
    ["technicalImplementation", "design", "impact", "novelty"]
  );
});

test("stronger evidence improves the technical implementation score", () => {
  const weak = analyzeSubmission({
    title: "Idea",
    codexUsage: "",
    gptUsage: "",
    repositoryReadiness: ""
  });
  const strong = analyzeSubmission({
    title: "Win Condition",
    codexUsage: "Codex built the architecture, implementation, tests, README, and demo assets.",
    gptUsage: "GPT-5.6 provides structured JSON critique through the Responses API.",
    repositoryReadiness: "Runnable Node server, tests, exports, API route, and documented setup."
  });
  const weakTech = weak.scores.find((score) => score.id === "technicalImplementation").score;
  const strongTech = strong.scores.find((score) => score.id === "technicalImplementation").score;
  assert.ok(strongTech > weakTech);
});

test("normalizeInput fills default fields without losing provided values", () => {
  const normalized = normalizeInput({ title: "Custom", track: "Education" });
  assert.equal(normalized.title, "Custom");
  assert.equal(normalized.track, "Education");
  assert.ok(normalized.problem.length > 20);
});

test("analysis includes generated submission assets", () => {
  const result = analyzeSubmission();
  assert.ok(result.demoScript.length >= 4);
  assert.match(result.readmeSection, /Build Week Story/);
  assert.ok(result.checklist.some((item) => item.label.includes("demo video")));
});

test("analysis predicts judging outcome and win probability", () => {
  const result = analyzeSubmission();
  assert.ok(result.prediction.winProbability >= 0);
  assert.ok(result.prediction.winProbability <= 100);
  assert.match(result.prediction.likelyOutcome, /contender|finalist|middle|unlikely/i);
  assert.ok(result.prediction.judgeReasoning.length > 40);
});

test("analysis recommends autonomous interventions with expected lift", () => {
  const result = analyzeSubmission({
    demoPlan: "Show a short tour.",
    repositoryReadiness: "Code exists.",
    risks: "The value is hard to explain."
  });
  assert.ok(result.interventions.length >= 4);
  assert.ok(result.interventions.every((item) => item.expectedLift > 0));
  assert.ok(result.interventions.some((item) => item.mode === "auto-generate"));
});

test("analysis produces an improved submission brief", () => {
  const result = analyzeSubmission({
    title: "Helper",
    problem: "Submissions are hard.",
    solution: "AI gives advice.",
    differentiator: "It is useful."
  });
  assert.equal(result.optimizedBrief.title, "Helper");
  assert.match(result.optimizedBrief.solution, /judge|rubric|evidence|submission/i);
  assert.ok(result.optimizedBrief.demoPlan.length > result.project.audience.length / 2);
});

test("checklist recognizes selected track and substantive description", () => {
  const result = analyzeSubmission({
    track: "Developer Tools",
    problem: "Builders need a better way to prioritize work before judging.",
    solution: "The product predicts judging outcomes and generates strategy artifacts.",
    differentiator: "It is repo-aware and tied to judging criteria."
  });
  const category = result.checklist.find((item) => item.label === "Chosen category");
  const description = result.checklist.find((item) => item.label === "Text description explaining features and functionality");
  assert.equal(category.status, "covered");
  assert.equal(description.status, "covered");
});

test("default strategist sample predicts at least finalist threat", () => {
  const result = analyzeSubmission();
  assert.ok(result.prediction.winProbability >= 42);
  assert.match(result.prediction.likelyOutcome, /finalist|contender/i);
});

test("judge reasoning is polished and before-after intervention has contrast", () => {
  const result = analyzeSubmission();
  assert.doesNotMatch(result.prediction.judgeReasoning, /\.\s+feel/);
  const beforeAfter = result.interventions.find((item) => item.id === "demo-before-after");
  assert.ok(beforeAfter);
  assert.match(beforeAfter.asset, /Before:/);
  assert.match(beforeAfter.asset, /After:/);
  const [before, after] = beforeAfter.asset.split(/\n\nAfter:\s*/);
  assert.notEqual(before.replace("Before: ", "").trim(), after.trim());
});
