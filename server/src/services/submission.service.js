
const prisma = require("../config/prisma");
const submissionQueue = require("../queues/submission.queue");

const createSubmission = async (userId, data) => {
  const submission = await prisma.submission.create({
    data: {
      userId,
      problemId: data.problemId,
      language: data.language,
      code: data.code,
      status: "PENDING",
    },
  });

  try {
    await submissionQueue.add("submission", {
      submissionId: submission.id,
    });
  } catch (error) {
    await prisma.submission.update({
      where: { id: submission.id },
      data: { status: "RUNTIME_ERROR" },
    });
    throw error;
  }

  return submission;
};

const getSubmission = async (id, userId) => {
  return prisma.submission.findFirst({
    where: { id, userId },
    include: { problem: true },
  });
};

const getUserSubmissions = async (userId) => {
  return prisma.submission.findMany({
    where: { userId },
    include: { problem: true },
    orderBy: { createdAt: "desc" },
  });
};

// Fetch submission data for AI analysis
const getSubmissionForAnalysis = async (id, userId) => {
  return prisma.submission.findFirst({
    where: { id, userId },
    include: {
      problem: true,
      results: true,
    },
  });
};

module.exports = {
  createSubmission,
  getSubmission,
  getUserSubmissions,
  getSubmissionForAnalysis,
};
