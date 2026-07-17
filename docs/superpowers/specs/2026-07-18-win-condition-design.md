# Win Condition Design

## Goal

Build a Developer Tools submission for OpenAI Build Week that helps Codex builders maximize probability of winning by turning the published rubric into an autonomous AI Product Strategist.

## Competition Constraints

OpenAI Build Week submissions need a working project built with Codex and GPT-5.6, a category, text description, public YouTube demo under three minutes, repository URL, README describing Codex collaboration, and a `/feedback` Codex Session ID. Judging equally weights Technological Implementation, Design, Potential Impact, and Quality of the Idea after a pass/fail theme/tool-use screen.

## Product Concept

Win Condition accepts a project brief and evaluates it through the Build Week judging lens. It predicts likely judging outcome, estimates win probability, identifies the deciding criterion, ranks autonomous interventions by expected lift, rewrites the brief, and produces a scorecard, missing-evidence checklist, demo script, and README story. It runs without credentials using a deterministic strategist engine, and optionally enriches critique with GPT-5.6 through the Responses API.

## Architecture

- `src/scoring.js`: deterministic strategist model, normalization, scoring, prediction, intervention ranking, brief optimization, checklist generation, demo script, README section.
- `src/repoSnapshot.js`: conservative repo scanner that detects judge-visible proof in README, tests, docs, and submission files.
- `server.js`: zero-dependency Node HTTP server, static file hosting, `/api/health`, `/api/analyze`, optional OpenAI Responses API adapter.
- `public/`: dense, polished web cockpit for editing a brief, running analysis, and exporting assets.
- `submission/`: ready-to-edit Devpost copy, demo script, and testing instructions.

## User Flow

The first screen is the working tool. A sample is preloaded. The user edits the project brief, clicks Analyze, reads the predicted outcome and win probability, applies the strategist upgrade, then switches tabs to export interventions, checklist, demo script, or README copy.

## Error Handling

The app never requires OpenAI credentials to run. If GPT-5.6 mode is requested but the server has no key, the checkbox is disabled. If the API request fails, the server returns the local analysis plus `aiError` metadata.

## Testing

Node's built-in test runner verifies that all four Build Week criteria are present, stronger evidence improves technical scoring, normalization preserves defaults, generated assets are included, and repo evidence is detected from project files.
