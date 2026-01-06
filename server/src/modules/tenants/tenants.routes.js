const express = require('express');
const router = express.Router();
const tenantsController = require('./tenants.controller');
const validate = require('../../middleware/validation');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');
const { createTenantSchema, updateTenantStatusSchema, updateTenantSchema } = require('./tenants.validation');

router.post(
  '/',
  authenticate,
  authorize('SUPERADMIN'),
  validate(createTenantSchema),
  tenantsController.createTenant
);

router.get(
  '/',
  authenticate,
  authorize('SUPERADMIN'),
  tenantsController.getTenants
);

router.get(
  '/analytics',
  authenticate,
  authorize('SUPERADMIN'),
  tenantsController.getPlatformAnalytics
);

router.get(
  '/me',
  authenticate,
  tenantScope,
  tenantsController.getTenantSettings
);

router.patch(
  '/me',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  validate(updateTenantSchema),
  tenantsController.updateTenantSettings
);

router.get(
  '/:id',
  authenticate,
  authorize('SUPERADMIN'),
  tenantsController.getTenant
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('SUPERADMIN'),
  validate(updateTenantStatusSchema),
  tenantsController.updateTenantStatus
);

module.exports = router;
