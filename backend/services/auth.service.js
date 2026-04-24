const User = require('../schemas/users-schema');
const ApiError = require('../utils/api-error');
const { signToken } = require('../utils/jwt');

const sanitizeUser = (user) => {
  const plain = user.toObject ? user.toObject() : { ...user };
  delete plain.password;
  return plain;
};

const createUser = async (payload) => {
  const exists = await User.exists({ email: payload.email });
  if (exists) throw new ApiError(409, 'A user with this email already exists.');

  const user = await User.create(payload);
  return sanitizeUser(user);
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  return {
    token: signToken({ sub: user._id.toString(), email: user.email }),
    user: sanitizeUser(user),
  };
};

const getUsers = () => User.find().select('-password').sort({ createdAt: -1 });

module.exports = {
  createUser,
  login,
  getUsers,
};
