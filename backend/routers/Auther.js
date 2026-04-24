const express = require('express');
const authorController = require('../controllers/Auther-controller');
const auth = require('../helpers/auth');

const router = express.Router();

router.get('/authlist', auth.verifyToken, authorController.getAllAutherList);
router.post('/addauth', auth.verifyToken, authorController.InsertAuther);
router.put('/updateauth/:cid', auth.verifyToken, authorController.UpdateAuther);
router.delete('/deleteauth/:cid', auth.verifyToken, authorController.deleteAuther);

module.exports = router;
