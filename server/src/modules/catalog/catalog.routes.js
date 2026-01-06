const express = require('express');
const router = express.Router();
const catalogController = require('./catalog.controller');
const validate = require('../../middleware/validation');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');
const { createCategorySchema, createProductSchema, updateProductSchema } = require('./catalog.validation');

router.get(
  '/categories',
  authenticate,
  tenantScope,
  catalogController.getCategories
);

router.post(
  '/categories',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  validate(createCategorySchema),
  catalogController.createCategory
);

router.patch(
  '/categories/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  validate(createCategorySchema),
  catalogController.updateCategory
);

router.delete(
  '/categories/:id',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  catalogController.deleteCategory
);

router.get(
  '/products',
  authenticate,
  tenantScope,
  catalogController.getProducts
);

router.get(
  '/products/:id',
  authenticate,
  tenantScope,
  catalogController.getProduct
);

router.post(
  '/products',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  validate(createProductSchema),
  catalogController.createProduct
);

router.patch(
  '/products/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  validate(updateProductSchema),
  catalogController.updateProduct
);

router.delete(
  '/products/:id',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  catalogController.deleteProduct
);

module.exports = router;
