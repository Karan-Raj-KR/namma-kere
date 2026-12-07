const app = require('../server/src/app');

/**
 * Vercel catch-all function. Depending on the routing layer, the incoming
 * URL may or may not include the /api prefix. Normalise it before handing
 * the request to the same Express app used locally.
 */
module.exports = (req, res) => {
  if (!req.url.startsWith('/api')) {
    req.url = `/api${req.url}`;
  }
  return app(req, res);
};
