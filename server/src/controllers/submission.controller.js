 const {
  createSubmission,
  getSubmission,
  getUserSubmissions,
} = require("../services/submission.service");

const {
  submissionSchema,
} = require("../validators/submission.validator");

const create = async (req, res, next) => {
  try {
    const data = submissionSchema.parse(req.body);

    const submission = await createSubmission(
      req.user.id,
      data
    );

    res.status(201).json({
      success: true,
      message: "Submission created successfully",
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const submission = await getSubmission(req.params.id);

    res.status(200).json({
      success: true,
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

const getMine = async (req, res, next) => {
  try {
    const submissions = await getUserSubmissions(req.user.id);

    res.status(200).json({
      success: true,
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getOne,
  getMine,
};