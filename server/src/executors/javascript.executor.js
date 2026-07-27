const createContainer = require("./utils/createContainer");
const copyFiles = require("./utils/copyFiles");
const runContainer = require("./utils/runContainer");
const cleanupContainer = require("./utils/cleanupContainer");

const executeJavaScript = async (
  code,
  input = "",
  timeLimit = 2000
) => {
  const container = await createContainer();

  try {
    // Copy solution.js, input.txt and runner.sh
    await copyFiles(container, code, input);

    // Execute inside Docker
    const result = await runContainer(
      container,
      input,
      timeLimit
    );

    console.log("EXECUTOR RESULT:", result);

    return result;
  } catch (err) {
    console.error("Executor Error:", err);

    return {
      output: "",
      error: err.message,
      timedOut: false,
    };
  } finally {
    await cleanupContainer(container);
  }
};

module.exports = executeJavaScript;