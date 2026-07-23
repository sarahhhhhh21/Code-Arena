const express = require("express");

const router = express.Router();

const {
  create,
  getAll,
  remove,
} = require("../controllers/testcase.controller");

const authenticate = require("../middleware/auth.middleware");
const isAdmin = require("../middleware/admin.middleware");

router.post(
  "/:problemId",
  authenticate,
  isAdmin,
  create
);

router.get(
  "/:problemId",
  authenticate,
  isAdmin,
  getAll
);

router.delete(
  "/:id",
  authenticate,
  isAdmin,
  remove
);

module.exports = router;