const express = require("express");

const router = express.Router();

const {
  create,
  getAll,
  getOne,
  update,
  remove,
} = require("../controllers/problem.controller");

const authenticate = require("../middleware/auth.middleware");
const isAdmin = require("../middleware/admin.middleware");

router.get("/", getAll);

router.get("/:slug", getOne);

router.post("/", authenticate, isAdmin, create);

router.put("/:id", authenticate, isAdmin, update);

router.delete("/:id", authenticate, isAdmin, remove);

module.exports = router;