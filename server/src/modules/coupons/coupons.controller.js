const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getCoupons(req, res) {
  try {
    const coupons = await db('coupons')
      .where({ tenant_id: req.tenantId })
      .orderBy('created_at', 'desc');

    return response.success(res, coupons);
  } catch (error) {
    logger.error('Get coupons error', { error: error.message });
    return response.error(res, 'Failed to fetch coupons', 500);
  }
}

async function createCoupon(req, res) {
  try {
    const { code, type, value, min_total, max_uses, start_at, end_at } = req.body;

    const existing = await db('coupons')
      .where({ tenant_id: req.tenantId, code })
      .first();

    if (existing) {
      return response.error(res, 'Coupon code already exists', 400);
    }

    const [couponId] = await db('coupons').insert({
      tenant_id: req.tenantId,
      code: code.toUpperCase(),
      type,
      value,
      min_total: min_total || 0,
      max_uses,
      start_at,
      end_at,
      active: true
    });

    logger.info('Coupon created', { couponId, code, tenantId: req.tenantId });

    return response.success(res, { couponId }, 'Coupon created successfully', 201);
  } catch (error) {
    logger.error('Create coupon error', { error: error.message });
    return response.error(res, 'Failed to create coupon', 500);
  }
}

async function updateCoupon(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.tenant_id;

    const coupon = await db('coupons')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!coupon) {
      return response.error(res, 'Coupon not found', 404);
    }

    await db('coupons').where({ id }).update(updateData);

    logger.info('Coupon updated', { couponId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Coupon updated successfully');
  } catch (error) {
    logger.error('Update coupon error', { error: error.message });
    return response.error(res, 'Failed to update coupon', 500);
  }
}

async function deleteCoupon(req, res) {
  try {
    const { id } = req.params;

    const coupon = await db('coupons')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!coupon) {
      return response.error(res, 'Coupon not found', 404);
    }

    await db('coupons').where({ id }).del();

    logger.info('Coupon deleted', { couponId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Coupon deleted successfully');
  } catch (error) {
    logger.error('Delete coupon error', { error: error.message });
    return response.error(res, 'Failed to delete coupon', 500);
  }
}

module.exports = {
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon
};
