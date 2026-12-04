const express = require("express");
const cors = require("cors");
const runRoutes = require("./routes/run.routes");
const authRoutes = require("./routes/auth.routes");
const problemRoutes = require("./routes/problem.routes");
const testCaseRoutes = require("./routes/testcase.routes");
const errorHandler = require("./middleware/error.middleware");
const submissionRoutes = require("./routes/submission.routes");
const analyticsRoutes = require("./routes/analytics.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/testcases", testCaseRoutes);
app.use("/api/run", runRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CodeForge AI API Running ",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use(errorHandler);

module.exports = app;