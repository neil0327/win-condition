const DEFAULT_RUBRIC = require("../data/build-week-rubric.json");

const DEFAULT_INPUT = {
  title: "Win Condition",
  track: "Developer Tools",
  audience: "Hackathon builders, indie developers, and small teams using Codex under time pressure.",
  problem:
    "Hackathon teams often build hard but submit weakly: the demo misses the rubric, the README lacks judge-ready setup, and the Codex/GPT story is vague.",
  solution:
    "An autonomous AI Product Strategist that reasons like a Build Week judge, predicts likely outcome, ranks interventions by expected win-probability lift, applies a stronger submission strategy, and generates judge-ready artifacts.",
  codexUsage:
    "Codex researched the rules, selected the product strategy, created the architecture, implemented the app, wrote tests and docs, and prepared submission assets.",
  gptUsage:
    "GPT-5.6 powers structured critique and asset drafting when an API key is present; the local rubric engine keeps the product runnable for judges without credentials.",
  differentiator:
    "Unlike generic pitch generators or AI reviewers, Win Condition is rubric-native, repo-aware, intervention-driven, and built around the exact artifacts a judge sees.",
  demoPlan:
    "Start with a weak submission, run the judge prediction, show the deciding criterion, generate the winning packet, then apply the strategist upgrade and export the improved demo script and README section.",
  repositoryReadiness:
    "Zero-dependency Node server, deterministic demo mode, tests, README, sample rubric, and submission materials.",
  risks:
    "Could be mistaken for a static checklist unless the demo shows the analyzer adapting to different inputs and producing concrete next actions."
};

const KEYWORDS = {
  technicalImplementation: [
    "api",
    "codex",
    "gpt",
    "test",
    "architecture",
    "repository",
    "structured",
    "export",
    "workflow",
    "implementation"
  ],
  design: [
    "experience",
    "flow",
    "interface",
    "demo",
    "polish",
    "coherent",
    "runnable",
    "feedback",
    "export",
    "guided"
  ],
  impact: [
    "audience",
    "problem",
    "teams",
    "developers",
    "judges",
    "time",
    "specific",
    "real",
    "workflow",
    "evidence"
  ],
  novelty: [
    "rubric",
    "judge",
    "submission",
    "evidence",
    "war room",
    "codex",
    "differentiator",
    "novel",
    "meta",
    "adaptive"
  ]
};

const FIELD_WEIGHTS = {
  title: 0.5,
  audience: 1,
  problem: 1.2,
  solution: 1.4,
  codexUsage: 1.4,
  gptUsage: 1.2,
  differentiator: 1.2,
  demoPlan: 1,
  repositoryReadiness: 1,
  risks: 0.6
};

function normalizeInput(input = {}) {
  return {
    ...DEFAULT_INPUT,
    ...Object.fromEntries(
      Object.entries(input).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])
    )
  };
}

function textFor(input) {
  return Object.entries(FIELD_WEIGHTS)
    .map(([field, weight]) => `${String(input[field] || "").repeat(Math.max(1, Math.round(weight * 2)))}`)
    .join("\n")
    .toLowerCase();
}

function countHits(text, terms) {
  return terms.reduce((count, term) => count + (text.includes(term.toLowerCase()) ? 1 : 0), 0);
}

function completenessScore(input) {
  const fields = Object.keys(FIELD_WEIGHTS);
  const filled = fields.filter((field) => String(input[field] || "").length >= 24).length;
  return filled / fields.length;
}

function criterionScore(criterion, input) {
  const haystack = textFor(input);
  const hits = countHits(haystack, KEYWORDS[criterion.id] || []);
  const keywordRatio = Math.min(1, hits / 7);
  const completeness = completenessScore(input);
  const codexBoost = /codex/i.test(input.codexUsage || "") ? 0.08 : 0;
  const gptBoost = /gpt-?5\.?6|gpt/i.test(input.gptUsage || "") ? 0.08 : 0;
  const raw = 4.2 + keywordRatio * 3.7 + completeness * 1.4 + codexBoost + gptBoost;
  return Math.max(1, Math.min(10, Number(raw.toFixed(1))));
}

function gradeFor(score) {
  if (score >= 8.8) return "Prize-ready";
  if (score >= 7.6) return "Strong";
  if (score >= 6.4) return "Promising";
  return "Needs focus";
}

