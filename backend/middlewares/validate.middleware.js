const ApiError = require('../utils/api-error');

const validate = (schema) => (req, _res, next) => {
  const { value, errors } = schema(req);

  if (errors.length) {
    return next(new ApiError(400, 'Validation failed.', errors));
  }

  req.validated = value;
  return next();
};

module.exports = validate;
