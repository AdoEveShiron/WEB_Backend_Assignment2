const errorBody = require('../utils/errorBody');

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Reusable for any resource: the rules come from the model as validateFn(body, { partial }).
// On success req.body is replaced with the cleaned value (unknown fields removed).
function validate(validateFn, { partial = false } = {}) {
  return (req, res, next) => {
    if (!isPlainObject(req.body)) {
      res
        .status(400)
        .json(errorBody(400, 'Validation failed', { details: ['request body must be a JSON object'] }));
      return;
    }

    const { errors, value } = validateFn(req.body, { partial });
    if (errors.length > 0) {
      res.status(400).json(errorBody(400, 'Validation failed', { details: errors }));
      return;
    }

    req.body = value;
    next();
  };
}

module.exports = validate;
