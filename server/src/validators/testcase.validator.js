const { z } = require("zod");

const testCaseSchema = z.object({
  input: z.string().min(1),

  expectedOutput: z.string().min(1),

  isHidden: z.boolean().optional(),
});

module.exports = {
  testCaseSchema,
};