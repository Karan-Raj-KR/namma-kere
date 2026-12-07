const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/errors');

const COOKIE_NAME = 'nk_token';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production');
  }
  return 'namma-kere-local-development-secret';
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, getJwtSecret(), {
    expiresIn: '7d',
    issuer: 'namma-kere',
  });
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  };
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
}

function readToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return null;
}

async function resolveUser(req) {
  const token = readToken(req);
  if (!token) return null;
  const payload = jwt.verify(token, getJwtSecret(), { issuer: 'namma-kere' });
  const user = await User.findById(payload.sub);
  return user || null;
}

async function optionalAuth(req, res, next) {
  try {
    req.user = await resolveUser(req);
  } catch (error) {
    req.user = null;
  }
  next();
}

async function protect(req, res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) {
      throw new ApiError(401, 'Please sign in to continue.');
    }
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    next(new ApiError(401, 'Your session has expired. Please sign in again.'));
  }
}

function requireRole(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user) return next(new ApiError(401, 'Please sign in to continue.'));
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'Your account does not have permission to do that.')
      );
    }
    return next();
  };
}

/**
 * Lightweight CSRF mitigation for cookie-authenticated writes.
 * A cross-site HTML form cannot set a custom header without CORS approval.
 */
function csrfGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.headers['x-requested-with'] !== 'NammaKere') {
    return next(
      new ApiError(403, 'Request verification failed. Refresh the page and try again.')
    );
  }
  return next();
}

module.exports = {
  COOKIE_NAME,
  signToken,
  setAuthCookie,
  clearAuthCookie,
  optionalAuth,
  protect,
  requireRole,
  csrfGuard,
};
