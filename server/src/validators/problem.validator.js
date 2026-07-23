const { z } = require("zod");

const problemSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  description: z.string().min(20),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

const updateProblemSchema = z.object({
  title: z.string().min(3).optional(),
  slug: z.string().min(3).optional(),
  description: z.string().min(20).optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
});

module.exports = {
  problemSchema,
  updateProblemSchema,
};