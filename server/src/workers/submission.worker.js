const { Worker } = require("bullmq");
const redis = require("../config/redis");
const prisma = require("../config/prisma");

const executeJavaScript = require("../executors/javascript.executor");
const executeCpp = require("../executors/cpp.executor");
const executePython = require("../executors/python.executor");

const executeCode = async (language, code, input) => {
  switch (language) {
    case "JAVASCRIPT":
      return await executeJavaScript(code, input);

    case "CPP":
      return await executeCpp(code, input);

    case "PYTHON":
      return await executePython(code, input);

    default:
      throw new Error(`Unsupported language: ${language}`);
  }
};

const worker = new Worker(
  "submissionQueue",
  async (job) => {
    console.log("Running Submission");

    const { submissionId } = job.data;

    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        problem: {
          include: {
            testCases: true,
          },
        },
      },
    });

    if (!submission) {
      throw new Error("Submission not found");
    }

    const testCases = submission.problem.testCases;
    if (!testCases || testCases.length === 0) {
      throw new Error("This problem has no configured test cases.");
    }

    // Remove previous results if this job is retried.
    await prisma.submissionResult.deleteMany({
      where: { submissionId },
    });

    let verdict = "ACCEPTED";
    const startTime = Date.now();

    for (const testCase of testCases) {
      const testStartTime = Date.now();

      const result = await executeCode(
        submission.language,
        submission.code,
        testCase.input
      );

      const testExecutionMs = Date.now() - testStartTime;

      let actualOutput = "";
      let passed = false;

      if (result.timedOut) {
         verdict = "TIME_LIMIT_EXCEEDED";
         actualOutput = "Time limit exceeded";
      } else if (result.compilationError) {
          verdict = "COMPILATION_ERROR";
          actualOutput = String(result.error || "Compilation failed");
           console.log("Compilation Error:", result.error);
      } else if (result.runtimeError || result.error) {
         verdict = "RUNTIME_ERROR";
         actualOutput = String(result.error || "Runtime error");
         console.log("Runtime Error:", result.error);
      } else {
        actualOutput = String(result.output || "").trim();

        const expected = testCase.expectedOutput.trim();

        passed = actualOutput === expected;

        console.log("Input:", testCase.isHidden ? "[HIDDEN]" : testCase.input);
        console.log("Expected:", testCase.isHidden ? "[HIDDEN]" : expected);
        console.log("Actual:", testCase.isHidden ? "[HIDDEN]" : actualOutput);

        if (!passed) {
          verdict = "WRONG_ANSWER";
        }
      }

      // Save visible test-case evidence only.
      // Never expose hidden test-case input or expected output to AI.
      if (!testCase.isHidden) {
        await prisma.submissionResult.create({
          data: {
            submissionId,
            testCaseInput: testCase.input,
            expectedOutput: testCase.expectedOutput,
            actualOutput,
            passed,
            executionMs: testExecutionMs,
          },
        });
      }

      if (verdict !== "ACCEPTED") {
        break;
      }
    }

    const executionMs = Date.now() - startTime;

    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        status: verdict,
        executionMs,
      },
    });

    console.log("Final Verdict:", verdict);

    return verdict;
  },
  {
    connection: redis,
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} Completed`);
});

worker.on("failed", async (job, err) => {
  console.error(err);

  if (job?.data?.submissionId) {
    await prisma.submission.update({
      where: { id: job.data.submissionId },
      data: { status: "RUNTIME_ERROR" },
    });
  }
});

module.exports = worker;
``