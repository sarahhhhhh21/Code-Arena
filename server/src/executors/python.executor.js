
const createContainer = require("./utils/createContainer");
const copyFiles = require("./utils/copyFiles");
const runContainer = require("./utils/runContainer");
const cleanupContainer = require("./utils/cleanupContainer");

const executePython = async (code, input = "") => {
  const container = await createContainer("python:3.12-slim", [
    "sh",
    "/app/runner.sh",
  ]);

  try {
    await copyFiles(container, code, input, "python");

    const result = await runContainer(container, input);

    return result;
  } finally {
    await cleanupContainer(container);
  }
};

module.exports = executePython;
