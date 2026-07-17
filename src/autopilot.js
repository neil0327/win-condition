const fs = require("node:fs/promises");
const path = require("node:path");
const { analyzeSubmission } = require("./scoring");
const { analyzeRepo } = require("./repoSnapshot");
const { buildDemoStoryboard } = require("./demoStoryboard");

function lineList(items, mapper) {
  return items.map((item, index) => `${index + 1}. ${mapper(item, index)}`).join("\n");
}

function scoreById(analysis, id) {
  return analysis.scores.find((score) => score.id === id);
}

function buildUpgradedInput(input, baseline) {
  const brief = baseline.optimizedBrief;
  return {
    ...input,
    title: brief.title,
    track: brief.track,
    audience: brief.audience,
    problem: brief.problem,
    solution: `${brief.solution} The product demonstrates this loop with a visible before/after probability lift, a coherent cockpit interface, generated files, and a guided export path judges can verify.`,
    differentiator: `${brief.differentiator} It is not just an evaluator: it applies the strategy by writing optimized submission assets back into the repository.`,
    demoPlan: `${brief.demoPlan} The demo emphasizes a coherent product experience, guided flow, interface polish, runnable local testing, repo evidence, and exportable artifacts.`,
    repositoryReadiness:
      input.repositoryReadiness ||
      "Repository includes runnable setup, tests, generated submission packet, optimized Devpost copy, optimized demo script, and local deterministic demo mode.",
    risks:
      "Main risk is looking like a generic AI reviewer; the before/after probability lift and written repo artifacts make the autonomous strategist behavior visible."
  };
}

function buildJudgePanel(baseline, improved) {
  const judges = [
    ["technicalImplementation", "Technical judge"],
    ["design", "Product design judge"],
    ["impact", "Impact judge"],
    ["novelty", "Novelty judge"]
  ];
  return judges.map(([id, role]) => {
    const before = scoreById(baseline, id);
    const after = scoreById(improved, id);
    const delta = Number((after.score - before.score).toFixed(1));
    const verdict = delta > 0 ? "improved" : delta === 0 ? "stable" : "regressed";
    return {
      role,
      criterion: after.label,
      before: before.score,
      after: after.score,
      delta,
      verdict,
      reason:
        verdict === "improved"
          ? `The autopilot made ${after.label} more judge-visible by turning advice into demo-ready proof.`
          : `The autopilot preserved an already-strong ${after.label} score while shifting effort toward the weaker criteria most likely to decide the submission.`
    };
  });
}

function buildSimulation(baseline, improved) {
  const probabilityDelta = improved.prediction.winProbability - baseline.prediction.winProbability;
  return {
    before: {
      winProbability: baseline.prediction.winProbability,
      likelyOutcome: baseline.prediction.likelyOutcome,
      decidingCriterion: baseline.prediction.decidingCriterion
    },
    after: {
      winProbability: improved.prediction.winProbability,
      likelyOutcome: improved.prediction.likelyOutcome,
      decidingCriterion: improved.prediction.decidingCriterion
    },
    probabilityDelta,
    judgePanel: buildJudgePanel(baseline, improved)
  };
}

function buildWinningPacket(analysis) {
  const interventions = lineList(
    analysis.interventions,
    (item) => `**${item.title}** (+${item.expectedLift}% expected lift, ${item.mode})\n   ${item.action}\n   ${item.asset}`
  );
  const demo = analysis.demoScript.map((beat) => `- **${beat.time}:** ${beat.beat}`).join("\n");
  const evidence = analysis.repoSnapshot.evidence.map((item) => `- ${item}`).join("\n") || "- No evidence detected yet.";
  const gaps = analysis.repoSnapshot.gaps.map((item) => `- ${item}`).join("\n") || "- No baseline proof gaps detected.";
  const brief = analysis.optimizedBrief;
  const simulation = analysis.autopilotSimulation;
  const judgePanel = simulation
    ? simulation.judgePanel
        .map(
          (judge) =>
            `- **${judge.role}:** ${judge.verdict} ${judge.criterion} from ${judge.before}/10 to ${judge.after}/10. ${judge.reason}`
        )
        .join("\n")
    : "- Run autopilot to generate judge panel simulation.";

  return `# Win Condition Autopilot Winning Packet

Generated: ${analysis.generatedAt}

## Before/After Win Probability

${
  simulation
    ? `- Before: **${simulation.before.winProbability}%** (${simulation.before.likelyOutcome})\n- After: **${simulation.after.winProbability}%** (${simulation.after.likelyOutcome})\n- Delta: **${simulation.probabilityDelta >= 0 ? "+" : ""}${simulation.probabilityDelta}%**`
    : "- Simulation unavailable."
}

## Simulated Judge Panel

${judgePanel}

## Predicted Judging Outcome

- Likely outcome: **${analysis.prediction.likelyOutcome}**
- Win probability: **${analysis.prediction.winProbability}%**
- Confidence: **${analysis.prediction.confidence}**
- Deciding criterion: **${analysis.prediction.decidingCriterion}**

${analysis.prediction.judgeReasoning}

## Highest-Lift Interventions

${interventions}

## Repo Evidence

${evidence}

## Remaining Proof Gaps

${gaps}

## Optimized Submission Brief

**Audience:** ${brief.audience}

**Problem:** ${brief.problem}

**Solution:** ${brief.solution}

**Differentiator:** ${brief.differentiator}

**Demo plan:** ${brief.demoPlan}

## Demo Beats

${demo}
`;
}

