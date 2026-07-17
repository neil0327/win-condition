const fs = require("node:fs/promises");
const path = require("node:path");

const TEXT_EXTENSIONS = new Set([".md", ".txt", ".json", ".js", ".css", ".html"]);

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listFiles(root, limit = 160) {
  const results = [];

  async function walk(dir) {
    if (results.length >= limit) return;
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (results.length >= limit) return;
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else {
        results.push(fullPath);
      }
    }
  }

  await walk(root);
  return results;
}

async function readSmallText(filePath) {
  if (!TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase())) return "";
  const stat = await fs.stat(filePath);
  if (stat.size > 160_000) return "";
  return fs.readFile(filePath, "utf8");
}

function relative(root, filePath) {
  return path.relative(root, filePath).replaceAll("\\", "/");
}

function addSignal(evidence, condition, label, file) {
  if (condition) evidence.push(file ? `${label}: ${file}` : label);
}

async function analyzeRepo(root = process.cwd()) {
  const files = await listFiles(root);
  const relativeFiles = files.map((file) => relative(root, file));
  const readmePath = files.find((file) => /^readme\.md$/i.test(path.basename(file)));
  const packagePath = path.join(root, "package.json");
  const submissionFiles = relativeFiles.filter((file) => file.startsWith("submission/"));
  const testFiles = relativeFiles.filter((file) => /(^|\/)(tests?|__tests__)\//i.test(file) || /\.(test|spec)\.[cm]?[jt]s$/i.test(file));
  const docsFiles = relativeFiles.filter((file) => file.startsWith("docs/"));
  const demoFiles = relativeFiles.filter((file) => /demo|video|script/i.test(file));

  const readme = readmePath ? await readSmallText(readmePath) : "";
  const packageJson = (await exists(packagePath)) ? JSON.parse(await fs.readFile(packagePath, "utf8")) : {};
  const combinedTextParts = [readme];
  for (const file of files.filter((item) => /submission|demo|script|description/i.test(item)).slice(0, 12)) {
    combinedTextParts.push(await readSmallText(file));
  }
  const combinedText = combinedTextParts.join("\n").toLowerCase();

  const signals = {
    hasReadme: Boolean(readmePath),
    hasRunInstructions: /npm start|node server|run locally|localhost|install/i.test(readme),
    hasTests: testFiles.length > 0 || Boolean(packageJson.scripts && packageJson.scripts.test),
    hasDemoScript: demoFiles.length > 0 || /demo script|three-minute|youtube|0:00/i.test(combinedText),
    hasSubmissionCopy: submissionFiles.length > 0,
    hasCodexStory: /codex/i.test(combinedText),
    hasGpt56Story: /gpt-?5\.?6|gpt/i.test(combinedText),
    hasDocs: docsFiles.length > 0
  };

  const evidence = [];
  addSignal(evidence, signals.hasReadme, "README present", readmePath ? relative(root, readmePath) : "");
  addSignal(evidence, signals.hasRunInstructions, "Runnable setup instructions detected", "README.md");
  addSignal(evidence, signals.hasTests, "Test path detected", testFiles[0] || "package.json");
  addSignal(evidence, signals.hasDemoScript, "Demo script or video planning detected", demoFiles[0] || "submission copy");
  addSignal(evidence, signals.hasSubmissionCopy, "Submission materials detected", submissionFiles[0]);
  addSignal(evidence, signals.hasCodexStory, "Codex collaboration story detected", "README/submission");
  addSignal(evidence, signals.hasGpt56Story, "GPT-5.6 usage story detected", "README/submission");

  const gaps = [];
  if (!signals.hasReadme) gaps.push("Add a README with setup, sample data, and judging story.");
  if (!signals.hasRunInstructions) gaps.push("Make the local run path obvious in the README.");
  if (!signals.hasTests) gaps.push("Add or expose tests so technical implementation is judge-verifiable.");
  if (!signals.hasDemoScript) gaps.push("Add a three-minute demo script with Codex/GPT-5.6 beats.");
  if (!signals.hasCodexStory) gaps.push("Explain how Codex accelerated product, engineering, and design decisions.");
  if (!signals.hasGpt56Story) gaps.push("Explain where GPT-5.6 is used in the product, not only during development.");

  return {
    root,
    scannedFiles: files.length,
    signals,
    evidence,
    gaps,
    notableFiles: {
      readme: readmePath ? relative(root, readmePath) : null,
      tests: testFiles.slice(0, 5),
      submission: submissionFiles.slice(0, 5),
      docs: docsFiles.slice(0, 5)
    }
  };
}

module.exports = {
  analyzeRepo
};
