# Shop Platform Template

**© 2024-2025 Geek Engineering LLC / Geek Tech Solutions (GTS)**
**All Rights Reserved - Proprietary and Confidential**

A production-ready, multi-tenant e-commerce platform template built with React Native (Expo), Node.js, and MySQL. Perfect for creating any type of business website/app (grocery, electronics, restaurant, pharmacy, clothing, services).

---

## ⚠️ COPYRIGHT NOTICE

**This is proprietary software developed by Geek Engineering LLC for the Geek Tech Solutions (GTS) Apprenticeship Program.**

### Intellectual Property Rights
- **Copyright Owner**: Geek Engineering LLC / Geek Tech Solutions (GTS)
- **Protection**: Protected under international copyright law
- **Status**: Proprietary and Confidential

### Usage Restrictions
- ✅ **Apprentices MAY**: View code, study architecture, create video tutorials
- ❌ **Apprentices MAY NOT**: Copy code, reproduce, distribute, or use commercially
- ❌ **STRICTLY PROHIBITED**: Unauthorized reproduction or distribution of source code

### Official Repositories
- Main: https://github.com/thegtspl/GTS_Template.git
- Mirror: https://github.com/thegtspl1-stack/GTS_Template.git

**For licensing inquiries**: Contact Geek Engineering LLC

---

## Architecture

**Multi-Tenant Platform**: One codebase hosts multiple shops (tenants)

**Role Hierarchy**:
- **SuperAdmin** (Geek Tech Solutions) - Platform management
- **Admin** (Shop Owner) - Shop management
- **Manager** - Product and order management
- **Employee** - Order processing
- **Customer** - Browse and purchase

## Tech Stack

### Backend
- Node.js + Express
- MySQL with Knex migrations
- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Tenant isolation at database level

### Frontend
- React Native (Expo) - JavaScript only
- Universal app (iOS, Android, Web)
- React Navigation (Stack, Tabs, Drawer)
- AsyncStorage for secure token storage
- Axios with auto token refresh

### DevOps
- Docker Compose for local development
- Database migrations and seeds
- Automated testing with Jest

## Quick Start

### Prerequisites
- Node.js 18+
- Docker Desktop (or MySQL 8.0)
- Git

### Installation

1. Clone repository:
```bash
git clone <repo-url>
cd GTS_Template
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your configuration

# Client
cp apps/client/.env.example apps/client/.env
# Edit apps/client/.env with API URL
```

4. Start Docker services:
```bash
npm run docker:up
```

5. Run migrations and seeds:
```bash
npm run server:migrate
npm run server:seed
```

6. Start backend server:
```bash
npm run server:dev
```

7. Start frontend (in new terminal):
```bash
npm run client:start
```

Press `w` for web, `a` for Android, `i` for iOS.

## Default Accounts

After seeding, use these credentials to login:

| Role | Email | Password |
|------|-------|----------|
| SuperAdmin | admin@geektechsolutions.com | SuperAdmin@123 |
| Shop Admin | admin@demostore.com | Admin@123 |
| Manager | manager@demostore.com | Manager@123 |
| Employee | employee@demostore.com | Employee@123 |
| Customer | customer@example.com | Customer@123 |

**Demo Shop Slug**: `demo-store`

## Project Structure

```
shop-template/
├── apps/
│   └── client/              # Expo React Native app
│       ├── src/
│       │   ├── components/  # Reusable UI components
│       │   ├── screens/     # All app screens
│       │   ├── navigation/  # Role-based navigation
│       │   ├── context/     # Auth context
│       │   ├── services/    # API and storage
│       │   └── config/      # API endpoints
│       └── App.js
├── server/
│   ├── src/
│   │   ├── config/          # Database, JWT config
│   │   ├── middleware/      # Auth, validation, errors
│   │   ├── modules/         # Feature modules
│   │   │   ├── auth/
│   │   │   ├── tenants/
│   │   │   ├── catalog/
│   │   │   ├── orders/
│   │   │   ├── cart/
│   │   │   ├── users/
│   │   │   ├── coupons/
│   │   │   └── public/
│   │   ├── utils/           # Logger, helpers
│   │   └── app.js
│   ├── migrations/          # Database migrations
│   ├── scripts/             # Migration/seed runners
│   └── tests/               # Jest tests
├── docker/
├── docs/
└── docker-compose.yml
```

## Database Schema

### Core Tables
- `plans` - Subscription plans
- `tenants` - Shop tenants
- `roles` - System roles
- `users` - All users
- `user_roles` - User-role-tenant mapping
- `audit_logs` - Audit trail

### Catalog
- `categories` - Product categories
- `products` - Products
- `product_images`, `product_variants`, `product_attributes`

### Commerce
- `carts`, `cart_items`
- `orders`, `order_items`
- `addresses`
- `coupons`

### Operations
- `inventory_movements`
- `notifications`

## API Endpoints

See [docs/API.md](docs/API.md) for complete API documentation.

### Key Endpoints

