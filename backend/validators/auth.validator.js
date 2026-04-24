const { trimString } = require('./common.validator');

const loginSchema = (req) => {
  const body = req.body || {};
  const value = {
    email: trimString(body.email)?.toLowerCase(),
    password: body.password,
  };
  const errors = [];

  if (!value.email) errors.push('Email is required.');
  if (!value.password) errors.push('Password is required.');

  return { value, errors };
};

const createUserSchema = (req) => {
  const body = req.body || {};
  const value = {
    first_name: trimString(body.first_name),
    last_name: trimString(body.last_name),
    email: trimString(body.email)?.toLowerCase(),
    phone: trimString(body.phone),
    password: body.password,
    status: trimString(body.status),
  };
  const errors = [];

  if (!value.email) errors.push('Email is required.');
  if (!value.password) errors.push('Password is required.');
  if (value.password && String(value.password).length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }

  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);

  return { value, errors };
};

module.exports = {
  loginSchema,
  createUserSchema,
};
