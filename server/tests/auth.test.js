const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');

describe('Authentication Tests', () => {
  beforeAll(async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    await db.destroy();
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@geektechsolutions.com',
          password: 'SuperAdmin@123'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.tokens).toHaveProperty('accessToken');
      expect(response.body.data.tokens).toHaveProperty('refreshToken');
    });

    it('should fail login with invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@geektechsolutions.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should fail login with missing fields', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@geektechsolutions.com'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let accessToken;

    beforeAll(async () => {
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@geektechsolutions.com',
          password: 'SuperAdmin@123'
        });

      accessToken = loginResponse.body.data.tokens.accessToken;
    });

    it('should get user info with valid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('email');
      expect(response.body.data).toHaveProperty('roles');
    });

    it('should fail without token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('Tenant Isolation Tests', () => {
  let adminToken;
  let tenantId;

  beforeAll(async () => {
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'admin@demostore.com',
        password: 'Admin@123'
      });

    adminToken = loginResponse.body.data.tokens.accessToken;
    tenantId = loginResponse.body.data.user.tenant_id;
  });

  afterAll(async () => {
    await db.destroy();
  });

  it('should only see products from their tenant', async () => {
    const response = await request(app)
      .get('/api/v1/catalog/products')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const products = response.body.data;
    products.forEach(product => {
      expect(product.tenant_id).toBe(tenantId);
    });
  });

  it('should only see orders from their tenant', async () => {
    const response = await request(app)
      .get('/api/v1/orders')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const orders = response.body.data;
    orders.forEach(order => {
      expect(order.tenant_id).toBe(tenantId);
    });
  });
});

describe('Role-Based Access Control Tests', () => {
  let superAdminToken;
  let adminToken;
  let managerToken;
  let customerToken;

  beforeAll(async () => {
    const superAdminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@geektechsolutions.com', password: 'SuperAdmin@123' });
    superAdminToken = superAdminRes.body.data.tokens.accessToken;

    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@demostore.com', password: 'Admin@123' });
    adminToken = adminRes.body.data.tokens.accessToken;

    const managerRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'manager@demostore.com', password: 'Manager@123' });
    managerToken = managerRes.body.data.tokens.accessToken;

    const customerRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'customer@example.com', password: 'Customer@123' });
    customerToken = customerRes.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    await db.destroy();
  });

  it('SuperAdmin should access platform tenants', async () => {
    const response = await request(app)
      .get('/api/v1/platform/tenants')
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('Admin should NOT access platform tenants', async () => {
    const response = await request(app)
      .get('/api/v1/platform/tenants')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(403);
  });

  it('Manager should access products', async () => {
    const response = await request(app)
      .get('/api/v1/catalog/products')
      .set('Authorization', `Bearer ${managerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('Customer should NOT access admin products endpoint', async () => {
    const response = await request(app)
      .get('/api/v1/catalog/products')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(response.status).toBe(403);
  });

  it('Customer should access their cart', async () => {
    const response = await request(app)
      .get('/api/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
