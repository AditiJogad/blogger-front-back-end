const commentService = require('../services/comment.service');
const asyncHandler = require('../utils/async-handler');

const getAllCommentList = asyncHandler(async (_req, res) => {
  const comments = await commentService.getAllComments();
  res.json({ ok: true, count: comments.length, data: comments });
});

const getCommentsByPost = asyncHandler(async (req, res) => {
  const comments = await commentService.getCommentsByPost(req.validated.post_id);
  res.json({ ok: true, count: comments.length, data: comments });
});

const InsertComment = asyncHandler(async (req, res) => {
  const comment = await commentService.createComment(req.validated);
  res.status(201).json({ ok: true, message: 'Comment created.', data: comment });
});

const UpdateComment = asyncHandler(async (req, res) => {
  const { commentId, ...payload } = req.validated;
  const comment = await commentService.updateComment(commentId, payload);
  res.json({ ok: true, message: 'Comment updated.', data: comment });
});

const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.validated.commentId);
  res.json({ ok: true, message: 'Comment deleted.' });
});

module.exports = {
  getAllCommentList,
  getCommentsByPost,
  InsertComment,
  UpdateComment,
  deleteComment,
};
