const { COMMENT_STATUS } = require('../constants/status.constants');
const { isObjectId, trimString } = require('./common.validator');

const validStatuses = Object.values(COMMENT_STATUS);

const createCommentSchema = (req) => {
  const body = req.body || {};
  const value = {
    comment: trimString(body.comment),
    subject: trimString(body.subject),
    status: trimString(body.status) || COMMENT_STATUS.PENDING,
    post_id: trimString(body.post_id || body.postId),
  };
  const errors = [];

  if (!value.comment) errors.push('Comment is required.');
  if (value.comment && value.comment.length < 3) errors.push('Comment must be at least 3 characters long.');
  if (!value.subject) errors.push('Subject is required.');
  if (!value.post_id) errors.push('post_id is required.');
  if (value.post_id && !isObjectId(value.post_id)) errors.push('post_id must be a valid MongoDB ObjectId.');
  if (!validStatuses.includes(value.status)) errors.push(`Status must be one of: ${validStatuses.join(', ')}.`);

  return { value, errors };
};

const postCommentsSchema = (req) => {
  const value = { post_id: trimString(req.params.postId || req.params.post_id) };
  const errors = [];

  if (!value.post_id || !isObjectId(value.post_id)) {
    errors.push('post_id must be a valid MongoDB ObjectId.');
  }

  return { value, errors };
};

const updateCommentSchema = (req) => {
  const body = req.body || {};
  const value = {
    commentId: trimString(req.params.cid || req.params.commentId),
    comment: trimString(body.comment),
    subject: trimString(body.subject),
    status: trimString(body.status),
    post_id: trimString(body.post_id || body.postId),
  };
  const errors = [];

  if (!value.commentId || !isObjectId(value.commentId)) errors.push('comment id must be a valid MongoDB ObjectId.');
  if (value.comment !== undefined && value.comment.length < 3) errors.push('Comment must be at least 3 characters long.');
  if (value.status && !validStatuses.includes(value.status)) errors.push(`Status must be one of: ${validStatuses.join(', ')}.`);
  if (value.post_id && !isObjectId(value.post_id)) errors.push('post_id must be a valid MongoDB ObjectId.');

  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);

  return { value, errors };
};

const deleteCommentSchema = (req) => {
  const value = { commentId: trimString(req.params.cid || req.params.commentId) };
  const errors = [];

  if (!value.commentId || !isObjectId(value.commentId)) {
    errors.push('comment id must be a valid MongoDB ObjectId.');
  }

  return { value, errors };
};

module.exports = {
  createCommentSchema,
  postCommentsSchema,
  updateCommentSchema,
  deleteCommentSchema,
};
