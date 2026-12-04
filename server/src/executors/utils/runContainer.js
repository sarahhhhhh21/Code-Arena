
const runContainer = async (
  container,
  input = "",
  timeLimit = 15000
) => {
  await container.start();

  let timedOut = false;

  const timeout = setTimeout(async () => {
    timedOut = true;

    try {
      await container.kill();
    } catch {}
  }, timeLimit);

  let waitResult;

  try {
    waitResult = await container.wait();
  } finally {
    clearTimeout(timeout);
  }

  const logs = await container.logs({
    stdout: true,
    stderr: true,
  });

  // Decode Docker's multiplexed stdout/stderr stream.
  let stdout = "";
  let stderr = "";

  let offset = 0;

  while (offset + 8 <= logs.length) {
    const streamType = logs[offset];
    const size = logs.readUInt32BE(offset + 4);

    if (offset + 8 + size > logs.length) break;

    const chunk = logs.subarray(offset + 8, offset + 8 + size).toString("utf8");

    if (streamType === 1) stdout += chunk;
    if (streamType === 2) stderr += chunk;

    offset += 8 + size;
  }

  const statusCode = waitResult?.StatusCode;

  if (timedOut) {
    return {
      timedOut: true,
      output: stdout.trim(),
      error: "",
    };
  }

  if (statusCode === 10) {
    return {
      timedOut: false,
      output: "",
      error: stderr.replace("__COMPILE_ERROR__", "").trim(),
      compilationError: true,
    };
  }

  if (statusCode === 11) {
    return {
      timedOut: true,
      output: stdout.trim(),
      error: "",
    };
  }

  if (statusCode === 12) {
    return {
      timedOut: false,
      output: stdout.trim(),
      error: stderr.replace("__RUNTIME_ERROR__", "").trim(),
      runtimeError: true,
    };
  }

  if (statusCode !== 0) {
    return {
      timedOut: false,
      output: stdout.trim(),
      error: stderr.trim() || `Container exited with code ${statusCode}`,
      runtimeError: true,
    };
  }

  return {
    timedOut: false,
    output: stdout.trim(),
    error: "",
  };
};

module.exports = runContainer;
