const express = require('express');
const commentController = require('../controllers/comments-controller');
const auth = require('../helpers/auth');
const validate = require('../middlewares/validate.middleware');
const {
  createCommentSchema,
  postCommentsSchema,
  updateCommentSchema,
  deleteCommentSchema,
} = require('../validators/comment.validator');

const router = express.Router();

router.get('/commentsdata', auth.verifyToken, commentController.getAllCommentList);
router.get('/post/:postId', auth.verifyToken, validate(postCommentsSchema), commentController.getCommentsByPost);
router.post('/addcomment', auth.verifyToken, validate(createCommentSchema), commentController.InsertComment);
router.put('/updatecomment/:cid', auth.verifyToken, validate(updateCommentSchema), commentController.UpdateComment);
router.delete('/deletecomment/:cid', auth.verifyToken, validate(deleteCommentSchema), commentController.deleteComment);

module.exports = router;
