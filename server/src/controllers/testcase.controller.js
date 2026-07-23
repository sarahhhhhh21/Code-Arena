const {
  createTestCase,
  getProblemTestCases,
  deleteTestCase,
} = require("../services/testcase.service");

const { testCaseSchema } = require("../validators/testcase.validator");

const create = async (req, res, next) => {
  try {
    const data = testCaseSchema.parse(req.body);

    const testCase = await createTestCase(
      req.params.problemId,
      data
    );

    res.status(201).json({
      success: true,
      message: "Test case created successfully",
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

const getAll = async (req, res, next) => {
  try {
    const testCases = await getProblemTestCases(
      req.params.problemId
    );

    res.status(200).json({
      success: true,
      data: testCases,
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    const result = await deleteTestCase(req.params.id);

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
  remove,
};