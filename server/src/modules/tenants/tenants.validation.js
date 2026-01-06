const Joi = require('joi');

const createTenantSchema = Joi.object({
  name: Joi.string().max(255).required(),
  slug: Joi.string().max(100).pattern(/^[a-z0-9-]+$/).required(),
  plan_id: Joi.number().integer().required(),
  contact_email: Joi.string().email().required(),
  contact_phone: Joi.string().max(50).optional(),
  address: Joi.string().optional(),
  admin_email: Joi.string().email().required(),
  admin_password: Joi.string().min(8).required(),
  admin_first_name: Joi.string().max(100).required(),
  admin_last_name: Joi.string().max(100).required()
});

const updateTenantStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'active', 'suspended', 'cancelled').required()
});

const updateTenantSchema = Joi.object({
  name: Joi.string().max(255).optional(),
  contact_email: Joi.string().email().optional(),
  contact_phone: Joi.string().max(50).optional(),
  address: Joi.string().optional(),
  theme_json: Joi.object().optional(),
  settings_json: Joi.object().optional()
});

module.exports = {
  createTenantSchema,
  updateTenantStatusSchema,
  updateTenantSchema
};
