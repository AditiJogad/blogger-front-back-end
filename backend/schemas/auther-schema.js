const mongoose = require('mongoose');
const { USER_STATUS } = require('../constants/status.constants');

const authorSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      trim: true,
      required: [true, 'Author first name is required.'],
    },
    last_name: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: [true, 'Author email is required.'],
      unique: true,
      index: true,
    },
    phone: {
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

module.exports = mongoose.model('Authors', authorSchema);
