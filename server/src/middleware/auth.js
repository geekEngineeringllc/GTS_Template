const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const db = require('../config/database');
const logger = require('../utils/logger');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, jwtConfig.secret);

    const user = await db('users')
      .where({ id: decoded.userId })
      .first();

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    const roles = await db('user_roles')
      .join('roles', 'user_roles.role_id', 'roles.id')
      .where({ user_id: user.id })
      .select('roles.name', 'user_roles.tenant_id');

    req.user = {
      id: user.id,
      email: user.email,
      tenantId: user.tenant_id,
      roles: roles.map(r => ({
        name: r.name,
        tenantId: r.tenant_id
      }))
    };

    next();
  } catch (error) {
    logger.error('Authentication error', { error: error.message });

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    const userRoles = req.user.roles.map(r => r.name);
    const hasRole = allowedRoles.some(role => userRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
}

function tenantScope(req, res, next) {
  const isSuperAdmin = req.user.roles.some(r => r.name === 'SUPERADMIN');

  if (isSuperAdmin) {
    return next();
  }

  if (!req.user.tenantId) {
    return res.status(403).json({
      success: false,
      message: 'No tenant access'
    });
  }

  req.tenantId = req.user.tenantId;
  next();
}

module.exports = {
  authenticate,
  authorize,
  tenantScope
};
