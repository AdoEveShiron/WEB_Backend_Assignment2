const errorBody = require('../utils/errorBody');

// Used with route.all(): runs only when no method handler above it answered.
function methodNotAllowed(allowedMethods) {
  return (req, res) => {
    res
      .status(405)
      .set('Allow', allowedMethods.join(', '))
      .json(errorBody(405, 'Method not allowed'));
  };
}

module.exports = methodNotAllowed;
