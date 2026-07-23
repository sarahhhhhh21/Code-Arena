const prisma = require("../config/prisma");

const createSubmission = async (userId, data) => {
  const submission = await prisma.submission.create({
    data: {
      userId,
      problemId: data.problemId,
      language: data.language,
      code: data.code,
    },
  });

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
