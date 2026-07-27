const {
  createProblem,
  getAllProblems,
  getProblemBySlug,
  updateProblem,
  deleteProblem,
} = require("../services/problem.service");

const { problemSchema, updateProblemSchema } = require("../validators/problem.validator");

const create = async (req, res, next) => {
  try {
    const data = problemSchema.parse(req.body);

    const problem = await createProblem(data);

    res.status(201).json({
      success: true,
      message: "Problem created successfully",
      data: problem,
    });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const problems = await getAllProblems();

    res.status(200).json({
      success: true,
      data: problems,
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const problem = await getProblemBySlug(req.params.slug);

    res.status(200).json({
      success: true,
      data: problem,
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const data = updateProblemSchema.parse(req.body);

    const problem = await updateProblem(req.params.id, data);

    res.status(200).json({
      success: true,
      message: "Problem updated successfully",
      data: problem,
    });
    } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await deleteProblem(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getAll,
  getOne,
  update,
  remove,
};