
const copyFiles = async (
  container,
  code,
  input,
  language = "javascript"
) => {
  const pack = require("tar-stream").pack();

  let fileName;
  let runnerScript;

  if (language === "cpp") {
    fileName = "Main.cpp";

    runnerScript = `#!/bin/sh

g++ Main.cpp -o main 2> compile_errors.txt

if [ $? -ne 0 ]; then
    echo "__COMPILE_ERROR__" >&2
    cat compile_errors.txt >&2
    exit 10
fi

/usr/bin/timeout 2s ./main < input.txt
RUN_STATUS=$?

if [ "$RUN_STATUS" -eq 124 ]; then
    echo "__TIME_LIMIT_EXCEEDED__" >&2
    exit 11
fi

if [ "$RUN_STATUS" -ne 0 ]; then
    echo "__RUNTIME_ERROR__" >&2
    exit 12
fi

exit 0`;
  } else if (language === "python") {
    fileName = "solution.py";

    runnerScript = `#!/bin/sh
python3 solution.py < input.txt`;
  } else {
    fileName = "solution.js";

    runnerScript = `#!/bin/sh
node solution.js < input.txt`;
  }

  pack.entry({ name: fileName }, code);

  pack.entry({ name: "input.txt" }, input || "");

  pack.entry(
    {
      name: "runner.sh",
      mode: 0o755,
    },
    runnerScript
  );

  pack.finalize();

  await container.putArchive(pack, {
    path: "/app",
  });
};

module.exports = copyFiles;