function evidenceFor(criterionId, input) {
  const evidence = {
    technicalImplementation: [
      input.repositoryReadiness,
      input.codexUsage,
      input.gptUsage
    ],
    design: [
      input.demoPlan,
      input.solution,
      "The interface should make the judge's next click obvious from first load to export."
    ],
    impact: [
      input.audience,
      input.problem,
      "The submission should quantify why this audience loses time or quality today."
    ],
    novelty: [
      input.differentiator,
      "The idea is strongest when framed as judge-facing evidence automation, not generic brainstorming."
    ]
  };
  return (evidence[criterionId] || []).filter(Boolean).slice(0, 3);
}

function recommendationsFor(criterionId, score, input) {
  const recs = {
    technicalImplementation: [
      "Show the optional GPT-5.6 path and the deterministic fallback in the demo so judges see both real AI integration and reliable testability.",
      "Keep tests visible in the repository and mention zero-dependency architecture as a deliberate reliability choice.",
      "Add one export artifact generated from the current analysis so the implementation has a tangible output."
    ],
    design: [
      "Make the first screen a working cockpit, not a landing page.",
      "Use a single analyze-to-export flow with clear progress and no hidden setup.",
      "Keep generated assets editable so the product feels like a tool, not a static report."
    ],
    impact: [
      "Name the audience tightly: builders who finish projects but lose points in submission quality.",
      "Tie every recommendation to one of the four judging criteria.",
      "Use Build Week itself as the first case study and dogfooding proof."
    ],
    novelty: [
      "Lead with rubric-native evidence scoring instead of generic pitch coaching.",
      "Emphasize that the tool optimizes the exact artifacts judges consume: video, README, repo, and test path.",
      "Show a before/after score delta during the demo to make the concept memorable."
    ]
  };
  const selected = recs[criterionId] || [];
  return score >= 8.5 ? selected.slice(1, 3) : selected;
}

function buildChecklist(input) {
  return DEFAULT_RUBRIC.submissionRequirements.map((label) => {
    const lower =
      `${input.title} ${input.track} ${input.audience} ${input.problem} ${input.solution} ${input.codexUsage} ${input.gptUsage} ${input.demoPlan} ${input.repositoryReadiness} ${input.differentiator}`.toLowerCase();
    let status = "needs-proof";
    if (/chosen category/i.test(label) && DEFAULT_RUBRIC.tracks.includes(input.track)) status = "covered";
    if (/text description/i.test(label) && input.problem.length > 40 && input.solution.length > 60) status = "covered";
    if (/working|runnable|server|test|repository|zero-dependency/.test(lower) && /working project/i.test(label)) {
      status = "covered";
    }
    if (/demo|video|script/.test(lower) && /demo video/i.test(label)) status = "covered";
    if (/repository|github|repo|source/.test(lower) && /Code repository URL/i.test(label)) status = "draft";
    if (/readme|setup|sample/.test(lower) && /README/i.test(label)) status = "covered";
    if (/codex/.test(lower) && /Codex Session/i.test(label)) status = "draft";
    if (/gpt|codex/.test(lower) && /Codex and GPT-5.6/i.test(label)) status = "covered";
    return { label, status };
  });
}

function buildDemoScript(input, scores) {
  const weakest = [...scores].sort((a, b) => a.score - b.score)[0];
  return [
    {
      time: "0:00-0:20",
      beat: `Open with the problem: ${input.problem}`
    },
    {
      time: "0:20-0:50",
      beat: `Show the live analyzer loaded with "${input.title}" in the ${input.track} track.`
    },
    {
      time: "0:50-1:30",
      beat: `Run the analysis and call out the weakest criterion: ${weakest.label} at ${weakest.score}/10.`
    },
    {
      time: "1:30-2:10",
      beat: "Apply the top recommendation, rerun or explain the improvement, then export the README and demo script assets."
    },
    {
      time: "2:10-2:45",
      beat: `Close with Codex/GPT-5.6 collaboration: ${input.codexUsage} ${input.gptUsage}`
    }
  ];
}

