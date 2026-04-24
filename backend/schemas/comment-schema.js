const mongoose = require('mongoose');
const { COMMENT_STATUS } = require('../constants/status.constants');

const commentSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      required: [true, 'Comment is required.'],
      trim: true,
      minlength: [3, 'Comment must be at least 3 characters long.'],
      validate: {
        validator(value) {
          return typeof value === 'string' && value.trim().length > 0;
        },
        message: 'Comment cannot be empty.',
      },
    },
    subject: {
      type: String,
      required: [true, 'Subject is required.'],
      trim: true,
      validate: {
        validator(value) {
          return typeof value === 'string' && value.trim().length > 0;
        },
        message: 'Subject cannot be empty.',
      },
    },
    status: {
      type: String,
      enum: {
        values: Object.values(COMMENT_STATUS),
        message: 'Status must be active, pending, or rejected.',
      },
      default: COMMENT_STATUS.PENDING,
      index: true,
    },
    post_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Posts',
      required: [true, 'Post id is required.'],
      index: true,
    },
    created: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

commentSchema.index({ post_id: 1, createdAt: -1 });

commentSchema.statics.getCommentsByPost = function getCommentsByPost(postId) {
  return this.find({ post_id: postId }).populate('post_id', '_id title').sort({ createdAt: -1 });
};

commentSchema.methods.approveComment = function approveComment() {
  this.status = COMMENT_STATUS.ACTIVE;
  return this.save();
};

commentSchema.pre('save', function sanitizeComment(next) {
  if (typeof this.comment === 'string') this.comment = this.comment.trim();
  if (typeof this.subject === 'string') this.subject = this.subject.trim();

  if (!this.comment) this.invalidate('comment', 'Comment cannot be empty.');
  if (!this.subject) this.invalidate('subject', 'Subject cannot be empty.');

  next();
});

module.exports = mongoose.model('Comments', commentSchema);
