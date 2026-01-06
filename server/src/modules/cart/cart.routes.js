const express = require('express');
const router = express.Router();
const cartController = require('./cart.controller');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');

router.get(
  '/',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  cartController.getCart
);

router.post(
  '/items',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  cartController.addToCart
);

router.patch(
  '/items/:id',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  cartController.updateCartItem
);

router.delete(
  '/items/:id',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  cartController.removeCartItem
);

router.post(
  '/checkout',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  cartController.checkout
);

module.exports = router;
