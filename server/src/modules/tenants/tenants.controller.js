const bcrypt = require('bcrypt');
const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function createTenant(req, res) {
  const trx = await db.transaction();

  try {
    const {
      name, slug, plan_id, contact_email, contact_phone, address,
      admin_email, admin_password, admin_first_name, admin_last_name
    } = req.body;

    const existingTenant = await trx('tenants').where({ slug }).first();
    if (existingTenant) {
      await trx.rollback();
      return response.error(res, 'Slug already exists', 400);
    }

    const [tenantId] = await trx('tenants').insert({
      name,
      slug,
      plan_id,
      status: 'pending',
      contact_email,
      contact_phone,
      address,
      theme_json: JSON.stringify({
        primaryColor: '#3B82F6',
        secondaryColor: '#10B981',
        logo: '',
        fontFamily: 'Inter'
      }),
      settings_json: JSON.stringify({
        currency: 'USD',
        taxRate: 0,
        shippingFlat: 0
      })
    });

    const passwordHash = await bcrypt.hash(admin_password, 10);
    const [adminUserId] = await trx('users').insert({
      tenant_id: tenantId,
      email: admin_email,
      password_hash: passwordHash,
      first_name: admin_first_name,
      last_name: admin_last_name,
      status: 'active'
    });

    const adminRole = await trx('roles').where({ name: 'ADMIN' }).first();
    await trx('user_roles').insert({
      user_id: adminUserId,
      role_id: adminRole.id,
      tenant_id: tenantId
    });

    await trx('audit_logs').insert({
      actor_user_id: req.user.id,
      tenant_id: tenantId,
      action: 'CREATE',
      entity: 'tenant',
      entity_id: tenantId,
      meta_json: JSON.stringify({ name, slug })
    });

    await trx.commit();

    logger.info('Tenant created', { tenantId, slug, actorId: req.user.id });

    return response.success(res, { tenantId, slug }, 'Tenant created successfully', 201);
  } catch (error) {
    await trx.rollback();
    logger.error('Create tenant error', { error: error.message });
    return response.error(res, 'Failed to create tenant', 500);
  }
}

async function getTenants(req, res) {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const offset = (page - 1) * limit;

    let query = db('tenants')
      .leftJoin('plans', 'tenants.plan_id', 'plans.id')
      .select(
        'tenants.*',
        'plans.name as plan_name'
      );

    if (status) {
      query = query.where('tenants.status', status);
    }

    if (search) {
      query = query.where(function() {
        this.where('tenants.name', 'like', `%${search}%`)
          .orWhere('tenants.slug', 'like', `%${search}%`)
          .orWhere('tenants.contact_email', 'like', `%${search}%`);
      });
    }

    const [{ total }] = await query.clone().count('* as total');
    const tenants = await query.orderBy('tenants.created_at', 'desc').limit(limit).offset(offset);

    return response.paginated(res, tenants, page, limit, total);
  } catch (error) {
    logger.error('Get tenants error', { error: error.message });
    return response.error(res, 'Failed to fetch tenants', 500);
  }
}

async function getTenant(req, res) {
  try {
    const { id } = req.params;

    const tenant = await db('tenants')
      .leftJoin('plans', 'tenants.plan_id', 'plans.id')
      .where('tenants.id', id)
      .select(
        'tenants.*',
        'plans.name as plan_name',
        'plans.price as plan_price'
      )
      .first();

    if (!tenant) {
      return response.error(res, 'Tenant not found', 404);
    }

    const userCount = await db('users').where({ tenant_id: id }).count('* as count').first();
    const productCount = await db('products').where({ tenant_id: id }).count('* as count').first();
    const orderCount = await db('orders').where({ tenant_id: id }).count('* as count').first();

    return response.success(res, {
      ...tenant,
      stats: {
        users: userCount.count,
        products: productCount.count,
        orders: orderCount.count
      }
    });
  } catch (error) {
    logger.error('Get tenant error', { error: error.message });
    return response.error(res, 'Failed to fetch tenant', 500);
  }
}

async function updateTenantStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const tenant = await db('tenants').where({ id }).first();
    if (!tenant) {
      return response.error(res, 'Tenant not found', 404);
    }

    await db('tenants').where({ id }).update({ status });

    await db('audit_logs').insert({
      actor_user_id: req.user.id,
      tenant_id: id,
      action: 'UPDATE_STATUS',
      entity: 'tenant',
      entity_id: id,
      meta_json: JSON.stringify({ old_status: tenant.status, new_status: status })
    });

    logger.info('Tenant status updated', { tenantId: id, status, actorId: req.user.id });

    return response.success(res, null, 'Tenant status updated');
  } catch (error) {
    logger.error('Update tenant status error', { error: error.message });
    return response.error(res, 'Failed to update tenant status', 500);
  }
}

async function getPlatformAnalytics(req, res) {
  try {
    const totalTenants = await db('tenants').count('* as count').first();
    const activeTenants = await db('tenants').where({ status: 'active' }).count('* as count').first();
    const totalUsers = await db('users').count('* as count').first();
    const totalOrders = await db('orders').count('* as count').first();
    const totalRevenue = await db('orders')
      .where({ payment_status: 'paid' })
      .sum('total as revenue')
      .first();

    const recentTenants = await db('tenants')
      .orderBy('created_at', 'desc')
      .limit(10)
      .select('id', 'name', 'slug', 'status', 'created_at');

    return response.success(res, {
      overview: {
        totalTenants: totalTenants.count,
        activeTenants: activeTenants.count,
        totalUsers: totalUsers.count,
        totalOrders: totalOrders.count,
        totalRevenue: totalRevenue.revenue || 0
      },
      recentTenants
    });
  } catch (error) {
    logger.error('Get platform analytics error', { error: error.message });
    return response.error(res, 'Failed to fetch analytics', 500);
  }
}

async function updateTenantSettings(req, res) {
  try {
    const updateData = {};

    if (req.body.name) updateData.name = req.body.name;
    if (req.body.contact_email) updateData.contact_email = req.body.contact_email;
    if (req.body.contact_phone) updateData.contact_phone = req.body.contact_phone;
    if (req.body.address) updateData.address = req.body.address;
    if (req.body.theme_json) updateData.theme_json = JSON.stringify(req.body.theme_json);
    if (req.body.settings_json) updateData.settings_json = JSON.stringify(req.body.settings_json);

    await db('tenants').where({ id: req.tenantId }).update(updateData);

    logger.info('Tenant settings updated', { tenantId: req.tenantId, userId: req.user.id });

    return response.success(res, null, 'Settings updated successfully');
  } catch (error) {
    logger.error('Update tenant settings error', { error: error.message });
    return response.error(res, 'Failed to update settings', 500);
  }
}

async function getTenantSettings(req, res) {
  try {
    const tenant = await db('tenants')
      .where({ id: req.tenantId })
      .first();

    if (!tenant) {
      return response.error(res, 'Tenant not found', 404);
    }

    return response.success(res, tenant);
  } catch (error) {
    logger.error('Get tenant settings error', { error: error.message });
    return response.error(res, 'Failed to fetch settings', 500);
  }
}

module.exports = {
  createTenant,
  getTenants,
  getTenant,
  updateTenantStatus,
  getPlatformAnalytics,
  updateTenantSettings,
  getTenantSettings
};
