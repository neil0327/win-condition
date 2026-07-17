# Testing Instructions

## Local Demo Mode

1. Install Node.js 20 or newer.
2. Run `npm start`.
3. Open `http://localhost:5173`.
4. Click **Analyze**. The sample project is preloaded.
5. Inspect the scorecard, next actions, checklist, demo script, README tab, and JSON export.
6. Click **Generate Winning Packet** to see the before/after probability simulation, judge panel, and written submission artifacts.

## CLI Autopilot

Run:

```bash
npm run autopilot
```

This generates `submission/autopilot-winning-packet.md`, `submission/devpost-description-optimized.md`, `submission/demo-script-optimized.md`, and `submission/demo-storyboard.md`.

## Optional GPT-5.6 Mode

1. Set `OPENAI_API_KEY` in the environment.
2. Optionally set `OPENAI_MODEL=gpt-5.6-sol`.
3. Run `npm start`.
4. Enable **Use GPT-5.6 critique when server key is available**.
5. Click **Analyze** again.

If the OpenAI request fails, the app falls back to the local rubric engine and shows the API error in the response source metadata.
