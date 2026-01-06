const express = require('express');
const router = express.Router();
const ordersController = require('./orders.controller');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');

router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'EMPLOYEE'),
  tenantScope,
  ordersController.getOrders
);

router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'EMPLOYEE'),
  tenantScope,
  ordersController.getOrder
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN', 'MANAGER', 'EMPLOYEE'),
  tenantScope,
  ordersController.updateOrderStatus
);

router.get(
  '/my/list',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  ordersController.getCustomerOrders
);

router.get(
  '/my/:id',
  authenticate,
  authorize('CUSTOMER'),
  tenantScope,
  ordersController.getCustomerOrder
);

module.exports = router;
