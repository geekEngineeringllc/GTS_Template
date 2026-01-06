# Setup Guide - Shop Platform Template

Complete step-by-step guide to get the platform running on Windows.

## Prerequisites

1. **Node.js** (18 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Docker Desktop for Windows**
   - Download: https://www.docker.com/products/docker-desktop
   - Install and start Docker Desktop
   - Verify: `docker --version`

3. **Git** (optional but recommended)
   - Download: https://git-scm.com/download/win

## Step-by-Step Setup

### 1. Install Dependencies

Open Command Prompt or PowerShell in the project directory:

```bash
cd c:\Users\geeke\Desktop\GTS_Template
npm install
```

This will install dependencies for the root, server, and client.

### 2. Configure Environment Variables

#### Server Configuration

```bash
# Copy the example file
copy server\.env.example server\.env
```

Edit `server\.env` with your preferred text editor. Default values work for local development:

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=shop_platform
DB_USER=root
DB_PASSWORD=root
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
```

#### Client Configuration

```bash
# Copy the example file
copy apps\client\.env.example apps\client\.env
```

Edit `apps\client\.env`:

```env
API_URL=http://localhost:3000/api/v1
```

### 3. Start Database

```bash
npm run docker:up
```

Wait 10 seconds for MySQL to fully start.

Verify Docker containers are running:
```bash
docker ps
```

You should see:
- shop_mysql (port 3306)
- shop_adminer (port 8080)
- shop_server (port 3000) - optional

### 4. Run Database Migrations

```bash
npm run server:migrate
```

You should see output like:
```
Batch 1 run: 19 migrations
  - 001_create_plans.js
  - 002_create_tenants.js
  ...
```

### 5. Seed Demo Data

```bash
npm run server:seed
```

This creates:
- 1 SuperAdmin account
- 1 Demo shop with Admin, Manager, Employee, Customer accounts
- 10 demo products
- 2 coupons
- Sample categories

You'll see the default credentials printed at the end.

### 6. Start Backend Server

```bash
npm run server:dev
```

Server should start on http://localhost:3000

Test the server:
- Open browser: http://localhost:3000
- You should see: `{"message": "Shop Platform API", ...}`

### 7. Start Frontend App

Open a NEW terminal/command prompt:

```bash
npm run client:start
```

Expo will start and show a QR code.

**For Web Development:**
- Press `w` to open in browser
- App will open at http://localhost:19006

**For Mobile Development:**
1. Install Expo Go app on your phone
2. Scan QR code with:
   - iOS: Camera app
   - Android: Expo Go app

**For iOS Simulator (Mac only):**
- Press `i`

**For Android Emulator:**
- First, install Android Studio and create an emulator
- Press `a`

### 8. Login to the App

Use one of the seeded accounts:

**SuperAdmin (Platform Management):**
- Email: `admin@geektechsolutions.com`
- Password: `SuperAdmin@123`

**Shop Admin (Demo Store):**
- Email: `admin@demostore.com`
- Password: `Admin@123`

**Manager:**
- Email: `manager@demostore.com`
- Password: `Manager@123`

**Employee:**
- Email: `employee@demostore.com`
- Password: `Employee@123`

**Customer:**
- Email: `customer@example.com`
- Password: `Customer@123`

## Troubleshooting

### Problem: Docker containers won't start

**Solution:**
- Ensure Docker Desktop is running
- Check if ports 3306, 8080, 3000 are available
- Run: `docker-compose down` then `docker-compose up -d`

### Problem: Migration fails

**Error:** "connect ECONNREFUSED"

**Solution:**
- Wait 10 seconds after starting Docker
- Check MySQL is running: `docker ps`
- Verify DB credentials in `server/.env`

### Problem: Frontend can't connect to API

**Error:** "Network request failed"

**Solution:**
- Verify backend is running on http://localhost:3000
- For **Android Emulator**, change API_URL in `.env`:
  ```
  API_URL=http://10.0.2.2:3000/api/v1
  ```
- For **iOS Simulator**, use:
  ```
  API_URL=http://localhost:3000/api/v1
  ```
- For **Physical Device** on same WiFi, use your computer's IP:
  ```
  API_URL=http://192.168.1.x:3000/api/v1
  ```

### Problem: Expo start fails

**Error:** "Module not found"

**Solution:**
```bash
cd apps\client
npm install
npm start
```

### Problem: Database already exists

**Solution:**

To reset database:
```bash
# Stop containers
npm run docker:down

# Remove volumes (WARNING: deletes all data)
docker volume rm gts_template_mysql_data

# Restart
npm run docker:up

# Wait 10 seconds, then:
npm run server:migrate
npm run server:seed
```

## Database Management

### Access Adminer (Web-based MySQL GUI)

1. Open browser: http://localhost:8080
2. Login:
   - System: MySQL
   - Server: mysql
   - Username: root
   - Password: root
   - Database: shop_platform

### Using MySQL CLI

```bash
docker exec -it shop_mysql mysql -uroot -proot shop_platform
```

## Running Tests

```bash
npm run server:test
```

Tests cover:
- Authentication flows
- Tenant isolation
- Role-based permissions

## Next Steps

### Create Your First Shop

1. Login as SuperAdmin
2. Navigate to Tenants
3. Click "Create Tenant"
4. Fill in shop details
5. New shop and admin account will be created

### Customize Your Shop

1. Login as Shop Admin
2. Go to Settings
3. Update:
   - Shop name
   - Logo
   - Colors (theme)
   - Tax rate
   - Shipping

### Add Products

1. Login as Admin or Manager
2. Go to Products → Add Product
3. Fill in product details
4. Add images, variants, attributes

### Process Orders

1. Login as Admin, Manager, or Employee
2. Go to Orders
3. View order details
4. Update order status

## Development Workflow

### Making Backend Changes

1. Edit files in `server/src/`
2. Server auto-restarts (nodemon)
3. Test changes immediately

### Making Frontend Changes

1. Edit files in `apps/client/src/`
2. Expo hot-reloads automatically
3. Changes appear instantly

### Adding New Database Tables

1. Create migration: `cd server && npx knex migrate:make table_name`
2. Edit migration file in `server/migrations/`
3. Run: `npm run server:migrate`

## Production Deployment

### Backend

1. Set `NODE_ENV=production` in `.env`
2. Generate strong JWT secrets
3. Configure production database
4. Run migrations
5. Deploy to VPS/Cloud (DigitalOcean, AWS, etc.)

### Frontend

**Web:**
```bash
cd apps/client
expo build:web
# Deploy dist/ folder to hosting
```

**Mobile:**
```bash
# iOS
expo build:ios

# Android
expo build:android
```

Or use Expo Application Services (EAS) for managed builds.

## Support

- README: See [README.md](README.md)
- API Docs: See [docs/API.md](docs/API.md)
- Issues: Create GitHub issue

---

**Template by Geek Tech Solutions**
