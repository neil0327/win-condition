const fields = [
  "title",
  "track",
  "audience",
  "problem",
  "solution",
  "codexUsage",
  "gptUsage",
  "differentiator",
  "demoPlan",
  "repositoryReadiness",
  "risks"
];

const sample = {
  title: "Win Condition",
  track: "Developer Tools",
  audience: "Hackathon builders, indie developers, and small teams using Codex under time pressure.",
  problem:
    "Hackathon teams often build hard but submit weakly: the demo misses the rubric, the README lacks judge-ready setup, and the Codex/GPT story is vague.",
  solution:
    "An autonomous AI Product Strategist that reasons like a Build Week judge, predicts likely outcome, ranks interventions by expected win-probability lift, applies a stronger submission strategy, and generates judge-ready artifacts.",
  codexUsage:
    "Codex researched the Build Week rules, selected the product strategy, created the architecture, implemented the app, wrote tests and docs, and prepared submission assets.",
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

let currentAnalysis = null;
let activeTab = "strategy";
let autopilotResult = null;

function $(id) {
  return document.getElementById(id);
}

function getInput() {
  return {
    ...Object.fromEntries(fields.map((field) => [field, $(field).value])),
    aiMode: $("aiMode").checked
  };
}

function setInput(values) {
  for (const field of fields) {
    $(field).value = values[field] || "";
  }
}

async function checkHealth() {
  try {
    const response = await fetch("/api/health");
    const health = await response.json();
    $("serverStatus").textContent = health.ok ? "Server online" : "Server issue";
    $("aiStatus").textContent = health.aiEnabled ? `GPT-5.6 ready: ${health.model}` : "Local demo mode";
    $("aiMode").disabled = !health.aiEnabled;
  } catch (error) {
    $("serverStatus").textContent = "Server offline";
    $("aiStatus").textContent = "Start with npm start";
  }
}

function scoreCard(score) {
  const evidence = score.evidence.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `
    <article class="score-card">
      <h3>${escapeHtml(score.label)}</h3>
      <div class="score-line">
        <div class="meter" aria-hidden="true"><span style="width: ${score.score * 10}%"></span></div>
        <strong>${score.score}/10</strong>
      </div>
      <p><span class="pill">${escapeHtml(score.grade)}</span></p>
      <ul>${evidence}</ul>
    </article>
  `;
}

function renderActions(analysis) {
  $("actionsPanel").innerHTML = `
    <h3>Autonomous Interventions</h3>
    <ul class="intervention-list">
      ${analysis.interventions
        .map(
          (item) => `
          <li class="intervention">
            <strong>${escapeHtml(item.title)}</strong>
            <div class="intervention-meta">
              <span class="pill">${escapeHtml(item.criterion)}</span>
              <span class="pill covered">+${item.expectedLift}% lift</span>
              <span class="pill ${item.mode === "auto-generate" ? "covered" : "draft"}">${escapeHtml(item.mode)}</span>
            </div>
            <p>${escapeHtml(item.action)}</p>
            <div class="asset">${escapeHtml(item.asset)}</div>
          </li>
        `
        )
        .join("")}
    </ul>
    ${analysis.aiSummary ? `<div class="asset">${escapeHtml(analysis.aiSummary)}</div>` : ""}
  `;
}

function renderStrategy(analysis) {
  const optimized = analysis.optimizedBrief;
  const repo = analysis.repoSnapshot;
  const simulation = analysis.autopilotSimulation;
  const evidence = repo ? repo.evidence.map((item) => `<li>${escapeHtml(item)}</li>`).join("") : "";
  const gaps = repo ? repo.gaps.map((item) => `<li>${escapeHtml(item)}</li>`).join("") : "";
  const judgePanel = simulation
    ? simulation.judgePanel
        .map(
          (judge) => `
            <li class="intervention">
              <strong>${escapeHtml(judge.role)}</strong>
              <div class="intervention-meta">
                <span class="pill">${escapeHtml(judge.criterion)}</span>
                <span class="pill ${judge.delta > 0 ? "covered" : "draft"}">${judge.delta >= 0 ? "+" : ""}${judge.delta}</span>
                <span class="pill">${escapeHtml(judge.verdict)}</span>
              </div>
              <p>${escapeHtml(judge.reason)}</p>
            </li>
          `
        )
        .join("")
    : "";
  $("strategyPanel").innerHTML = `
    <h3>Judge-Mode Strategy</h3>
    <p><strong>Likely outcome:</strong> ${escapeHtml(analysis.prediction.likelyOutcome)}</p>
    <p><strong>Deciding criterion:</strong> ${escapeHtml(analysis.prediction.decidingCriterion)}</p>
    <p><strong>Confidence:</strong> ${escapeHtml(analysis.prediction.confidence)}</p>
    <div class="asset">${escapeHtml(analysis.prediction.judgeReasoning)}</div>
    ${
      simulation
        ? `<h3>Before/After Simulation</h3>
          <div class="score-grid">
            <article class="score-card">
              <h3>Before</h3>
              <p><strong>${simulation.before.winProbability}%</strong> win probability</p>
              <p>${escapeHtml(simulation.before.likelyOutcome)}</p>
            </article>
            <article class="score-card">
              <h3>After</h3>
              <p><strong>${simulation.after.winProbability}%</strong> win probability</p>
              <p>${escapeHtml(simulation.after.likelyOutcome)}</p>
            </article>
          </div>
          <p><span class="pill covered">${simulation.probabilityDelta >= 0 ? "+" : ""}${simulation.probabilityDelta}% probability delta</span></p>
          <h3>Simulated Judge Panel</h3>
          <ul class="intervention-list">${judgePanel}</ul>`
        : ""
    }
    ${
      repo
        ? `<h3>Repo Evidence</h3>
          <p><strong>${repo.scannedFiles}</strong> files scanned for judge-visible proof.</p>
          <ul>${evidence || "<li>No concrete evidence detected yet.</li>"}</ul>
          <h3>Proof Gaps</h3>
          <ul>${gaps || "<li>No baseline proof gaps detected.</li>"}</ul>`
        : ""
    }
    ${
      autopilotResult
        ? `<h3>Autopilot Output</h3>
          <p><strong>${autopilotResult.written.length}</strong> files written with <strong>${autopilotResult.totalExpectedLift}%</strong> total expected intervention lift.</p>
          <ul>${autopilotResult.written.map((file) => `<li>${escapeHtml(file)}</li>`).join("")}</ul>`
        : ""
    }
    <h3>Optimized Brief</h3>
    <div class="asset">${escapeHtml(
      `Audience: ${optimized.audience}\n\nProblem: ${optimized.problem}\n\nSolution: ${optimized.solution}\n\nDifferentiator: ${optimized.differentiator}\n\nDemo plan: ${optimized.demoPlan}`
    )}</div>
  `;
}

function renderChecklist(analysis) {
  $("checklistPanel").innerHTML = `
    <h3>Submission Compliance</h3>
    <ul>
      ${analysis.checklist
        .map((item) => `<li><span class="pill ${item.status}">${item.status}</span> ${escapeHtml(item.label)}</li>`)
        .join("")}
    </ul>
  `;
}

function renderDemo(analysis) {
  const text = analysis.demoScript.map((beat) => `${beat.time}  ${beat.beat}`).join("\n\n");
  $("demoPanel").innerHTML = `<h3>Three-Minute Demo Script</h3><div class="asset">${escapeHtml(text)}</div>`;
}

function renderReadme(analysis) {
  $("readmePanel").innerHTML = `<h3>README Section</h3><div class="asset">${escapeHtml(analysis.readmeSection)}</div>`;
}

function renderAnalysis(analysis) {
  currentAnalysis = analysis;
  $("readiness").textContent = analysis.prediction.likelyOutcome;
  $("judgeReasoning").textContent = analysis.prediction.judgeReasoning;
  $("average").textContent = analysis.prediction.winProbability;
  $("scoreGrid").innerHTML = analysis.scores.map(scoreCard).join("");
  renderStrategy(analysis);
  renderActions(analysis);
  renderChecklist(analysis);
  renderDemo(analysis);
  renderReadme(analysis);
}

async function analyze() {
  $("analyze").disabled = true;
  $("analyze").textContent = "Analyzing";
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(getInput())
    });
    const analysis = await response.json();
    autopilotResult = null;
    renderAnalysis(analysis);
    $("aiStatus").textContent = analysis.source.replaceAll("-", " ");
  } finally {
    $("analyze").disabled = false;
    $("analyze").textContent = "Analyze";
  }
}

