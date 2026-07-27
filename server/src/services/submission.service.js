const prisma = require("../config/prisma");
const submissionQueue = require("../queues/submission.queue");

const createSubmission = async (userId, data) => {
  // 1. Create submission in database
  const submission = await prisma.submission.create({
    data: {
      userId,
      problemId: data.problemId,
      language: data.language,
      code: data.code,
      status: "PENDING",
    },
  });

  // 2. Add only submissionId to queue
  await submissionQueue.add("submission", {
    submissionId: submission.id,
  });

  // 3. Return created submission
  return submission;
};

const getSubmission = async (id) => {
  return await prisma.submission.findUnique({
    where: {
      id,
    },
    include: {
      problem: true,
    },
  });
};

const getUserSubmissions = async (userId) => {
  return await prisma.submission.findMany({
    where: {
      userId,
    },
    include: {
      problem: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

module.exports = {
  createSubmission,
  getSubmission,
  getUserSubmissions,
};