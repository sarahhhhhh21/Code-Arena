const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth.middleware");

const {
  create,
  getOne,
  getMine,
  analyse,
} = require("../controllers/submission.controller");

router.post("/", authenticate, create);
router.get("/", authenticate, getMine);

// AI-powered submission analysis
router.post("/:id/analyse", authenticate, analyse);

router.get("/:id", authenticate, getOne);

module.exports = router;