function buildReadmeSection(input, scores) {
  const average = averageScore(scores);
  return `## Build Week Story

${input.title} is a ${input.track} submission for ${input.audience}

Problem: ${input.problem}

Solution: ${input.solution}

Codex collaboration: ${input.codexUsage}

GPT-5.6 usage: ${input.gptUsage}

Rubric readiness: ${average}/10 overall. The strongest criterion is ${scores.reduce((best, item) => item.score > best.score ? item : best, scores[0]).label}; the next improvement target is ${scores.reduce((weak, item) => item.score < weak.score ? item : weak, scores[0]).label}.`;
}

function clamp(number, min, max) {
  return Math.max(min, Math.min(max, number));
}

function averageScore(scores) {
  const total = scores.reduce((sum, item) => sum + item.score, 0);
  return Number((total / scores.length).toFixed(1));
}

function statusCounts(checklist) {
  return checklist.reduce(
    (counts, item) => {
      counts[item.status] = (counts[item.status] || 0) + 1;
      return counts;
    },
    { covered: 0, draft: 0, "needs-proof": 0 }
  );
}

function buildPrediction(scores, checklist, input) {
  const average = averageScore(scores);
  const lowest = scores.reduce((weak, item) => (item.score < weak.score ? item : weak), scores[0]);
  const counts = statusCounts(checklist);
  const evidencePenalty = counts["needs-proof"] * 3.8 + counts.draft * 1.4;
  const variance = Math.max(...scores.map((item) => item.score)) - lowest.score;
  const clarityBoost = /judge|rubric|submission|evidence|demo/i.test(
    `${input.solution} ${input.differentiator} ${input.demoPlan}`
  )
    ? 5
    : 0;
  const rawProbability = average * 9.2 + clarityBoost - evidencePenalty - variance * 2.5 - 28;
  const winProbability = Math.round(clamp(rawProbability, 3, 82));
  const likelyOutcome =
    winProbability >= 62
      ? "category contender"
      : winProbability >= 42
        ? "finalist threat after focused polish"
        : winProbability >= 24
          ? "middle of the pack"
        : "unlikely to place without a strategic pivot";
  const audience = input.audience.replace(/[.!?\s]+$/g, "");

  return {
    winProbability,
    likelyOutcome,
    confidence: counts["needs-proof"] <= 2 ? "medium-high" : "medium",
    decidingCriterion: lowest.label,
    judgeReasoning:
      `A Build Week judge is likely to reward the project if the demo proves ${scores[0].label} quickly and the narrative makes ${audience} feel specific. ` +
      `The current deciding constraint is ${lowest.label}: it is the easiest place for a tied submission to lose separation. ` +
      `Win probability is capped by ${counts["needs-proof"]} proof gaps in the required submission checklist.`
  };
}

function buildOptimizedBrief(input, scores) {
  const weakest = scores.reduce((weak, item) => (item.score < weak.score ? item : weak), scores[0]);
  const audience = input.audience.includes("developers")
    ? input.audience
    : `${input.audience} Developers and builders under deadline pressure.`;

  return {
    title: input.title,
    track: input.track,
    audience,
    problem:
      input.problem.length > 80
        ? input.problem
        : `${input.problem} The deeper failure is that judges cannot see the project's evidence, tradeoffs, and Codex/GPT-5.6 contribution fast enough to score it highly.`,
    solution:
      input.solution.length > 110 && /judge|rubric|evidence|submission/i.test(input.solution)
        ? input.solution
        : `${input.solution} It acts as an autonomous AI Product Strategist that reasons from the judging rubric, predicts likely outcome, identifies evidence gaps, and generates the next project improvements most likely to increase submission score.`,
    differentiator:
      input.differentiator.length > 80 && /rubric|judge|evidence/i.test(input.differentiator)
        ? input.differentiator
        : `${input.differentiator} The key difference is judge-mode strategy: every recommendation is tied to rubric weight, proof quality, expected probability lift, and demo-visible impact.`,
    demoPlan:
      `Open with the weak submission state, run the judge prediction, show ${weakest.label} as the deciding criterion, apply the highest-lift intervention, then export the improved README and three-minute demo script.`
  };
}

function intervention(id, title, criterion, expectedLift, effort, mode, action, asset) {
  return { id, title, criterion, expectedLift, effort, mode, action, asset };
}

