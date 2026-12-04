
const prisma = require("../config/prisma");

const getUserStats = async (userId) => {
  const submissions = await prisma.submission.findMany({
    where: { userId },
    include: {
      problem: {
        select: {
          id: true,
          title: true,
          slug: true,
          difficulty: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const accepted = submissions.filter(
    (s) => s.status === "ACCEPTED"
  );

  const solvedProblems = [
    ...new Map(
      accepted.map((s) => [s.problemId, s.problem])
    ).values(),
  ];

  const total = submissions.length;
  const acceptedCount = accepted.length;

  const difficulty = {
    EASY: 0,
    MEDIUM: 0,
    HARD: 0,
  };

  solvedProblems.forEach((problem) => {
    difficulty[problem.difficulty]++;
  });

  const lastSevenDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - i));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    return {
      date: date.toISOString().slice(0, 10),
      count: submissions.filter(
        (s) =>
          s.createdAt >= date &&
          s.createdAt < nextDate
      ).length,
    };
  });

  return {
    totalSubmissions: total,
    acceptedSubmissions: acceptedCount,
    solvedProblems: solvedProblems.length,
    acceptanceRate: total
      ? Number(((acceptedCount / total) * 100).toFixed(1))
      : 0,
    difficulty,
    activity: lastSevenDays,
    recentSubmissions: submissions.slice(0, 8),
  };
};

const getDashboard = async (userId) => {
  const [stats, totalProblems] = await Promise.all([
    getUserStats(userId),
    prisma.problem.count(),
  ]);

  return {
    ...stats,
    totalProblems,
  };
};

const getLeaderboard = async () => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      createdAt: true,
      submissions: {
        select: {
          problemId: true,
          status: true,
        },
      },
    },
  });

  return users
    .map((user) => {
      const accepted = user.submissions.filter(
        (s) => s.status === "ACCEPTED"
      );

      const solved = new Set(
        accepted.map((s) => s.problemId)
      ).size;

      const total = user.submissions.length;

      return {
        id: user.id,
        username: user.username,
        joinedAt: user.createdAt,
        solvedProblems: solved,
        totalSubmissions: total,
        acceptedSubmissions: accepted.length,
        acceptanceRate: total
          ? Number(((accepted.length / total) * 100).toFixed(1))
          : 0,
      };
    })
    .sort(
      (a, b) =>
        b.solvedProblems - a.solvedProblems ||
        b.acceptedSubmissions - a.acceptedSubmissions
    )
    .map((user, index) => ({
      rank: index + 1,
      ...user,
    }));
};

const getProfile = async (username) => {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      createdAt: true,
    },
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const stats = await getUserStats(user.id);

  return {
    user,
    stats,
  };
};

module.exports = {
  getDashboard,
  getLeaderboard,
  getProfile,
};
