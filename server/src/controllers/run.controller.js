
const executeJavaScript = require("../executors/javascript.executor");
const executeCpp = require("../executors/cpp.executor");
const executePython = require("../executors/python.executor");

const runCode = async (req, res) => {
  try {
    const { language, code, input } = req.body;

    if (!language || !code) {
      return res.status(400).json({
        success: false,
        message: "Language and code are required",
      });
    }

    let result;

    switch (language) {
      case "JAVASCRIPT":
        result = await executeJavaScript(code, input || "");
        break;

      case "CPP":
        result = await executeCpp(code, input || "");
        break;

      case "PYTHON":
        result = await executePython(code, input || "");
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Unsupported language",
        });
    }

    return res.status(200).json({
      success: true,
      data: {
        output: result.output || "",
        error: result.error || null,
        timedOut: result.timedOut || false,
      },
    });

  } catch (err) {
    console.error("Run Code Error:", err);

    return res.status(500).json({
      success: false,
      message: err.message || "Code execution failed",
    });
  }
};

module.exports = {
  runCode,
};
