// The single shape of every error response in the API.
function errorBody(status, message, extra = {}) {
  return { error: { status, message, ...extra } };
}

module.exports = errorBody;
