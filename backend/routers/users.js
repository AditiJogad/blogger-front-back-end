const express = require('express');
const userController = require('../controllers/users-controller');
const { requireAuth } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { loginSchema, createUserSchema } = require('../validators/auth.validator');

const router = express.Router();

router.post('/login', validate(loginSchema), userController.login);
router.post('/adduser', validate(createUserSchema), userController.addUser);
router.get('/getuser', requireAuth, userController.getUser);
router.post('/verify', requireAuth, userController.verify);
router.post('/logout', userController.logout);

module.exports = router;
