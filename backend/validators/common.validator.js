const mongoose = require('mongoose');

const trimString = (value) => (typeof value === 'string' ? value.trim() : value);
const isObjectId = (value) => mongoose.Types.ObjectId.isValid(String(value || ''));

module.exports = {
  trimString,
  isObjectId,
};
