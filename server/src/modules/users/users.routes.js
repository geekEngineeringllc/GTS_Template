const express = require('express');
const router = express.Router();
const usersController = require('./users.controller');
const { authenticate, authorize, tenantScope } = require('../../middleware/auth');

router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'MANAGER'),
  tenantScope,
  usersController.getUsers
);

router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  usersController.createUser
);

router.patch(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  tenantScope,
  usersController.updateUser
);

module.exports = router;
