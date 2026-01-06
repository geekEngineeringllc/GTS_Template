const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../../config/database');
const jwtConfig = require('../../config/jwt');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await db('users')
      .where({ email })
      .where(function() {
        this.whereNull('tenant_id').orWhereNotNull('tenant_id');
      })
      .first();

    if (!user) {
      return response.error(res, 'Invalid credentials', 401);
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return response.error(res, 'Invalid credentials', 401);
    }

    if (user.status !== 'active') {
      return response.error(res, 'Account is not active', 403);
    }

    const roles = await db('user_roles')
      .join('roles', 'user_roles.role_id', 'roles.id')
      .where({ user_id: user.id })
      .select('roles.name', 'user_roles.tenant_id');

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, type: 'refresh' },
      jwtConfig.refreshSecret,
      { expiresIn: jwtConfig.refreshExpiresIn }
    );

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await db('users').where({ id: user.id }).update({
      refresh_token_hash: refreshTokenHash,
      last_login_at: db.fn.now()
    });

    logger.info('User logged in', { userId: user.id, email: user.email });

    return response.success(res, {
      user: {
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        tenant_id: user.tenant_id,
        roles: roles.map(r => ({ name: r.name, tenant_id: r.tenant_id }))
      },
      tokens: {
        accessToken,
        refreshToken
      }
    }, 'Login successful');
  } catch (error) {
    logger.error('Login error', { error: error.message });
    return response.error(res, 'Login failed', 500);
  }
}

async function registerCustomer(req, res) {
  try {
    const { email, password, first_name, last_name, phone } = req.body;
    const tenantSlug = req.params.tenantSlug;

    const tenant = await db('tenants')
      .where({ slug: tenantSlug, status: 'active' })
      .first();

    if (!tenant) {
      return response.error(res, 'Shop not found', 404);
    }

    const existingUser = await db('users')
      .where({ email, tenant_id: tenant.id })
      .first();

    if (existingUser) {
      return response.error(res, 'Email already registered', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [userId] = await db('users').insert({
      tenant_id: tenant.id,
      email,
      password_hash: passwordHash,
      first_name,
      last_name,
      phone,
      status: 'active'
    });

    const customerRole = await db('roles').where({ name: 'CUSTOMER' }).first();

    await db('user_roles').insert({
      user_id: userId,
      role_id: customerRole.id,
      tenant_id: tenant.id
    });

    logger.info('Customer registered', { userId, email, tenantId: tenant.id });

    return response.success(res, { userId }, 'Registration successful', 201);
  } catch (error) {
    logger.error('Registration error', { error: error.message });
    return response.error(res, 'Registration failed', 500);
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;

    const decoded = jwt.verify(refreshToken, jwtConfig.refreshSecret);

    if (decoded.type !== 'refresh') {
      return response.error(res, 'Invalid token type', 401);
    }

    const user = await db('users').where({ id: decoded.userId }).first();

    if (!user || !user.refresh_token_hash) {
      return response.error(res, 'Invalid refresh token', 401);
    }

    const validToken = await bcrypt.compare(refreshToken, user.refresh_token_hash);

    if (!validToken) {
      return response.error(res, 'Invalid refresh token', 401);
    }

    const newAccessToken = jwt.sign(
      { userId: user.id, email: user.email },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    return response.success(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (error) {
    logger.error('Token refresh error', { error: error.message });
    return response.error(res, 'Token refresh failed', 401);
  }
}

async function logout(req, res) {
  try {
    await db('users')
      .where({ id: req.user.id })
      .update({ refresh_token_hash: null });

    logger.info('User logged out', { userId: req.user.id });

    return response.success(res, null, 'Logout successful');
  } catch (error) {
    logger.error('Logout error', { error: error.message });
    return response.error(res, 'Logout failed', 500);
  }
}

async function me(req, res) {
  try {
    const user = await db('users')
      .where({ id: req.user.id })
      .select('id', 'email', 'first_name', 'last_name', 'phone', 'tenant_id', 'status')
      .first();

    const roles = await db('user_roles')
      .join('roles', 'user_roles.role_id', 'roles.id')
      .where({ user_id: user.id })
      .select('roles.name', 'user_roles.tenant_id');

    let tenant = null;
    if (user.tenant_id) {
      tenant = await db('tenants')
        .where({ id: user.tenant_id })
        .select('id', 'name', 'slug', 'theme_json')
        .first();
    }

    return response.success(res, {
      ...user,
      roles: roles.map(r => ({ name: r.name, tenant_id: r.tenant_id })),
      tenant
    });
  } catch (error) {
    logger.error('Get user error', { error: error.message });
    return response.error(res, 'Failed to get user info', 500);
  }
}

module.exports = {
  login,
  registerCustomer,
  refresh,
  logout,
  me
};
