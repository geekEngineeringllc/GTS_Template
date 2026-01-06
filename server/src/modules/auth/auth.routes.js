const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validate = require('../../middleware/validation');
const { authenticate } = require('../../middleware/auth');
const { loginSchema, registerCustomerSchema, refreshTokenSchema } = require('./auth.validation');

router.post('/login', validate(loginSchema), authController.login);
router.post('/register/:tenantSlug', validate(registerCustomerSchema), authController.registerCustomer);
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.me);

module.exports = router;
