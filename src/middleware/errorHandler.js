const errorBody = require('../utils/errorBody');

// Four arguments: this is how Express recognises an error-handling middleware.
// Express 5 forwards rejected promises from async handlers here automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err.type === 'entity.parse.failed') {
    res.status(400).json(errorBody(400, 'Invalid JSON in request body'));
    return;
  }

  console.error(`[${req.id}]`, err);
  res.status(500).json(errorBody(500, 'Internal server error', { requestId: req.id }));
}

module.exports = errorHandler;
