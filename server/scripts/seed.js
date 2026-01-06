const db = require('../src/config/database');
const logger = require('../src/utils/logger');
const bcrypt = require('bcrypt');

async function runSeeds() {
  try {
    logger.info('Starting database seeding...');

    logger.info('Seeding plans...');
    const [freePlanId] = await db('plans').insert({
      name: 'Free',
      description: 'Basic plan for testing',
      price: 0,
      limits_json: JSON.stringify({ products: 100, users: 5 }),
      active: true
    });

    const [proPlanId] = await db('plans').insert({
      name: 'Pro',
      description: 'Professional plan',
      price: 49.99,
      limits_json: JSON.stringify({ products: 1000, users: 20 }),
      active: true
    });

    logger.info('Seeding roles...');
    const [superAdminRoleId] = await db('roles').insert({ name: 'SUPERADMIN', description: 'Platform SuperAdmin' });
    const [adminRoleId] = await db('roles').insert({ name: 'ADMIN', description: 'Shop Owner/Admin' });
    const [managerRoleId] = await db('roles').insert({ name: 'MANAGER', description: 'Shop Manager' });
    const [employeeRoleId] = await db('roles').insert({ name: 'EMPLOYEE', description: 'Shop Employee' });
    const [customerRoleId] = await db('roles').insert({ name: 'CUSTOMER', description: 'Customer/User' });

    logger.info('Creating SuperAdmin user...');
    const superAdminPassword = await bcrypt.hash(process.env.SUPERADMIN_PASSWORD || 'SuperAdmin@123', 10);
    const [superAdminUserId] = await db('users').insert({
      tenant_id: null,
      email: process.env.SUPERADMIN_EMAIL || 'admin@geektechsolutions.com',
      password_hash: superAdminPassword,
      first_name: 'Super',
      last_name: 'Admin',
      status: 'active'
    });

    await db('user_roles').insert({
      user_id: superAdminUserId,
      role_id: superAdminRoleId,
      tenant_id: null
    });

    logger.info('Creating demo tenant...');
    const [demoTenantId] = await db('tenants').insert({
      name: 'Demo Electronics Store',
      slug: 'demo-store',
      plan_id: proPlanId,
      status: 'active',
      theme_json: JSON.stringify({
        primaryColor: '#3B82F6',
        secondaryColor: '#10B981',
        logo: 'https://via.placeholder.com/150',
        fontFamily: 'Inter'
      }),
      settings_json: JSON.stringify({
        currency: 'USD',
        taxRate: 0.08,
        shippingFlat: 5.99
      }),
      contact_email: 'demo@demostore.com',
      contact_phone: '+1234567890',
      address: '123 Demo Street, Demo City, DC 12345'
    });

    logger.info('Creating demo shop admin...');
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const [adminUserId] = await db('users').insert({
      tenant_id: demoTenantId,
      email: 'admin@demostore.com',
      password_hash: adminPassword,
      first_name: 'Shop',
      last_name: 'Admin',
      status: 'active'
    });

    await db('user_roles').insert({
      user_id: adminUserId,
      role_id: adminRoleId,
      tenant_id: demoTenantId
    });

    logger.info('Creating manager user...');
    const managerPassword = await bcrypt.hash('Manager@123', 10);
    const [managerUserId] = await db('users').insert({
      tenant_id: demoTenantId,
      email: 'manager@demostore.com',
      password_hash: managerPassword,
      first_name: 'Store',
      last_name: 'Manager',
      status: 'active'
    });

    await db('user_roles').insert({
      user_id: managerUserId,
      role_id: managerRoleId,
      tenant_id: demoTenantId
    });

    logger.info('Creating employee user...');
    const employeePassword = await bcrypt.hash('Employee@123', 10);
    const [employeeUserId] = await db('users').insert({
      tenant_id: demoTenantId,
      email: 'employee@demostore.com',
      password_hash: employeePassword,
      first_name: 'Store',
      last_name: 'Employee',
      status: 'active'
    });

    await db('user_roles').insert({
      user_id: employeeUserId,
      role_id: employeeRoleId,
      tenant_id: demoTenantId
    });

    logger.info('Creating demo customer...');
    const customerPassword = await bcrypt.hash('Customer@123', 10);
    const [customerUserId] = await db('users').insert({
      tenant_id: demoTenantId,
      email: 'customer@example.com',
      password_hash: customerPassword,
      first_name: 'John',
      last_name: 'Doe',
      phone: '+1987654321',
      status: 'active'
    });

    await db('user_roles').insert({
      user_id: customerUserId,
      role_id: customerRoleId,
      tenant_id: demoTenantId
    });

    logger.info('Seeding categories...');
    const [electronicsId] = await db('categories').insert({
      tenant_id: demoTenantId,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and gadgets'
    });

    const [laptopsId] = await db('categories').insert({
      tenant_id: demoTenantId,
      name: 'Laptops',
      slug: 'laptops',
      parent_id: electronicsId,
      description: 'Laptop computers'
    });

    const [phonesId] = await db('categories').insert({
      tenant_id: demoTenantId,
      name: 'Smartphones',
      slug: 'smartphones',
      parent_id: electronicsId,
      description: 'Mobile phones'
    });

    const [accessoriesId] = await db('categories').insert({
      tenant_id: demoTenantId,
      name: 'Accessories',
      slug: 'accessories',
      description: 'Tech accessories'
    });

    logger.info('Seeding products...');
    const products = [
      {
        tenant_id: demoTenantId,
        category_id: laptopsId,
        name: 'MacBook Pro 14"',
        slug: 'macbook-pro-14',
        description: 'Apple MacBook Pro 14-inch with M2 Pro chip',
        price: 1999.00,
        compare_at_price: 2199.00,
        sku: 'MBP-14-001',
        stock_qty: 15,
        brand: 'Apple',
        tags_json: JSON.stringify(['laptop', 'apple', 'premium']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: laptopsId,
        name: 'Dell XPS 15',
        slug: 'dell-xps-15',
        description: 'Dell XPS 15 with Intel i7 processor',
        price: 1599.00,
        sku: 'DELL-XPS-001',
        stock_qty: 20,
        brand: 'Dell',
        tags_json: JSON.stringify(['laptop', 'dell', 'windows']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: phonesId,
        name: 'iPhone 15 Pro',
        slug: 'iphone-15-pro',
        description: 'Latest iPhone with A17 Pro chip',
        price: 999.00,
        sku: 'IPH-15-001',
        stock_qty: 50,
        brand: 'Apple',
        tags_json: JSON.stringify(['phone', 'apple', 'smartphone']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: phonesId,
        name: 'Samsung Galaxy S24',
        slug: 'samsung-galaxy-s24',
        description: 'Samsung flagship phone',
        price: 899.00,
        sku: 'SAM-S24-001',
        stock_qty: 40,
        brand: 'Samsung',
        tags_json: JSON.stringify(['phone', 'samsung', 'android']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: accessoriesId,
        name: 'AirPods Pro',
        slug: 'airpods-pro',
        description: 'Wireless earbuds with active noise cancellation',
        price: 249.00,
        sku: 'APP-001',
        stock_qty: 100,
        brand: 'Apple',
        tags_json: JSON.stringify(['audio', 'wireless', 'earbuds']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: accessoriesId,
        name: 'Magic Mouse',
        slug: 'magic-mouse',
        description: 'Apple Magic Mouse',
        price: 79.00,
        sku: 'MM-001',
        stock_qty: 75,
        brand: 'Apple',
        tags_json: JSON.stringify(['mouse', 'wireless', 'accessory']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: accessoriesId,
        name: 'USB-C Hub',
        slug: 'usb-c-hub',
        description: '7-in-1 USB-C Hub with multiple ports',
        price: 49.00,
        sku: 'HUB-001',
        stock_qty: 60,
        brand: 'Generic',
        tags_json: JSON.stringify(['hub', 'usb-c', 'accessory']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: laptopsId,
        name: 'Lenovo ThinkPad X1',
        slug: 'lenovo-thinkpad-x1',
        description: 'Business laptop with excellent keyboard',
        price: 1399.00,
        sku: 'LEN-X1-001',
        stock_qty: 12,
        brand: 'Lenovo',
        tags_json: JSON.stringify(['laptop', 'business', 'lenovo']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: phonesId,
        name: 'Google Pixel 8 Pro',
        slug: 'google-pixel-8-pro',
        description: 'Google Pixel with amazing camera',
        price: 899.00,
        sku: 'GPX-8-001',
        stock_qty: 30,
        brand: 'Google',
        tags_json: JSON.stringify(['phone', 'google', 'android']),
        status: 'active'
      },
      {
        tenant_id: demoTenantId,
        category_id: accessoriesId,
        name: 'Wireless Keyboard',
        slug: 'wireless-keyboard',
        description: 'Bluetooth mechanical keyboard',
        price: 129.00,
        sku: 'KB-001',
        stock_qty: 45,
        brand: 'Keychron',
        tags_json: JSON.stringify(['keyboard', 'wireless', 'mechanical']),
        status: 'active'
      }
    ];

    for (const product of products) {
      await db('products').insert(product);
    }

    logger.info('Seeding coupons...');
    await db('coupons').insert({
      tenant_id: demoTenantId,
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      min_total: 50,
      max_uses: 100,
      active: true
    });

    await db('coupons').insert({
      tenant_id: demoTenantId,
      code: 'SAVE20',
      type: 'fixed',
      value: 20,
      min_total: 100,
      max_uses: 50,
      active: true
    });

    logger.info('Creating sample order...');
    const orderNumber = `ORD-${Date.now()}`;
    const [orderId] = await db('orders').insert({
      tenant_id: demoTenantId,
      customer_id: customerUserId,
      order_number: orderNumber,
      status: 'delivered',
      subtotal: 248.00,
      discount: 0,
      tax: 19.84,
      shipping: 5.99,
      total: 273.83,
      payment_method: 'cod',
      payment_status: 'paid',
      shipping_address_json: JSON.stringify({
        full_name: 'John Doe',
        phone: '+1987654321',
        line1: '456 Customer Ave',
        city: 'Demo City',
        state: 'DC',
        zip: '12345',
        country: 'US'
      })
    });

    await db('order_items').insert({
      order_id: orderId,
      product_id: 5,
      product_name: 'AirPods Pro',
      qty: 1,
      price_snapshot: 249.00,
      total: 249.00
    });

    logger.info('Database seeding completed successfully!');
    logger.info('');
    logger.info('=== Default Accounts ===');
    logger.info('SuperAdmin: admin@geektechsolutions.com / SuperAdmin@123');
    logger.info('Shop Admin: admin@demostore.com / Admin@123');
    logger.info('Manager: manager@demostore.com / Manager@123');
    logger.info('Employee: employee@demostore.com / Employee@123');
    logger.info('Customer: customer@example.com / Customer@123');
    logger.info('');
    logger.info('Demo Shop Slug: demo-store');

    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

runSeeds();
