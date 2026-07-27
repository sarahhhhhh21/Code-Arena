const { PassThrough } = require("stream");
const Docker = require("dockerode");

const docker = new Docker();

const runContainer = async (
  container,
  input = "",
  timeLimit = 2000
) => {
  await container.start();

  let timedOut = false;

  const timeout = setTimeout(async () => {
    timedOut = true;

    try {
      await container.kill();
    } catch {}
  }, timeLimit);

  await container.wait();

  clearTimeout(timeout);

  const logs = await container.logs({
    stdout: true,
    stderr: true,
  });

  const output = logs.toString("utf8");

  // Docker multiplexes stdout/stderr, strip header bytes
  const cleanOutput = output.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,
    ""
  );

  return {
    timedOut,
    output: cleanOutput.trim(),
    error: cleanOutput.includes("Error")
      ? cleanOutput.trim()
      : "",
  };
};

module.exports = runContainer;