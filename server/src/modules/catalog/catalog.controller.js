const db = require('../../config/database');
const response = require('../../utils/response');
const logger = require('../../utils/logger');

async function getCategories(req, res) {
  try {
    const categories = await db('categories')
      .where({ tenant_id: req.tenantId, active: true })
      .orderBy('sort_order', 'asc')
      .select('*');

    return response.success(res, categories);
  } catch (error) {
    logger.error('Get categories error', { error: error.message });
    return response.error(res, 'Failed to fetch categories', 500);
  }
}

async function createCategory(req, res) {
  try {
    const { name, slug, description, parent_id, image_url, sort_order } = req.body;

    const existing = await db('categories')
      .where({ tenant_id: req.tenantId, slug })
      .first();

    if (existing) {
      return response.error(res, 'Category slug already exists', 400);
    }

    const [categoryId] = await db('categories').insert({
      tenant_id: req.tenantId,
      name,
      slug,
      description,
      parent_id,
      image_url,
      sort_order: sort_order || 0
    });

    logger.info('Category created', { categoryId, tenantId: req.tenantId });

    return response.success(res, { categoryId }, 'Category created', 201);
  } catch (error) {
    logger.error('Create category error', { error: error.message });
    return response.error(res, 'Failed to create category', 500);
  }
}

async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.tenant_id;

    const category = await db('categories')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!category) {
      return response.error(res, 'Category not found', 404);
    }

    await db('categories').where({ id }).update(updateData);

    logger.info('Category updated', { categoryId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Category updated');
  } catch (error) {
    logger.error('Update category error', { error: error.message });
    return response.error(res, 'Failed to update category', 500);
  }
}

async function deleteCategory(req, res) {
  try {
    const { id } = req.params;

    const category = await db('categories')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!category) {
      return response.error(res, 'Category not found', 404);
    }

    await db('categories').where({ id }).del();

    logger.info('Category deleted', { categoryId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Category deleted');
  } catch (error) {
    logger.error('Delete category error', { error: error.message });
    return response.error(res, 'Failed to delete category', 500);
  }
}

async function getProducts(req, res) {
  try {
    const { page = 1, limit = 20, category_id, status, search } = req.query;
    const offset = (page - 1) * limit;

    let query = db('products')
      .where({ tenant_id: req.tenantId });

    if (category_id) {
      query = query.where({ category_id });
    }

    if (status) {
      query = query.where({ status });
    }

    if (search) {
      query = query.where(function() {
        this.where('name', 'like', `%${search}%`)
          .orWhere('sku', 'like', `%${search}%`)
          .orWhere('brand', 'like', `%${search}%`);
      });
    }

    const [{ total }] = await query.clone().count('* as total');
    const products = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return response.paginated(res, products, page, limit, total);
  } catch (error) {
    logger.error('Get products error', { error: error.message });
    return response.error(res, 'Failed to fetch products', 500);
  }
}

async function getProduct(req, res) {
  try {
    const { id } = req.params;

    const product = await db('products')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!product) {
      return response.error(res, 'Product not found', 404);
    }

    const images = await db('product_images')
      .where({ product_id: id })
      .orderBy('sort_order', 'asc');

    const variants = await db('product_variants')
      .where({ product_id: id });

    const attributes = await db('product_attributes')
      .where({ product_id: id });

    return response.success(res, {
      ...product,
      images,
      variants,
      attributes
    });
  } catch (error) {
    logger.error('Get product error', { error: error.message });
    return response.error(res, 'Failed to fetch product', 500);
  }
}

async function createProduct(req, res) {
  try {
    const productData = {
      tenant_id: req.tenantId,
      ...req.body
    };

    if (productData.tags && Array.isArray(productData.tags)) {
      productData.tags_json = JSON.stringify(productData.tags);
      delete productData.tags;
    }

    const existing = await db('products')
      .where({ tenant_id: req.tenantId, slug: productData.slug })
      .first();

    if (existing) {
      return response.error(res, 'Product slug already exists', 400);
    }

    const [productId] = await db('products').insert(productData);

    logger.info('Product created', { productId, tenantId: req.tenantId });

    return response.success(res, { productId }, 'Product created', 201);
  } catch (error) {
    logger.error('Create product error', { error: error.message });
    return response.error(res, 'Failed to create product', 500);
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.tenant_id;

    if (updateData.tags && Array.isArray(updateData.tags)) {
      updateData.tags_json = JSON.stringify(updateData.tags);
      delete updateData.tags;
    }

    const product = await db('products')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!product) {
      return response.error(res, 'Product not found', 404);
    }

    await db('products').where({ id }).update(updateData);

    logger.info('Product updated', { productId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Product updated');
  } catch (error) {
    logger.error('Update product error', { error: error.message });
    return response.error(res, 'Failed to update product', 500);
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;

    const product = await db('products')
      .where({ id, tenant_id: req.tenantId })
      .first();

    if (!product) {
      return response.error(res, 'Product not found', 404);
    }

    await db('products').where({ id }).del();

    logger.info('Product deleted', { productId: id, tenantId: req.tenantId });

    return response.success(res, null, 'Product deleted');
  } catch (error) {
    logger.error('Delete product error', { error: error.message });
    return response.error(res, 'Failed to delete product', 500);
  }
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
};
