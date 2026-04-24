const mongoose = require('mongoose');
const { USER_STATUS } = require('../constants/status.constants');

const categorySchema = new mongoose.Schema(
  {
    cat_name: {
      type: String,
      trim: true,
      required: [true, 'Category name is required.'],
      unique: true,
    },
    cat_desc: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },
    created: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('categories', categorySchema);