function buildInterventions(input, scores, checklist, optimizedBrief) {
  const weakest = [...scores].sort((a, b) => a.score - b.score);
  const missing = checklist.filter((item) => item.status !== "covered");
  const interventions = [
    intervention(
      "demo-before-after",
      "Create a before/after judge moment",
      "Design",
      9,
      "medium",
      "auto-generate",
      "Rewrite the demo so judges see a weak submission become prize-ready inside the product.",
      `Before: A generic AI reviewer gives advice after the builder asks for feedback.\n\nAfter: ${optimizedBrief.solution} The demo shows the strategist predicting the judging outcome, applying a concrete improvement, and writing the winning packet back into the repo.`
    ),
    intervention(
      "codex-proof",
      "Make Codex collaboration undeniable",
      "Technological Implementation",
      /codex/i.test(input.codexUsage) ? 5 : 11,
      "low",
      "auto-generate",
      "Add a README section and demo beat that names where Codex researched, architected, implemented, tested, and refined the product.",
      `Codex evidence: ${input.codexUsage || "Codex researched the rules, built the architecture, implemented the app, wrote tests, and prepared submission assets."}`
    ),
    intervention(
      "judge-probability",
      "Lead with predicted judging outcome",
      weakest[0].label,
      8,
      "low",
      "auto-generate",
      "Show a probability score, deciding criterion, and confidence so the tool behaves like a strategist rather than a validator.",
      `Deciding criterion: ${weakest[0].label}. Strongest immediate move: ${weakest[0].recommendations[0]}`
    ),
    intervention(
      "submission-gap-closure",
      "Close required submission proof gaps",
      "Baseline viability",
      Math.max(4, missing.length * 3),
      "low",
      "guided",
      "Resolve missing proof items before adding features because Stage One is pass/fail.",
      missing.map((item) => item.label).join("\n")
    ),
    intervention(
      "impact-specificity",
      "Make impact concrete enough to believe",
      "Potential Impact",
      /real|specific|deadline|developers|teams/i.test(input.audience + input.problem) ? 4 : 10,
      "medium",
      "auto-generate",
      "Replace broad usefulness claims with a specific builder failure mode and a measurable last-mile workflow.",
      optimizedBrief.problem
    ),
    intervention(
      "novelty-frame",
      "Defend novelty in one sentence",
      "Quality of the Idea",
      /generic/i.test(input.risks) || input.differentiator.length < 90 ? 8 : 5,
      "low",
      "auto-generate",
      "Frame the product as autonomous product strategy over repo, rules, and judge-visible assets.",
      optimizedBrief.differentiator
    )
  ];

  return interventions
    .filter((item) => item.expectedLift > 0)
    .sort((a, b) => b.expectedLift - a.expectedLift)
    .slice(0, 6);
}

function analyzeSubmission(input = {}) {
  const normalized = normalizeInput(input);
  const scores = DEFAULT_RUBRIC.criteria.map((criterion) => {
    const score = criterionScore(criterion, normalized);
    return {
      id: criterion.id,
      label: criterion.label,
      weight: criterion.weight,
      score,
      grade: gradeFor(score),
      evidence: evidenceFor(criterion.id, normalized),
      recommendations: recommendationsFor(criterion.id, score, normalized)
    };
  });
  const average = averageScore(scores);
  const readiness =
    average >= 8.6 ? "Prize contender" : average >= 7.4 ? "Submission-ready after polish" : "Needs focused iteration";
  const checklist = buildChecklist(normalized);
  const optimizedBrief = buildOptimizedBrief(normalized, scores);
  const prediction = buildPrediction(scores, checklist, normalized);
  const interventions = buildInterventions(normalized, scores, checklist, optimizedBrief);

  return {
    source: "local-rubric-engine",
    generatedAt: new Date().toISOString(),
    project: {
      title: normalized.title,
      track: normalized.track,
      audience: normalized.audience
    },
    average,
    readiness,
    prediction,
    scores,
    checklist,
    interventions,
    optimizedBrief,
    demoScript: buildDemoScript(normalized, scores),
    readmeSection: buildReadmeSection(normalized, scores),
    nextActions: scores
      .flatMap((score) => score.recommendations.map((text) => ({ criterion: score.label, text, score: score.score })))
      .sort((a, b) => a.score - b.score)
      .slice(0, 6)
      .map(({ criterion, text }) => ({ criterion, text }))
  };
}

module.exports = {
  DEFAULT_INPUT,
  DEFAULT_RUBRIC,
  analyzeSubmission,
  normalizeInput
};
