const express = require('express');
const router = express.Router();
const couponsController = require('./coupons.controller');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');

router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  couponsController.getCoupons
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  couponsController.createCoupon
);

router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  couponsController.updateCoupon
);

router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  couponsController.deleteCoupon
);

module.exports = router;
