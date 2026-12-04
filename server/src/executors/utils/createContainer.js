const Docker = require("dockerode");

const docker = new Docker();

const createContainer = async (
  image = "node:22",
  cmd = ["sh", "/app/runner.sh"]
) => {
  const container = await docker.createContainer({
    
    Image: image,
    Cmd: cmd,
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