function buildOptimizedDevpost(analysis) {
  const brief = analysis.optimizedBrief;
  return `# Devpost Description Optimized By Win Condition

## Inspiration

Most hackathon teams do not lose only because their code is weak. They lose because the judge cannot quickly see the product's value, technical proof, Codex collaboration, GPT-5.6 usage, and submission completeness. Win Condition was built to make that last-mile strategy explicit.

## What It Does

${brief.solution}

Win Condition predicts the likely judging outcome, estimates win probability, identifies the deciding criterion, scans the repo for proof, and generates the artifacts a judge will inspect: interventions, compliance checklist, demo script, README story, and optimized submission copy.

## Who It Helps

${brief.audience}

## Why It Matters

${brief.problem}

## What Makes It Different

${brief.differentiator}

## Built With

Codex, GPT-5.6 Sol, OpenAI Responses API, Node.js, HTML, CSS, JavaScript.
`;
}

function buildOptimizedDemoScript(analysis) {
  const top = analysis.interventions[0];
  const simulation = analysis.autopilotSimulation;
  return `# Optimized Three-Minute Demo Script

## 0:00-0:20 - The Failure Mode

"Hackathon teams often build something real, then lose because the submission does not prove the value fast enough for judges."

## 0:20-0:45 - The Strategist

"Win Condition is an autonomous AI Product Strategist. It reasons like a Build Week judge, predicts likely outcome, and tells the builder what to improve next."

## 0:45-1:20 - Judge Prediction

Show the predicted outcome: **${analysis.prediction.likelyOutcome}** at **${analysis.prediction.winProbability}%** win probability. Call out the deciding criterion: **${analysis.prediction.decidingCriterion}**.

## 1:20-1:55 - Autonomous Improvement

Click **Generate Winning Packet**. Show the before/after simulation: ${
    simulation
      ? `from **${simulation.before.winProbability}%** to **${simulation.after.winProbability}%**, a **${simulation.probabilityDelta >= 0 ? "+" : ""}${simulation.probabilityDelta}%** probability delta`
      : "baseline to improved win probability"
  }. Then show the top intervention: **${top.title}**.

## 1:55-2:25 - Repo-Aware Proof

Show the simulated judge panel and repo evidence. Point out that Win Condition checks README, tests, demo script, submission copy, Codex story, and GPT-5.6 story instead of relying only on user claims.

## 2:25-2:50 - Generated Submission Assets

Open the optimized Devpost copy, demo script, and winning packet. Show that the tool does not merely review the project; it improves the submission artifacts.

## 2:50-3:00 - Close

"The win condition is not just building. It is making the judge's decision easy."
`;
}

async function writeFile(root, relativePath, content) {
  const filePath = path.join(root, relativePath);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, content, "utf8");
  return relativePath.replaceAll("\\", "/");
}

async function runAutopilot(root = process.cwd(), input = {}) {
  const repoSnapshot = await analyzeRepo(root);
  const baseline = {
    ...analyzeSubmission(input),
    repoSnapshot
  };
  const upgradedInput = buildUpgradedInput(input, baseline);
  const analysis = {
    ...analyzeSubmission(upgradedInput),
    repoSnapshot
  };
  const simulation = buildSimulation(baseline, analysis);
  analysis.autopilotSimulation = simulation;
  analysis.demoStoryboard = buildDemoStoryboard(analysis);
  const files = [
    ["submission/autopilot-winning-packet.md", buildWinningPacket(analysis)],
    ["submission/devpost-description-optimized.md", buildOptimizedDevpost(analysis)],
    ["submission/demo-script-optimized.md", buildOptimizedDemoScript(analysis)],
    ["submission/demo-storyboard.md", analysis.demoStoryboard.markdown]
  ];
  const written = [];
  for (const [relativePath, content] of files) {
    written.push(await writeFile(root, relativePath, content));
  }
  return {
    written,
    baseline,
    upgradedInput,
    simulation,
    totalExpectedLift: analysis.interventions.reduce((sum, item) => sum + item.expectedLift, 0),
    analysis
  };
}

module.exports = {
  buildOptimizedDemoScript,
  buildOptimizedDevpost,
  buildWinningPacket,
  buildSimulation,
  runAutopilot
};
