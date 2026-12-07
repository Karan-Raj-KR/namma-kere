const ApiError = require('../utils/errors');

function validate(schema, source = 'body') {
  return function validationMiddleware(req, res, next) {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(
        new ApiError(400, 'Please check the highlighted fields and try again.', details)
      );
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
