const mongoose = require('mongoose');
const { POST_STATUS } = require('../constants/status.constants');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      required: [true, 'Post title is required.'],
    },
    description: {
      type: String,
      trim: true,
      required: [true, 'Post description is required.'],
    },
    status: {
      type: String,
      enum: Object.values(POST_STATUS),
      default: POST_STATUS.DRAFT,
      index: true,
    },
    created: {
      type: Date,
      default: Date.now,
    },
    cat_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'categories',
      required: [true, 'Category is required.'],
      index: true,
    },
    auth_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Authors',
      required: [true, 'Author is required.'],
      index: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Posts', postSchema);
