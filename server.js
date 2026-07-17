const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { analyzeSubmission, DEFAULT_RUBRIC } = require("./src/scoring");
const { analyzeRepo } = require("./src/repoSnapshot");
const { runAutopilot } = require("./src/autopilot");

const PORT = Number(process.env.PORT || 5173);
const PUBLIC_DIR = path.join(__dirname, "public");
const MODEL = process.env.OPENAI_MODEL || "gpt-5.6-sol";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(body);
}

async function readRequestBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function extractResponseText(payload) {
  if (payload.output_text) return payload.output_text;
  const text = [];
  for (const item of payload.output || []) {
    for (const content of item.content || []) {
      if (content.type === "output_text" && content.text) text.push(content.text);
      if (content.type === "text" && content.text) text.push(content.text);
    }
  }
  return text.join("\n");
}

function mergeAiAnalysis(localAnalysis, aiPayload) {
  return {
    ...localAnalysis,
    source: "gpt-5.6-plus-local-rubric-engine",
    aiSummary: aiPayload.summary,
    judgeNarrative: aiPayload.judgeNarrative,
    nextActions: Array.isArray(aiPayload.nextActions) && aiPayload.nextActions.length
      ? aiPayload.nextActions.map((text) => ({ criterion: "GPT-5.6 critique", text }))
      : localAnalysis.nextActions
  };
}

async function analyzeWithOpenAI(input, localAnalysis) {
  if (!process.env.OPENAI_API_KEY || input.aiMode !== true) {
    return localAnalysis;
  }

  const schema = {
    type: "object",
    additionalProperties: false,
    properties: {
      summary: { type: "string" },
      judgeNarrative: { type: "string" },
      nextActions: {
        type: "array",
        items: { type: "string" },
        minItems: 3,
        maxItems: 6
      }
    },
    required: ["summary", "judgeNarrative", "nextActions"]
  };

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      reasoning: { effort: "medium" },
      input: [
        {
          role: "system",
          content:
            "You are a severe but constructive hackathon judge. Return only JSON that fits the schema. Focus on concrete, demo-visible improvements."
        },
        {
          role: "user",
          content: JSON.stringify({
            competition: DEFAULT_RUBRIC,
            submission: input,
            localAnalysis
          })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "win_condition_judge_critique",
          schema,
          strict: true
        }
      }
    })
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`OpenAI request failed: ${response.status} ${message}`);
  }

  const payload = await response.json();
  const text = extractResponseText(payload);
  return mergeAiAnalysis(localAnalysis, JSON.parse(text));
}

async function serveStatic(req, res) {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const cleanPath = requestUrl.pathname === "/" ? "/index.html" : decodeURIComponent(requestUrl.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, cleanPath));

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const content = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    res.writeHead(200, {
      "content-type": MIME_TYPES[ext] || "application/octet-stream",
      "cache-control": "no-cache"
    });
    res.end(content);
  } catch (error) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/health") {
      sendJson(res, 200, {
        ok: true,
        model: MODEL,
        aiEnabled: Boolean(process.env.OPENAI_API_KEY)
      });
      return;
    }

    if (req.method === "POST" && req.url === "/api/analyze") {
      const input = await readRequestBody(req);
      const repoSnapshot = await analyzeRepo(__dirname);
      const localAnalysis = {
        ...analyzeSubmission(input),
        repoSnapshot
      };
      try {
        const analysis = await analyzeWithOpenAI(input, localAnalysis);
        sendJson(res, 200, analysis);
      } catch (error) {
        sendJson(res, 200, {
          ...localAnalysis,
          source: "local-rubric-engine-after-ai-error",
          aiError: error.message
        });
      }
      return;
    }

    if (req.method === "POST" && req.url === "/api/autopilot") {
      const input = await readRequestBody(req);
      const result = await runAutopilot(__dirname, input);
      sendJson(res, 200, result);
      return;
    }

    if (req.method === "GET") {
      await serveStatic(req, res);
      return;
    }

    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    sendJson(res, 500, { error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`Win Condition running at http://localhost:${PORT}`);
  console.log(`AI mode: ${process.env.OPENAI_API_KEY ? `enabled with ${MODEL}` : "disabled; using local demo mode"}`);
});
