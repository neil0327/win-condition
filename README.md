# Win Condition

Win Condition is an autonomous AI Product Strategist for teams using Codex and GPT-5.6. It reasons like an OpenAI Build Week judge, predicts likely judging outcomes, identifies the interventions most likely to raise win probability, rewrites weak submission strategy, and generates judge-facing assets: probability-lifting actions, compliance checklist, demo script, and README story.

## Why This Exists

Hackathon builders often finish a working product but lose points in the submission layer. The demo misses the rubric. The README lacks a runnable path. The story says "we used AI" without showing where Codex and GPT-5.6 changed the work.

Win Condition turns the rubric into a working product experience so builders can see what a judge will see before they submit, then automatically improves the project narrative instead of merely pointing out gaps.

## Features

- Judge-mode prediction with likely outcome, win probability, confidence, and deciding criterion.
- Repo-aware evidence detection for README, tests, demo script, submission copy, Codex story, and GPT-5.6 story.
- Autonomous interventions ranked by expected probability lift.
- One-click strategist upgrade that rewrites the brief toward a stronger judging position.
- Autopilot mode that writes a winning packet, optimized Devpost copy, and optimized demo script into `submission/`.
- Before/after win-probability simulation with four judge personas explaining the decision.
- Rubric-native scorecard for Technological Implementation, Design, Potential Impact, and Quality of the Idea.
- Deterministic local analysis so judges can test without credentials.
- Optional GPT-5.6 critique through the OpenAI Responses API when `OPENAI_API_KEY` is set.
- Generated next-action backlog, compliance checklist, three-minute demo script, README section, and JSON export.
- Zero runtime dependencies beyond Node.js.

## Run Locally

Requirements: Node.js 20 or newer.

```bash
npm start
```

Open `http://localhost:5173`.

The app runs in local demo mode by default. To enable GPT-5.6 critique:

```bash
$env:OPENAI_API_KEY="your_api_key_here"
$env:OPENAI_MODEL="gpt-5.6-sol"
npm start
```

## Test

```bash
npm test
```

## Run Autopilot

```bash
npm run autopilot
```

This writes:

- `submission/autopilot-winning-packet.md`
- `submission/devpost-description-optimized.md`
- `submission/demo-script-optimized.md`
- `submission/demo-storyboard.md`

## How Codex Helped

Codex was used as the primary build partner for this project. It researched the OpenAI Build Week rules, mapped the judging criteria to product requirements, chose the Developer Tools strategy, designed the architecture, implemented the zero-dependency Node server, repo evidence scanner, and web UI, wrote the scoring tests, and prepared the README and submission materials.

Key human/product decision: optimize for the judging surface instead of building a generic AI wrapper. The project is intentionally dogfooded: Win Condition produces the same artifacts required for its own submission.

## How GPT-5.6 Is Used

When an API key is available, the server sends the local strategist analysis and submission brief to `gpt-5.6-sol` through the Responses API. GPT-5.6 returns structured judge critique with a summary, judge narrative, and prioritized next actions. If the API is unavailable, the local strategist engine keeps the app fully runnable and testable.

## Submission Track

Developer Tools.

## Testing Notes For Judges

The sample project is loaded automatically. Click **Analyze** to run the local strategist engine. Use **Apply Strategist Upgrade** to let the tool improve the brief and rerun the prediction. Use **Generate Winning Packet** to write optimized submission artifacts and a three-minute storyboard into `submission/`. If `OPENAI_API_KEY` is configured on the server, enable **Use GPT-5.6 critique** and run the analysis again to add model-generated critique.
