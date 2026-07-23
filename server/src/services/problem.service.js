const prisma = require("../config/prisma");

const createProblem = async (data) => {
  const existingProblem = await prisma.problem.findUnique({
    where: {
      slug: data.slug,
    },
  });

  if (existingProblem) {
    throw new Error("Problem with this slug already exists");
  }

  const problem = await prisma.problem.create({
    data,
  });

  return problem;
};

const getAllProblems = async () => {
  return await prisma.problem.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
};

const getProblemBySlug = async (slug) => {
  const problem = await prisma.problem.findUnique({
    where: {
      slug,
    },
    include: {
      testCases: true,
    },
  });

  if (!problem) {
    throw new Error("Problem not found");
  }

  return problem;
};

const updateProblem = async (id, data) => {
  const problem = await prisma.problem.update({
    where: {
      id,
    },
    data,
  });

  return problem;
};

const deleteProblem = async (id) => {
  await prisma.problem.delete({
    where: {
      id,
    },
  });

  return {
    message: "Problem deleted successfully",
  };
};

module.exports = {
  createProblem,
  getAllProblems,
  getProblemBySlug,
  updateProblem,
  deleteProblem,
};