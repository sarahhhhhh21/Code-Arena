const { z } = require("zod");

const submissionSchema = z.object({
  problemId: z.string().min(1),
  language: z.enum([
    "CPP",
    "C",
    "JAVA",
    "PYTHON",
    "JAVASCRIPT",
  ]),
  code: z.string().min(1),
});

module.exports = {
  submissionSchema,
};