const authService = require('../services/auth.service');
const asyncHandler = require('../utils/async-handler');
const env = require('../config/env');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.nodeEnv === 'production',
};

const login = asyncHandler(async (req, res) => {
  const session = await authService.login(req.validated);
  res.cookie('token', session.token, cookieOptions);
  res.json({ ok: true, message: 'Logged in successfully.', ...session });
});

const addUser = asyncHandler(async (req, res) => {
  const user = await authService.createUser(req.validated);
  res.status(201).json({ ok: true, message: 'User created.', data: user });
});

const getUser = asyncHandler(async (_req, res) => {
  const users = await authService.getUsers();
  res.json({ ok: true, data: users });
});

const verify = asyncHandler(async (req, res) => {
  res.json({ ok: true, user: req.user });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('token');
  res.json({ ok: true, message: 'Logged out.' });
});

module.exports = {
  login,
  addUser,
  getUser,
  verify,
  logout,
};
