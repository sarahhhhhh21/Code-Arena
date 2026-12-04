
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth.middleware");

const {
  dashboard,
  leaderboard,
  profile,
} = require("../controllers/analytics.controller");

router.get("/dashboard", authenticate, dashboard);
router.get("/leaderboard", leaderboard);
router.get("/profile/:username", profile);

module.exports = router;
