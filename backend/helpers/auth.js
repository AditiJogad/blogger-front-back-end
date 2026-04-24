const { requireAuth } = require('../middlewares/auth.middleware');

module.exports = {
  verifyToken: requireAuth,
};
