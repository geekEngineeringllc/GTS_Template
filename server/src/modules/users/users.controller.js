const bcrypt = require('bcrypt');
const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getUsers(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const query = db('users')
      .where({ tenant_id: req.tenantId });

    const [{ total }] = await query.clone().count('* as total');

    const users = await query
      .select('id', 'email', 'first_name', 'last_name', 'phone', 'status', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);

    for (const user of users) {
      const roles = await db('user_roles')
        .join('roles', 'user_roles.role_id', 'roles.id')
        .where({ user_id: user.id })
        .select('roles.name');

      user.roles = roles.map(r => r.name);
    }

    return response.paginated(res, users, page, limit, total);
  } catch (error) {
    logger.error('Get users error', { error: error.message });
    return response.error(res, 'Failed to fetch users', 500);
  }
}

async function createUser(req, res) {
  const trx = await db.transaction();

  try {
    const { email, password, first_name, last_name, phone, role } = req.body;

    const existing = await trx('users')
      .where({ email, tenant_id: req.tenantId })
      .first();

    if (existing) {
      await trx.rollback();
      return response.error(res, 'Email already exists', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [userId] = await trx('users').insert({
      tenant_id: req.tenantId,
      email,
      password_hash: passwordHash,
      first_name,
      last_name,
      phone,
      status: 'active'
    });

    const roleRecord = await trx('roles').where({ name: role }).first();

    if (!roleRecord) {
      await trx.rollback();
      return response.error(res, 'Invalid role', 400);
    }

    await trx('user_roles').insert({
      user_id: userId,
      role_id: roleRecord.id,
      tenant_id: req.tenantId
    });

    await trx.commit();

    logger.info('User created', { userId, email, role, tenantId: req.tenantId });

    return response.success(res, { userId }, 'User created successfully', 201);
  } catch (error) {
    await trx.rollback();
    logger.error('Create user error', { error: error.message });
    return response.error(res, 'Failed to create user', 500);
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { first_name, last_name, phone, status } = req.body;

    const user = await db('users')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!user) {
      return response.error(res, 'User not found', 404);
    }

    const updateData = {};
    if (first_name) updateData.first_name = first_name;
    if (last_name) updateData.last_name = last_name;
    if (phone) updateData.phone = phone;
    if (status) updateData.status = status;

    await db('users').where({ id }).update(updateData);

    logger.info('User updated', { userId: id, tenantId: req.tenantId });

    return response.success(res, null, 'User updated successfully');
  } catch (error) {
    logger.error('Update user error', { error: error.message });
    return response.error(res, 'Failed to update user', 500);
  }
}

module.exports = {
  getUsers,
  createUser,
  updateUser
};
