# API Documentation

Base URL: `http://localhost:3000/api/v1`

All authenticated endpoints require `Authorization: Bearer <token>` header.

## Authentication

### POST /auth/login

Login with email and password.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "tenant_id": 1,
      "roles": [{ "name": "ADMIN", "tenant_id": 1 }]
    },
    "tokens": {
      "accessToken": "eyJhbG...",
      "refreshToken": "eyJhbG..."
    }
  }
}
```

### POST /auth/register/:tenantSlug

Register new customer account.

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "SecurePass@123",
  "first_name": "Jane",
  "last_name": "Smith",
  "phone": "+1234567890"
}
```

### POST /auth/refresh

Refresh access token.

**Request:**
```json
{
  "refreshToken": "eyJhbG..."
}
```

### POST /auth/logout

Logout (requires auth).

### GET /auth/me

Get current user info (requires auth).

## SuperAdmin - Platform Management

### GET /platform/tenants

List all tenants (SuperAdmin only).

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 20)
- `status` (pending|active|suspended|cancelled)
- `search` (search name, slug, email)

### POST /platform/tenants

Create new tenant (SuperAdmin only).

**Request:**
```json
{
  "name": "My Electronics Store",
  "slug": "my-electronics",
  "plan_id": 1,
  "contact_email": "contact@mystore.com",
  "contact_phone": "+1234567890",
  "address": "123 Main St",
  "admin_email": "admin@mystore.com",
  "admin_password": "SecurePass@123",
  "admin_first_name": "Shop",
  "admin_last_name": "Owner"
}
```

### GET /platform/tenants/:id

Get tenant details (SuperAdmin only).

### PATCH /platform/tenants/:id/status

Update tenant status (SuperAdmin only).

**Request:**
```json
{
  "status": "active"
}
```

### GET /platform/tenants/analytics

Get platform analytics (SuperAdmin only).

## Tenant Settings

### GET /tenant/me

Get current tenant settings (Admin, Manager, Employee).

### PATCH /tenant/me

Update tenant settings (Admin only).

**Request:**
```json
{
  "name": "Updated Store Name",
  "contact_email": "new@example.com",
  "theme_json": {
    "primaryColor": "#3B82F6",
    "logo": "https://..."
  },
  "settings_json": {
    "currency": "USD",
    "taxRate": 0.08
  }
}
```

## Catalog Management

### GET /catalog/categories

List categories (requires auth, tenant-scoped).

### POST /catalog/categories

Create category (Admin, Manager).

**Request:**
```json
{
  "name": "Electronics",
  "slug": "electronics",
  "description": "Electronic devices",
  "parent_id": null,
  "image_url": "https://...",
  "sort_order": 0
}
```

### PATCH /catalog/categories/:id

Update category (Admin, Manager).

### DELETE /catalog/categories/:id

Delete category (Admin only).

### GET /catalog/products

List products (tenant-scoped).

**Query Parameters:**
- `page`, `limit`
- `category_id`
- `status` (draft|active|archived)
- `search`

### GET /catalog/products/:id

Get product with images, variants, attributes.

### POST /catalog/products

Create product (Admin, Manager).

**Request:**
```json
{
  "category_id": 1,
  "name": "iPhone 15 Pro",
  "slug": "iphone-15-pro",
  "description": "Latest iPhone",
  "price": 999.00,
  "compare_at_price": 1099.00,
  "sku": "IPH-15-001",
  "stock_qty": 50,
  "brand": "Apple",
  "tags": ["phone", "apple"],
  "status": "active"
}
```

### PATCH /catalog/products/:id

Update product (Admin, Manager).

### DELETE /catalog/products/:id

Delete product (Admin only).

## Order Management

### GET /orders

List orders (Admin, Manager, Employee).

**Query Parameters:**
- `page`, `limit`
- `status`

### GET /orders/:id

Get order details with items.

### PATCH /orders/:id/status

Update order status.

**Request:**
```json
{
  "status": "processing"
}
```

**Order Statuses:**
- pending
- confirmed
- processing
- shipped
- delivered
- cancelled
- refunded

### GET /orders/my/list

Customer's order history (Customer only).

### GET /orders/my/:id

Customer's order details (Customer only).

## Cart & Checkout

### GET /cart

Get customer's cart (Customer).

### POST /cart/items

Add item to cart (Customer).

**Request:**
```json
{
  "product_id": 1,
  "variant_id": null,
  "qty": 2
}
```

### PATCH /cart/items/:id

Update cart item quantity.

**Request:**
```json
{
  "qty": 3
}
```

### DELETE /cart/items/:id

Remove item from cart.

### POST /cart/checkout

Place order (Customer).

**Request:**
```json
{
  "shipping_address": {
    "full_name": "John Doe",
    "phone": "+1234567890",
    "line1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "US"
  },
  "billing_address": { ... },
  "payment_method": "cod",
  "coupon_code": "WELCOME10"
}
```

## Public Endpoints (No Auth Required)

### GET /public/:tenantSlug

Get shop information.

### GET /public/:tenantSlug/categories

Get shop categories.

### GET /public/:tenantSlug/products

Browse products.

**Query Parameters:**
- `page`, `limit`
- `category_id`
- `search`
- `sort` (newest|price_low|price_high|name)

### GET /public/:tenantSlug/products/:productSlug

Get product details.

## Users Management

### GET /users

List shop users (Admin, Manager).

### POST /users

Create user (Admin only).

**Request:**
```json
{
  "email": "employee@example.com",
  "password": "SecurePass@123",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "role": "EMPLOYEE"
}
```

**Valid Roles:** MANAGER, EMPLOYEE

### PATCH /users/:id

Update user (Admin only).

## Coupons

### GET /coupons

List coupons (Admin, Manager).

### POST /coupons

Create coupon (Admin, Manager).

**Request:**
```json
{
  "code": "SAVE20",
  "type": "fixed",
  "value": 20.00,
  "min_total": 100.00,
  "max_uses": 50,
  "start_at": "2024-01-01T00:00:00Z",
  "end_at": "2024-12-31T23:59:59Z"
}
```

**Coupon Types:**
- `percentage` - value is percentage (0-100)
- `fixed` - value is fixed amount

### PATCH /coupons/:id

Update coupon (Admin, Manager).

### DELETE /coupons/:id

Delete coupon (Admin only).

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "\"email\" must be a valid email"
    }
  ]
}
```

**Common Status Codes:**
- 200 - Success
- 201 - Created
- 400 - Bad Request / Validation Error
- 401 - Unauthorized
- 403 - Forbidden
- 404 - Not Found
- 500 - Internal Server Error

## Rate Limiting

- 100 requests per 15 minutes per IP
- Returns 429 when exceeded

## Pagination

Paginated responses include:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```
