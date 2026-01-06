const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getOrders(req, res) {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .where({ 'orders.tenant_id': req.tenantId })
      .select(
        'orders.*',
        'users.email as customer_email',
        'users.first_name as customer_first_name',
        'users.last_name as customer_last_name'
      );

    if (status) {
      query = query.where({ 'orders.status': status });
    }

    const [{ total }] = await query.clone().count('* as total');
    const orders = await query
      .orderBy('orders.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return response.paginated(res, orders, page, limit, total);
  } catch (error) {
    logger.error('Get orders error', { error: error.message });
    return response.error(res, 'Failed to fetch orders', 500);
  }
}

async function getOrder(req, res) {
  try {
    const { id } = req.params;

    const order = await db('orders')
      .leftJoin('users', 'orders.customer_id', 'users.id')
      .where({ 'orders.id': id, 'orders.tenant_id': req.tenantId })
      .select(
        'orders.*',
        'users.email as customer_email',
        'users.first_name as customer_first_name',
        'users.last_name as customer_last_name'
      )
      .first();

    if (!order) {
      return response.error(res, 'Order not found', 404);
    }

    const items = await db('order_items')
      .where({ order_id: id })
      .select('*');

    return response.success(res, {
      ...order,
      items
    });
  } catch (error) {
    logger.error('Get order error', { error: error.message });
    return response.error(res, 'Failed to fetch order', 500);
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await db('orders')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!order) {
      return response.error(res, 'Order not found', 404);
    }

    await db('orders').where({ id }).update({ status });

    await db('audit_logs').insert({
      actor_user_id: req.user.id,
      tenant_id: req.tenantId,
      action: 'UPDATE_STATUS',
      entity: 'order',
      entity_id: id,
      meta_json: JSON.stringify({ old_status: order.status, new_status: status })
    });

    logger.info('Order status updated', { orderId: id, status, userId: req.user.id });

    return response.success(res, null, 'Order status updated');
  } catch (error) {
    logger.error('Update order status error', { error: error.message });
    return response.error(res, 'Failed to update order status', 500);
  }
}

async function getCustomerOrders(req, res) {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const query = db('orders')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId });

    const [{ total }] = await query.clone().count('* as total');
    const orders = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return response.paginated(res, orders, page, limit, total);
  } catch (error) {
    logger.error('Get customer orders error', { error: error.message });
    return response.error(res, 'Failed to fetch orders', 500);
  }
}

async function getCustomerOrder(req, res) {
  try {
    const { id } = req.params;

    const order = await db('orders')
      .where({ id, customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!order) {
      return response.error(res, 'Order not found', 404);
    }

    const items = await db('order_items')
      .where({ order_id: id });

    return response.success(res, {
      ...order,
      items
    });
  } catch (error) {
    logger.error('Get customer order error', { error: error.message });
    return response.error(res, 'Failed to fetch order', 500);
  }
}

module.exports = {
  getOrders,
  getOrder,
  updateOrderStatus,
  getCustomerOrders,
  getCustomerOrder
};
