const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth.middleware");
const { runCode } = require("../controllers/run.controller");
router.post("/", authenticate, runCode);
module.exports = router;