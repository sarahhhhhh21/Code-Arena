const prisma = require("../config/prisma");

const createTestCase = async (problemId, data) => {
  return await prisma.testCase.create({
    data: {
      ...data,
      problemId,
    },
  });
};

const getProblemTestCases = async (problemId) => {
  return await prisma.testCase.findMany({
    where: {
      problemId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

const deleteTestCase = async (id) => {
  await prisma.testCase.delete({
    where: {
      id,
    },
  });

  return {
    message: "Test case deleted successfully",
  };
};

module.exports = {
  createTestCase,
  getProblemTestCases,
  deleteTestCase,
};