const createContainer = require("./utils/createContainer");
const copyFiles = require("./utils/copyFiles");
const runContainer = require("./utils/runContainer");
const cleanupContainer = require("./utils/cleanupContainer");

const executeCpp = async (code, input = "") => {
  const container = await createContainer("codearena-cpp", [
    "sh",
    "/app/runner.sh",
  ]);

  try {
    await copyFiles(container, code, input, "cpp");

    const result = await runContainer(container, input);

    return result;
  } finally {
    await cleanupContainer(container);
  }
};

module.exports = executeCpp;