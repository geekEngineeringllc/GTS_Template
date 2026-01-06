const express = require('express');
const router = express.Router();
const publicController = require('./public.controller');

router.get('/:tenantSlug', publicController.getShop);
router.get('/:tenantSlug/categories', publicController.getPublicCategories);
router.get('/:tenantSlug/products', publicController.getPublicProducts);
router.get('/:tenantSlug/products/:productSlug', publicController.getPublicProduct);

module.exports = router;