async function runAutopilot() {
  $("runAutopilot").disabled = true;
  $("runAutopilot").textContent = "Generating";
  try {
    const response = await fetch("/api/autopilot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(getInput())
    });
    autopilotResult = await response.json();
    currentAnalysis = autopilotResult.analysis;
    renderAnalysis(currentAnalysis);
    setActiveTab("strategy");
    $("runAutopilot").textContent = "Winning Packet Written";
    setTimeout(() => {
      $("runAutopilot").textContent = "Generate Winning Packet";
    }, 1800);
  } finally {
    $("runAutopilot").disabled = false;
  }
}

function activeAssetText() {
  if (!currentAnalysis) return "";
  if (activeTab === "strategy") {
    const brief = currentAnalysis.optimizedBrief;
    const repo = currentAnalysis.repoSnapshot;
    return [
      `Likely outcome: ${currentAnalysis.prediction.likelyOutcome}`,
      `Win probability: ${currentAnalysis.prediction.winProbability}%`,
      `Deciding criterion: ${currentAnalysis.prediction.decidingCriterion}`,
      "",
      currentAnalysis.prediction.judgeReasoning,
      "",
      currentAnalysis.autopilotSimulation
        ? [
            "Before/after simulation:",
            `Before: ${currentAnalysis.autopilotSimulation.before.winProbability}% (${currentAnalysis.autopilotSimulation.before.likelyOutcome})`,
            `After: ${currentAnalysis.autopilotSimulation.after.winProbability}% (${currentAnalysis.autopilotSimulation.after.likelyOutcome})`,
            `Delta: ${currentAnalysis.autopilotSimulation.probabilityDelta}%`,
            "",
            "Judge panel:",
            ...currentAnalysis.autopilotSimulation.judgePanel.map(
              (judge) => `${judge.role}: ${judge.verdict} ${judge.criterion} ${judge.before}/10 -> ${judge.after}/10. ${judge.reason}`
            )
          ].join("\n")
        : "",
      "",
      repo ? `Repo evidence:\n${repo.evidence.join("\n")}\n\nProof gaps:\n${repo.gaps.join("\n")}` : "",
      "",
      `Audience: ${brief.audience}`,
      `Problem: ${brief.problem}`,
      `Solution: ${brief.solution}`,
      `Differentiator: ${brief.differentiator}`,
      `Demo plan: ${brief.demoPlan}`
    ].join("\n");
  }
  if (activeTab === "actions") {
    return currentAnalysis.interventions
      .map(
        (item, index) =>
          `${index + 1}. ${item.title} (+${item.expectedLift}%): ${item.action}\n${item.asset}`
      )
      .join("\n\n");
  }
  if (activeTab === "checklist") {
    return currentAnalysis.checklist.map((item) => `[${item.status}] ${item.label}`).join("\n");
  }
  if (activeTab === "demo") {
    return currentAnalysis.demoScript.map((beat) => `${beat.time}  ${beat.beat}`).join("\n\n");
  }
  return currentAnalysis.readmeSection;
}

