const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getCart(req, res) {
  try {
    let cart = await db('carts')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!cart) {
      const [cartId] = await db('carts').insert({
        tenant_id: req.tenantId,
        customer_id: req.user.id
      });

      cart = { id: cartId, tenant_id: req.tenantId, customer_id: req.user.id };
    }

    const items = await db('cart_items')
      .join('products', 'cart_items.product_id', 'products.id')
      .where({ cart_id: cart.id })
      .select(
        'cart_items.*',
        'products.name as product_name',
        'products.slug as product_slug',
        'products.stock_qty as available_stock'
      );

    const subtotal = items.reduce((sum, item) => sum + (item.price_snapshot * item.qty), 0);

    return response.success(res, {
      cart,
      items,
      summary: {
        subtotal,
        itemCount: items.reduce((sum, item) => sum + item.qty, 0)
      }
    });
  } catch (error) {
    logger.error('Get cart error', { error: error.message });
    return response.error(res, 'Failed to fetch cart', 500);
  }
}

async function addToCart(req, res) {
  try {
    const { product_id, variant_id, qty } = req.body;

    let cart = await db('carts')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!cart) {
      const [cartId] = await db('carts').insert({
        tenant_id: req.tenantId,
        customer_id: req.user.id
      });

      cart = { id: cartId };
    }

    const product = await db('products')
      .where({ id: product_id, tenant_id: req.tenantId, status: 'active' })
      .first();

    if (!product) {
      return response.error(res, 'Product not found', 404);
    }

    if (product.track_inventory && product.stock_qty < qty) {
      return response.error(res, 'Insufficient stock', 400);
    }

    const existing = await db('cart_items')
      .where({
        cart_id: cart.id,
        product_id,
        variant_id: variant_id || null
      })
      .first();

    if (existing) {
      await db('cart_items')
        .where({ id: existing.id })
        .update({ qty: existing.qty + qty });
    } else {
      await db('cart_items').insert({
        cart_id: cart.id,
        product_id,
        variant_id,
        qty,
        price_snapshot: product.price
      });
    }

    logger.info('Item added to cart', { cartId: cart.id, productId: product_id, qty });

    return response.success(res, null, 'Item added to cart');
  } catch (error) {
    logger.error('Add to cart error', { error: error.message });
    return response.error(res, 'Failed to add item to cart', 500);
  }
}

async function updateCartItem(req, res) {
  try {
    const { id } = req.params;
    const { qty } = req.body;

    const cart = await db('carts')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!cart) {
      return response.error(res, 'Cart not found', 404);
    }

    const item = await db('cart_items')
      .where({ id, cart_id: cart.id })
      .first();

    if (!item) {
      return response.error(res, 'Cart item not found', 404);
    }

    await db('cart_items').where({ id }).update({ qty });

    logger.info('Cart item updated', { itemId: id, qty });

    return response.success(res, null, 'Cart item updated');
  } catch (error) {
    logger.error('Update cart item error', { error: error.message });
    return response.error(res, 'Failed to update cart item', 500);
  }
}

async function removeCartItem(req, res) {
  try {
    const { id } = req.params;

    const cart = await db('carts')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!cart) {
      return response.error(res, 'Cart not found', 404);
    }

    await db('cart_items')
      .where({ id, cart_id: cart.id })
      .del();

    logger.info('Cart item removed', { itemId: id });

    return response.success(res, null, 'Item removed from cart');
  } catch (error) {
    logger.error('Remove cart item error', { error: error.message });
    return response.error(res, 'Failed to remove item', 500);
  }
}

async function checkout(req, res) {
  const trx = await db.transaction();

  try {
    const { shipping_address, billing_address, payment_method = 'cod', coupon_code } = req.body;

    const cart = await trx('carts')
      .where({ customer_id: req.user.id, tenant_id: req.tenantId })
      .first();

    if (!cart) {
      await trx.rollback();
      return response.error(res, 'Cart not found', 404);
    }

    const items = await trx('cart_items')
      .join('products', 'cart_items.product_id', 'products.id')
      .where({ cart_id: cart.id })
      .select('cart_items.*', 'products.name', 'products.stock_qty', 'products.track_inventory');

    if (items.length === 0) {
      await trx.rollback();
      return response.error(res, 'Cart is empty', 400);
    }

    for (const item of items) {
      if (item.track_inventory && item.stock_qty < item.qty) {
        await trx.rollback();
        return response.error(res, `Insufficient stock for ${item.name}`, 400);
      }
    }

    let subtotal = items.reduce((sum, item) => sum + (item.price_snapshot * item.qty), 0);
    let discount = 0;

    if (coupon_code) {
      const coupon = await trx('coupons')
        .where({ tenant_id: req.tenantId, code: coupon_code, active: true })
        .first();

      if (coupon && subtotal >= coupon.min_total) {
        if (coupon.type === 'percentage') {
          discount = subtotal * (coupon.value / 100);
        } else {
          discount = coupon.value;
        }
      }
    }

    const tenant = await trx('tenants').where({ id: req.tenantId }).first();
    const settings = JSON.parse(tenant.settings_json || '{}');

    const tax = (subtotal - discount) * (settings.taxRate || 0);
    const shipping = settings.shippingFlat || 0;
    const total = subtotal - discount + tax + shipping;

    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const [orderId] = await trx('orders').insert({
      tenant_id: req.tenantId,
      customer_id: req.user.id,
      order_number: orderNumber,
      status: 'pending',
      subtotal,
      discount,
      tax,
      shipping,
      total,
      payment_method,
      payment_status: payment_method === 'cod' ? 'pending' : 'pending',
      shipping_address_json: JSON.stringify(shipping_address),
      billing_address_json: JSON.stringify(billing_address || shipping_address)
    });

    for (const item of items) {
      await trx('order_items').insert({
        order_id: orderId,
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: item.name,
        qty: item.qty,
        price_snapshot: item.price_snapshot,
        total: item.price_snapshot * item.qty
      });

      if (item.track_inventory) {
        await trx('products')
          .where({ id: item.product_id })
          .decrement('stock_qty', item.qty);
      }
    }

    await trx('cart_items').where({ cart_id: cart.id }).del();

    await trx.commit();

    logger.info('Order created', { orderId, orderNumber, userId: req.user.id });

    return response.success(res, { orderId, orderNumber }, 'Order placed successfully', 201);
  } catch (error) {
    await trx.rollback();
    logger.error('Checkout error', { error: error.message });
    return response.error(res, 'Checkout failed', 500);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  checkout
};
