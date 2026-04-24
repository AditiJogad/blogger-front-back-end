const express = require('express');
const categoryController = require('../controllers/category-controller');
const auth = require('../helpers/auth');

const router = express.Router();

router.get('/catlist', auth.verifyToken, categoryController.getCategoryList);
router.post('/addcat', auth.verifyToken, categoryController.InsertCategory);
router.put('/updatecat/:cid', auth.verifyToken, categoryController.UpdateCategory);
router.delete('/deletecat/:cid', auth.verifyToken, categoryController.deleteCategory);

module.exports = router;
