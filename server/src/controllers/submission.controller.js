


const submissionService = require("../services/submission.service");
const { submissionSchema } = require("../validators/submission.validator");
const analyseSubmission = require("../services/ai.service");

const create = async (req, res, next) => {
  try {
    const validation = submissionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission data",
        errors: validation.error.errors,
      });
    }

    const submission = await submissionService.createSubmission(
      req.user.id,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Submission queued successfully",
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

const getMine = async (req, res, next) => {
  try {
    const submissions = await submissionService.getUserSubmissions(
      req.user.id
    );

    return res.status(200).json({
      success: true,
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const submission = await submissionService.getSubmission(
      req.params.id,
      req.user.id
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

// AI-powered submission analysis
const analyse = async (req, res, next) => {
  try {
    const submission = await submissionService.getSubmissionForAnalysis(
      req.params.id,
      req.user.id
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found",
      });
    }

    if (["PENDING", "RUNNING"].includes(submission.status)) {
      return res.status(409).json({
        success: false,
        message: "Please wait until submission execution is complete.",
      });
    }

    const analysis = await analyseSubmission({
      problem: submission.problem,
      code: submission.code,
      language: submission.language,
      verdict: submission.status,
      executionMs: submission.executionMs,
      results: submission.results,
    });

    return res.status(200).json({
      success: true,
      message: "AI analysis generated successfully",
      data: { analysis },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getMine,
  getOne,
  analyse,
};
