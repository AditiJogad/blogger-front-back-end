const commentService = require('../services/comment.service');

module.exports = {
  getCommentDetails: commentService.getAllComments,
  getCommentsByPost: commentService.getCommentsByPost,
  insertComment: commentService.createComment,
  updateComment: commentService.updateComment,
  deleteComment: commentService.deleteComment,
};
