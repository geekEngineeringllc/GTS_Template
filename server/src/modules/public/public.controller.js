const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getShop(req, res) {
  try {
    const { tenantSlug } = req.params;

    const tenant = await db('tenants')
      .where({ slug: tenantSlug, status: 'active' })
      .select('id', 'name', 'slug', 'theme_json', 'contact_email', 'contact_phone', 'address')
      .first();

    if (!tenant) {
      return response.error(res, 'Shop not found', 404);
    }

    return response.success(res, tenant);
  } catch (error) {
    logger.error('Get shop error', { error: error.message });
    return response.error(res, 'Failed to fetch shop', 500);
  }
}

async function getPublicCategories(req, res) {
  try {
    const { tenantSlug } = req.params;

    const tenant = await db('tenants')
      .where({ slug: tenantSlug, status: 'active' })
      .first();

    if (!tenant) {
      return response.error(res, 'Shop not found', 404);
    }

    const categories = await db('categories')
      .where({ tenant_id: tenant.id, active: true })
      .orderBy('sort_order', 'asc')
      .select('id', 'name', 'slug', 'description', 'image_url', 'parent_id');

    return response.success(res, categories);
  } catch (error) {
    logger.error('Get public categories error', { error: error.message });
    return response.error(res, 'Failed to fetch categories', 500);
  }
}

async function getPublicProducts(req, res) {
  try {
    const { tenantSlug } = req.params;
    const { page = 1, limit = 20, category_id, search, sort = 'newest' } = req.query;
    const offset = (page - 1) * limit;

    const tenant = await db('tenants')
      .where({ slug: tenantSlug, status: 'active' })
      .first();

    if (!tenant) {
      return response.error(res, 'Shop not found', 404);
    }

    let query = db('products')
      .where({ tenant_id: tenant.id, status: 'active' });

    if (category_id) {
      query = query.where({ category_id });
    }

    if (search) {
      query = query.where(function() {
        this.where('name', 'like', `%${search}%`)
          .orWhere('description', 'like', `%${search}%`)
          .orWhere('brand', 'like', `%${search}%`);
      });
    }

    if (sort === 'price_low') {
      query = query.orderBy('price', 'asc');
    } else if (sort === 'price_high') {
      query = query.orderBy('price', 'desc');
    } else if (sort === 'name') {
      query = query.orderBy('name', 'asc');
    } else {
      query = query.orderBy('created_at', 'desc');
    }

    const [{ total }] = await query.clone().count('* as total');
    const products = await query
      .select('id', 'name', 'slug', 'description', 'price', 'compare_at_price', 'brand', 'stock_qty')
      .limit(limit)
      .offset(offset);

    for (const product of products) {
      const images = await db('product_images')
        .where({ product_id: product.id })
        .orderBy('sort_order', 'asc')
        .limit(1)
        .select('url');

      product.image = images[0]?.url || null;
    }

    return response.paginated(res, products, page, limit, total);
  } catch (error) {
    logger.error('Get public products error', { error: error.message });
    return response.error(res, 'Failed to fetch products', 500);
  }
}

async function getPublicProduct(req, res) {
  try {
    const { tenantSlug, productSlug } = req.params;

    const tenant = await db('tenants')
      .where({ slug: tenantSlug, status: 'active' })
      .first();

    if (!tenant) {
      return response.error(res, 'Shop not found', 404);
    }

    const product = await db('products')
      .where({ tenant_id: tenant.id, slug: productSlug, status: 'active' })
      .first();

    if (!product) {
      return response.error(res, 'Product not found', 404);
    }

    const images = await db('product_images')
      .where({ product_id: product.id })
      .orderBy('sort_order', 'asc')
      .select('url', 'alt_text');

    const variants = await db('product_variants')
      .where({ product_id: product.id, active: true })
      .select('id', 'name', 'price_delta', 'stock_qty');

    const attributes = await db('product_attributes')
      .where({ product_id: product.id })
      .select('key', 'value');

    return response.success(res, {
      ...product,
      images,
      variants,
      attributes
    });
  } catch (error) {
    logger.error('Get public product error', { error: error.message });
    return response.error(res, 'Failed to fetch product', 500);
  }
}

module.exports = {
  getShop,
  getPublicCategories,
  getPublicProducts,
  getPublicProduct
};
