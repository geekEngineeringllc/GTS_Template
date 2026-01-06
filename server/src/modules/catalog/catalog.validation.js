const Joi = require('joi');

const createCategorySchema = Joi.object({
  name: Joi.string().max(255).required(),
  slug: Joi.string().max(255).pattern(/^[a-z0-9-]+$/).required(),
  description: Joi.string().optional().allow(''),
  parent_id: Joi.number().integer().optional().allow(null),
  image_url: Joi.string().max(500).optional(),
  sort_order: Joi.number().integer().optional()
});

const createProductSchema = Joi.object({
  category_id: Joi.number().integer().optional().allow(null),
  name: Joi.string().max(255).required(),
  slug: Joi.string().max(255).pattern(/^[a-z0-9-]+$/).required(),
  description: Joi.string().optional().allow(''),
  price: Joi.number().min(0).required(),
  compare_at_price: Joi.number().min(0).optional().allow(null),
  cost: Joi.number().min(0).optional().allow(null),
  sku: Joi.string().max(100).required(),
  barcode: Joi.string().max(100).optional(),
  stock_qty: Joi.number().integer().optional(),
  track_inventory: Joi.boolean().optional(),
  brand: Joi.string().max(100).optional(),
  tags: Joi.array().items(Joi.string()).optional(),
  status: Joi.string().valid('draft', 'active', 'archived').optional()
});

const updateProductSchema = createProductSchema.fork(
  ['name', 'slug', 'price', 'sku'],
  (schema) => schema.optional()
);

module.exports = {
  createCategorySchema,
  createProductSchema,
  updateProductSchema
};
