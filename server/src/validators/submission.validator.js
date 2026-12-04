const { z } = require("zod");

const submissionSchema = z.object({
  problemId: z.string().min(1),
  language: z.enum(["CPP", "JAVASCRIPT", "PYTHON"]),
  code: z.string().min(1),
});

module.exports = {
  submissionSchema,
};