**Authentication**
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/register/:tenantSlug` - Customer registration
- `POST /api/v1/auth/refresh` - Refresh token
- `GET /api/v1/auth/me` - Get current user

**SuperAdmin**
- `GET /api/v1/platform/tenants` - List all tenants
- `POST /api/v1/platform/tenants` - Create tenant
- `GET /api/v1/platform/tenants/analytics` - Platform analytics

**Shop Management**
- `GET /api/v1/catalog/products` - List products
- `POST /api/v1/catalog/products` - Create product
- `GET /api/v1/orders` - List orders
- `PATCH /api/v1/orders/:id/status` - Update order status

**Public (Customer)**
- `GET /api/v1/public/:slug` - Get shop info
- `GET /api/v1/public/:slug/products` - Browse products
- `GET /api/v1/cart` - Get cart
- `POST /api/v1/cart/checkout` - Place order

## Testing

Run backend tests:
```bash
npm run server:test
```

Tests include:
- Authentication flow
- Tenant isolation
- Role-based permissions
- API endpoints

## Multi-Tenancy

### How it Works

1. **Data Isolation**: Every table has `tenant_id` column
2. **Query Enforcement**: Middleware adds tenant filter to all queries
3. **Role Scoping**: User-role associations are tenant-specific
4. **Public Access**: Public endpoints resolve tenant by slug

### Creating a New Tenant

SuperAdmin can create tenants via API or frontend:

```bash
POST /api/v1/platform/tenants
{
  "name": "My Store",
  "slug": "my-store",
  "plan_id": 1,
  "contact_email": "owner@mystore.com",
  "admin_email": "admin@mystore.com",
  "admin_password": "SecurePassword@123",
  "admin_first_name": "John",
  "admin_last_name": "Doe"
}
```

## Security Features

- Password hashing with bcrypt
- JWT access + refresh tokens
- Token rotation on refresh
- Rate limiting (100 req/15min)
- Input validation (Joi)
- SQL injection prevention (parameterized queries)
- CORS configuration
- Helmet security headers
- Audit logging for sensitive actions

## Frontend Navigation

The app uses role-based navigation:

- **Customer**: Bottom tabs (Home, Cart, Profile)
- **Admin/Manager/Employee**: Drawer navigation (Dashboard, Products, Orders, etc.)
- **SuperAdmin**: Drawer navigation (Platform Dashboard, Tenants)

## Customization

### Adding a New Feature Module

1. Create module folder: `server/src/modules/feature-name/`
2. Add controller, routes, validation
3. Register routes in `server/src/app.js`
4. Add API endpoints to `apps/client/src/config/api.js`
5. Create frontend screens

### Theming

Each tenant can customize:
- Primary/secondary colors
- Logo
- Font family

Stored in `tenants.theme_json`.

## Deployment

### Backend

1. Build Docker image
2. Set environment variables
3. Run migrations
4. Deploy to your platform (AWS, DigitalOcean, etc.)

### Frontend

**Web**:
```bash
cd apps/client
expo build:web
```

**iOS/Android**:
```bash
expo build:ios
expo build:android
```

Or use EAS Build for managed builds.

## Database Migrations

Create new migration:
```bash
cd server
npx knex migrate:make migration_name
```

Run migrations:
```bash
npm run server:migrate
```

Rollback:
```bash
npm run server:migrate:rollback
```

## Troubleshooting

### Database connection fails
- Ensure MySQL is running: `docker ps`
- Check credentials in `.env`
- Wait 10 seconds after `docker-compose up`

### Frontend can't connect to API
- Verify API_URL in `apps/client/.env`
- For Android emulator use: `http://10.0.2.2:3000`
- For iOS simulator use: `http://localhost:3000`
- For web use: `http://localhost:3000`

### Migration errors
- Check database is empty or run migrations in order
- Ensure all previous migrations succeeded

## Contributing

**This is proprietary software for the GTS Apprenticeship Program.**

Contributions are accepted only from:
- Authorized GTS apprentices
- Geek Engineering LLC staff
- Approved collaborators with written permission

### How to Contribute (Authorized Users Only)
1. Fork from official repository
2. Create feature branch
3. Submit pull request for review
4. Obtain approval from GTS administrator

**Unauthorized contributions or forks will be subject to DMCA takedown.**

## License

**PROPRIETARY LICENSE** - See [LICENSE](LICENSE) file

**Copyright © 2024-2025 Geek Engineering LLC / Geek Tech Solutions (GTS)**
**All Rights Reserved.**

This software is protected under international copyright law. Unauthorized copying, distribution, or use is strictly prohibited and will be prosecuted.

## Support

**For GTS Apprentices:**
- GitHub Issues: https://github.com/thegtspl/GTS_Template/issues
- Documentation: [docs/](docs/)
- Program Support: Contact your GTS mentor

**For Licensing Inquiries:**
- Contact: Geek Engineering LLC
- Official Site: https://github.com/thegtspl

---

## Legal Notice

**PROPRIETARY SOFTWARE**
**© 2024-2025 Geek Engineering LLC / Geek Tech Solutions (GTS)**
**All Rights Reserved**

This software is protected by international copyright law including:
- United States Copyright Law (Title 17 U.S.C.)
- Berne Convention
- WIPO Copyright Treaty
- Universal Copyright Convention

**Unauthorized reproduction, distribution, or commercial use is prohibited.**

Violations will be prosecuted to the fullest extent of international law.

---

**Developed by Geek Engineering LLC for Geek Tech Solutions**
**Template Version: 1.0.0**
**For GTS Apprenticeship Program Use Only**
