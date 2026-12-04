
const {
  getDashboard,
  getLeaderboard,
  getProfile,
} = require("../services/analytics.service");

const dashboard = async (req, res, next) => {
  try {
    const data = await getDashboard(req.user.id);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const leaderboard = async (req, res, next) => {
  try {
    const data = await getLeaderboard();

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const profile = async (req, res, next) => {
  try {
    const data = await getProfile(req.params.username);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  dashboard,
  leaderboard,
  profile,
};
