const User = require('../schemas/users-schema');
const ApiError = require('../utils/api-error');
const asyncHandler = require('../utils/async-handler');
const { verifyToken } = require('../utils/jwt');

const tokenFromRequest = (req) =>
  req.cookies?.token ||
  req.body?.token ||
  req.query?.token ||
  req.headers.authorization?.replace(/^Bearer\s+/i, '') ||
  '';

const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = tokenFromRequest(req);

  if (!token) {
    throw new ApiError(403, 'A token is required for authentication.');
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.sub).select('-password');

  if (!user) {
    throw new ApiError(401, 'Invalid token.');
  }

  req.user = user;
  return next();
});

module.exports = {
  requireAuth,
  tokenFromRequest,
};