async function copyAsset() {
  const text = activeAssetText();
  if (!text) return;
  await navigator.clipboard.writeText(text);
  $("copyAsset").textContent = "Copied";
  setTimeout(() => {
    $("copyAsset").textContent = "Copy Active Asset";
  }, 1200);
}

function downloadJson() {
  if (!currentAnalysis) return;
  const blob = new Blob([JSON.stringify(currentAnalysis, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "win-condition-analysis.json";
  link.click();
  URL.revokeObjectURL(url);
}

function setActiveTab(nextTab) {
  activeTab = nextTab;
  for (const button of document.querySelectorAll(".tab")) {
    button.classList.toggle("active", button.dataset.tab === nextTab);
  }
  for (const panel of ["strategy", "actions", "checklist", "demo", "readme"]) {
    $(`${panel}Panel`).classList.toggle("hidden", panel !== nextTab);
  }
}

function applyUpgrade() {
  if (!currentAnalysis) return;
  const brief = currentAnalysis.optimizedBrief;
  $("audience").value = brief.audience;
  $("problem").value = brief.problem;
  $("solution").value = brief.solution;
  $("differentiator").value = brief.differentiator;
  $("demoPlan").value = brief.demoPlan;
  analyze();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

for (const button of document.querySelectorAll(".tab")) {
  button.addEventListener("click", () => setActiveTab(button.dataset.tab));
}

$("loadSample").addEventListener("click", () => setInput(sample));
$("analyze").addEventListener("click", analyze);
$("applyUpgrade").addEventListener("click", applyUpgrade);
$("runAutopilot").addEventListener("click", runAutopilot);
$("copyAsset").addEventListener("click", copyAsset);
$("downloadJson").addEventListener("click", downloadJson);

setInput(sample);
checkHealth();
analyze();
