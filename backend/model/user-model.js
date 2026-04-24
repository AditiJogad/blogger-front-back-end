const authService = require('../services/auth.service');

module.exports = {
  insertUser: authService.createUser,
  getUserDetails: authService.getUsers,
  loginUser: authService.login,
};
