/**
 * Shop Platform API Server
 *
 * Copyright (c) 2024-2025 Geek Engineering LLC / Geek Tech Solutions (GTS)
 * All Rights Reserved - Proprietary and Confidential
 *
 * This software is part of the GTS Apprenticeship Program.
 * Unauthorized copying, distribution, or use is strictly prohibited.
 *
 * For licensing information, see LICENSE file.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const logger = require('./utils/logger');
const correlationMiddleware = require('./utils/correlation');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const tenantsRoutes = require('./modules/tenants/tenants.routes');
const catalogRoutes = require('./modules/catalog/catalog.routes');
const ordersRoutes = require('./modules/orders/orders.routes');
const cartRoutes = require('./modules/cart/cart.routes');
const publicRoutes = require('./modules/public/public.routes');
const usersRoutes = require('./modules/users/users.routes');
const couponsRoutes = require('./modules/coupons/coupons.routes');

const app = express();
const PORT = process.env.PORT || 3000;
const API_VERSION = process.env.API_VERSION || 'v1';

app.use(helmet());

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

app.use(correlationMiddleware);

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests, please try again later'
});

app.use(`/api/${API_VERSION}`, limiter);

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/', (req, res) => {
  res.json({
    message: 'Shop Platform API',
    version: API_VERSION,
    documentation: '/api/docs'
  });
});

app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/platform/tenants`, tenantsRoutes);
app.use(`/api/${API_VERSION}/tenant`, tenantsRoutes);
app.use(`/api/${API_VERSION}/catalog`, catalogRoutes);
app.use(`/api/${API_VERSION}/orders`, ordersRoutes);
app.use(`/api/${API_VERSION}/cart`, cartRoutes);
app.use(`/api/${API_VERSION}/users`, usersRoutes);
app.use(`/api/${API_VERSION}/coupons`, couponsRoutes);
app.use(`/api/${API_VERSION}/public`, publicRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`API Version: ${API_VERSION}`);
});

module.exports = app;
