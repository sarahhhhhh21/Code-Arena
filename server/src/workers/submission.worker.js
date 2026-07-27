const { Worker } = require("bullmq");
const redis = require("../config/redis");
const prisma = require("../config/prisma");
const executeJavaScript = require("../executors/javascript.executor");

const worker = new Worker(
  "submissionQueue",
  async (job) => {
    console.log("Running Submission");

    const { submissionId } = job.data;

    const submission = await prisma.submission.findUnique({
      where: {
        id: submissionId,
      },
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

    let verdict = "ACCEPTED";

    const startTime = Date.now();

    // Delete old results if they exist
    await prisma.submissionResult.deleteMany({
      where: {
        submissionId,
      },
    });

    for (const testCase of testCases) {
      const result = await executeJavaScript(
        submission.code,
        testCase.input,
        2000
      );

      let passed = false;
      let actualOutput = "";

      if (result.timedOut) {
        verdict = "TIME_LIMIT_EXCEEDED";
      } else if (result.error) {
        verdict = result.error.includes("SyntaxError")
          ? "COMPILATION_ERROR"
          : "RUNTIME_ERROR";

        actualOutput = result.error;
      } else {
        actualOutput = result.output.trim();

        if (
          actualOutput ===
          testCase.expectedOutput.trim()
        ) {
          passed = true;
        } else {
          verdict = "WRONG_ANSWER";
        }
      }

      await prisma.submissionResult.create({
        data: {
          submissionId,

          testCaseInput: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput,

          passed,
        },
      });

      if (!passed) break;
    }

    const executionMs = Date.now() - startTime;

    await prisma.submission.update({
      where: {
        id: submissionId,
      },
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
      where: {
        id: job.data.submissionId,
      },
      data: {
        status: "RUNTIME_ERROR",
      },
    });
  }
});

module.exports = worker;