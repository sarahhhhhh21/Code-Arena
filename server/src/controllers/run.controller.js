const executeJavaScript = require("../executors/javascript.executor");

const runCode = async (req, res, next) => {
  try {
    const { language, code, input } = req.body;

    let result;

    switch (language) {
      case "JAVASCRIPT":
        result = await executeJavaScript(code, input);
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Language not supported",
        });
    }

    res.json({
      success: true,
      output: result.output,
      error: result.error,
      timedOut: result.timedOut,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  runCode,
};