const Docker = require("dockerode");

const docker = new Docker();

const createContainer = async () => {
  const container = await docker.createContainer({
    Image: "node:22",

    // Execute runner.sh instead of solution.js directly
    Cmd: ["sh", "/app/runner.sh"],

    WorkingDir: "/app",

    AttachStdout: true,
    AttachStderr: true,
    AttachStdin: true,

    OpenStdin: true,
    StdinOnce: true,

    Tty: false,

    HostConfig: {
      AutoRemove: false,

      NetworkMode: "none",

      Memory: 256 * 1024 * 1024,

      CpuPeriod: 100000,
      CpuQuota: 100000,
    },
  });

  return container;
};

module.exports = createContainer;