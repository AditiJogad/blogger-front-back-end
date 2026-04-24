const express = require('express');

const router = express.Router();

router.use('/users', require('../routers/users'));
router.use('/author', require('../routers/Auther'));
router.use('/category', require('../routers/category'));
router.use('/post', require('../routers/post'));
router.use('/comment', require('../routers/comments'));

module.exports = router;
