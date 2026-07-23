const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/auth.middleware");

const {
  create,
  getOne,
  getMine,
} = require("../controllers/submission.controller");

router.post("/", authenticate, create);

router.get("/", authenticate, getMine);

router.get("/:id", authenticate, getOne);

module.exports = router;