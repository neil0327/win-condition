const { DEFAULT_INPUT } = require("../src/scoring");
const { runAutopilot } = require("../src/autopilot");

runAutopilot(process.cwd(), DEFAULT_INPUT)
  .then((result) => {
    console.log(`Autopilot wrote ${result.written.length} files:`);
    for (const file of result.written) {
      console.log(`- ${file}`);
    }
    console.log(`Total expected intervention lift: ${result.totalExpectedLift}%`);
    console.log(`Predicted outcome: ${result.analysis.prediction.likelyOutcome}`);
    console.log(`Demo storyboard runtime: ${result.analysis.demoStoryboard.totalRuntime}`);
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
