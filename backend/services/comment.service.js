const mongoose = require('mongoose');
const Comment = require('../schemas/comment-schema');
const Post = require('../schemas/posts-schema');
const ApiError = require('../utils/api-error');
const { COMMENT_STATUS } = require('../constants/status.constants');

const ensureObjectId = (id, fieldName) => {
  if (!mongoose.Types.ObjectId.isValid(String(id || ''))) {
    throw new ApiError(400, `${fieldName} must be a valid MongoDB ObjectId.`);
  }
};

const ensurePostExists = async (postId) => {
  ensureObjectId(postId, 'post_id');
  const exists = await Post.exists({ _id: postId });
  if (!exists) throw new ApiError(404, 'Post not found.');
};

const getAllComments = () => Comment.find().populate('post_id', '_id title').sort({ createdAt: -1 });

const getCommentsByPost = async (postId) => {
  await ensurePostExists(postId);
  return Comment.getCommentsByPost(postId);
};

const createComment = async (payload) => {
  await ensurePostExists(payload.post_id);
  return Comment.create(payload);
};

const updateComment = async (commentId, payload) => {
  ensureObjectId(commentId, 'comment id');

  if (payload.post_id) {
    await ensurePostExists(payload.post_id);
  }

  const comment = await Comment.findById(commentId);
  if (!comment) throw new ApiError(404, 'Comment not found.');

  if (payload.comment !== undefined) comment.comment = payload.comment;
  if (payload.subject !== undefined) comment.subject = payload.subject;
  if (payload.post_id !== undefined) comment.post_id = payload.post_id;

  if (payload.status === COMMENT_STATUS.ACTIVE) {
    await comment.approveComment();
  } else if (payload.status !== undefined) {
    comment.status = payload.status;
    await comment.save();
  } else {
    await comment.save();
  }

  return comment.populate('post_id', '_id title');
};

const deleteComment = async (commentId) => {
  ensureObjectId(commentId, 'comment id');

  const comment = await Comment.findByIdAndDelete(commentId);
  if (!comment) throw new ApiError(404, 'Comment not found.');

  return comment;
};

module.exports = {
  getAllComments,
  getCommentsByPost,
  createComment,
  updateComment,
  deleteComment,
};
