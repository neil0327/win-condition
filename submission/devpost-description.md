# Devpost Description Draft

## Inspiration

Build Week rewards more than a clever prototype. Judges evaluate technical implementation, product design, potential impact, and novelty, and they also need a clear demo, repository, README, and Codex/GPT-5.6 story. Win Condition was built to solve the exact problem every serious participant faces near the deadline: "Is this actually prize-ready?"

## What It Does

Win Condition is an autonomous AI Product Strategist for Codex builders. You enter a project brief, audience, problem, solution, Codex evidence, GPT-5.6 usage, demo plan, and repo readiness. The app predicts judging outcome, estimates win probability, identifies the deciding criterion, and generates:

- Probability-lifting autonomous interventions.
- A strategist rewrite of the submission brief.
- Repo-aware evidence and proof-gap detection.
- A submission compliance checklist.
- A three-minute demo script.
- A README-ready Build Week story.
- An autopilot packet written back to the repo.
- A before/after win-probability simulation with four judge personas.
- A three-minute demo storyboard aligned to Build Week's own halfway checklist.
- A JSON export for iteration.

It runs in deterministic demo mode for judges and can optionally use GPT-5.6 through the Responses API for structured judge critique.

## How We Built It

The project uses a zero-dependency Node.js server, a deterministic strategist engine, a repo evidence scanner, and a static web UI. The server exposes `/api/analyze`, which always returns a local prediction and enriches it with GPT-5.6 critique when `OPENAI_API_KEY` is present.

Codex researched the rules, selected the Developer Tools strategy, designed the architecture, implemented the app, wrote tests, and prepared the submission materials. GPT-5.6 is used in the product as the optional critique layer that turns local scoring into sharper judge-facing advice.

## Why It Matters

Many hackathon teams do not lose because the code is bad. They lose because the story is unclear, the demo is not aligned with judging, and the README does not make the project easy to test. Win Condition gives builders a practical feedback loop before submission.

## What Makes It Different

This is not a generic pitch generator or checklist. It behaves like a judge-aware product strategist: it predicts outcomes, ranks interventions by expected lift, rewrites the product narrative, and stays focused on the exact artifacts judges consume.

## Built With

Codex, GPT-5.6 Sol, OpenAI Responses API, Node.js, HTML, CSS, JavaScript.
