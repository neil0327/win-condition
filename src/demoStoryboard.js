function formatShot(shot) {
  return `### ${shot.time} - ${shot.title}

- Visual: ${shot.visual}
- Voiceover: ${shot.voiceover}
- Caption: ${shot.caption}`;
}

function buildDemoStoryboard(analysis) {
  const simulation = analysis.autopilotSimulation;
  const before = simulation ? simulation.before.winProbability : analysis.prediction.winProbability;
  const after = simulation ? simulation.after.winProbability : analysis.prediction.winProbability;
  const delta = simulation ? simulation.probabilityDelta : 0;
  const topIntervention = analysis.interventions[0];
  const shots = [
    {
      time: "0:00-0:18",
      title: "Deadline Pain",
      visual: "Submission brief with a deliberately weak project story loaded.",
      voiceover: "Most hackathon teams do not lose because nothing works. They lose because judges cannot see the proof fast enough.",
      caption: "The last mile decides the score."
    },
    {
      time: "0:18-0:42",
      title: "Judge Prediction",
      visual: `Win Condition showing ${before}% win probability and the deciding criterion.`,
      voiceover: "Win Condition starts by thinking like a Build Week judge: likely outcome, deciding criterion, confidence, and proof gaps.",
      caption: `Predicted outcome: ${analysis.prediction.likelyOutcome}`
    },
    {
      time: "0:42-1:12",
      title: "Autopilot",
      visual: "Click Generate Winning Packet. The Strategy tab updates with before and after cards.",
      voiceover: "Then Autopilot applies the strategy. It does not just recommend work; it generates the submission assets.",
      caption: "Autopilot writes the winning packet."
    },
    {
      time: "1:12-1:42",
      title: "Before/After Probability",
      visual: `Before ${before}%, after ${after}%, delta ${delta >= 0 ? "+" : ""}${delta}%.`,
      voiceover: "The demo moment is concrete: a visible before and after probability lift with judge personas explaining what changed.",
      caption: `Before/After Probability: ${before}% -> ${after}%`
    },
    {
      time: "1:42-2:10",
      title: "Judge Panel",
      visual: "Simulated judge panel showing Technical, Design, Impact, and Novelty verdicts.",
      voiceover: `The highest-lift move is ${topIntervention.title}. The panel makes the reason legible criterion by criterion.`,
      caption: "Four judges, four criteria, one strategy."
    },
    {
      time: "2:10-2:36",
      title: "Repo Proof",
      visual: "Repo Evidence list plus generated files in the Autopilot Output section.",
      voiceover: "Win Condition checks the repository for README, tests, demo script, submission copy, Codex story, and GPT-5.6 story.",
      caption: "Proof beats claims."
    },
    {
      time: "2:36-2:55",
      title: "Close",
      visual: "Open optimized Devpost copy and demo script in the generated packet.",
      voiceover: "The win condition is not just building. It is making the judge's decision easy.",
      caption: "Build. Prove. Submit stronger."
    }
  ];
  const proofChecklist = [
    "Core functionality is working",
    "Codex session ID is locatable",
    "Rough demo video plan exists",
    "Code repo is ready to share",
    "README explains Codex and GPT-5.6 collaboration"
  ];
  const markdown = `# Demo Storyboard

Total runtime: 2:55

## Proof Checklist

${proofChecklist.map((item) => `- ${item}`).join("\n")}

## Shots

${shots.map(formatShot).join("\n\n")}
`;

  return {
    totalRuntime: "2:55",
    proofChecklist,
    shots,
    markdown
  };
}

module.exports = {
  buildDemoStoryboard
};
