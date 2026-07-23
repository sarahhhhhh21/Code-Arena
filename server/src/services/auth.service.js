const prisma = require("../config/prisma");

const {
  hashPassword,
  comparePassword,
} = require("../utils/hashPassword");

const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateToken");

const registerUser = async ({ username, email, password }) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { username }],
    },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      username,
      email,
      password: hashedPassword,
    },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    user,
    accessToken,
    refreshToken,
  };
};

const loginUser = async ({ email, password }) => {
  const dbUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!dbUser) {
    throw new Error("Invalid credentials");
  }

  const isMatch = await comparePassword(password, dbUser.password);

  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  const user = {
    id: dbUser.id,
    username: dbUser.username,
    email: dbUser.email,
    role: dbUser.role,
    createdAt: dbUser.createdAt,
    updatedAt: dbUser.updatedAt,
  };

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  return {
    user,
    accessToken,
    refreshToken,
  };
};

module.exports = {
  registerUser,
  loginUser,
};