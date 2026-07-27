const tar = require("tar-stream");

const copyFiles = async (container, code, input = "") => {
  const pack = tar.pack();

  // solution.js
  pack.entry(
    {
      name: "solution.js",
    },
    code
  );

  // input.txt
  pack.entry(
    {
      name: "input.txt",
    },
    input
  );

  // runner.sh
  pack.entry(
    {
      name: "runner.sh",
      mode: 0o755,
    },
    `#!/bin/sh
node solution.js < input.txt`
  );

  pack.finalize();

  await container.putArchive(pack, {
    path: "/app",
  });
};

module.exports = copyFiles;