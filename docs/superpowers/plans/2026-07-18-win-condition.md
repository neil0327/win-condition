# Win Condition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable Build Week submission war room that scores projects against the judging rubric and generates submission assets.

**Architecture:** Use a zero-dependency Node HTTP server with a deterministic scoring module and a static web UI. Add optional GPT-5.6 enrichment through the Responses API when `OPENAI_API_KEY` exists.

**Tech Stack:** Node.js 20+, built-in `http`, built-in `node:test`, HTML, CSS, vanilla JavaScript, OpenAI Responses API.

## Global Constraints

Use Codex and GPT-5.6 as first-class submission evidence. Keep the app runnable without credentials. Avoid package installs unless a later feature clearly requires them. Keep the first screen as the working app, not a landing page.

---

### Task 1: Rubric Engine

**Files:**
- Create: `data/build-week-rubric.json`
- Create: `src/scoring.js`
- Test: `tests/scoring.test.js`

**Interfaces:**
- Produces: `analyzeSubmission(input)`, `normalizeInput(input)`, `DEFAULT_INPUT`, `DEFAULT_RUBRIC`

- [x] Write tests for criteria coverage, evidence scoring, normalization, and asset generation.
- [x] Implement deterministic scoring and generated assets.
- [x] Run `npm test`.

### Task 2: Server And GPT-5.6 Adapter

**Files:**
- Create: `server.js`
- Modify: `package.json`

**Interfaces:**
- Consumes: `analyzeSubmission(input)`
- Produces: `GET /api/health`, `POST /api/analyze`

- [x] Implement zero-dependency static server.
- [x] Implement local analysis response.
- [x] Add optional Responses API call using `gpt-5.6-sol`.
- [x] Fall back to local analysis on API errors.

### Task 3: Product UI

**Files:**
- Create: `public/index.html`
- Create: `public/styles.css`
- Create: `public/app.js`

**Interfaces:**
- Consumes: `GET /api/health`, `POST /api/analyze`

- [x] Build dense two-pane cockpit.
- [x] Add sample loading, analysis rendering, tabs, copy, and JSON export.
- [x] Ensure responsive desktop and mobile layouts.

### Task 4: Submission Materials

**Files:**
- Create: `README.md`
- Create: `submission/devpost-description.md`
- Create: `submission/demo-script.md`
- Create: `submission/testing-instructions.md`

**Interfaces:**
- Produces: judge-facing setup, story, and demo assets.

- [x] Write setup and testing instructions.
- [x] Document Codex collaboration and GPT-5.6 product usage.
- [x] Draft Devpost description and demo narration.
