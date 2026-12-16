# OriginCheck – Full-stack imported product record verification system

This is a full-stack educational project built with Node.js, Express, MySQL, HTML, CSS and vanilla JavaScript.

## Main modules
- Public product lookup by serial number
- QR code scanning (browser camera)
- Customer registration and login
- Customer claims / concern reports
- Importer product submissions and evidence upload
- Administrator product review (verified / flagged / rejected / pending)
- Product registry
- Dashboard statistics
- Verification activity logs
- Role-based access control (admin, importer, customer)
- Password hashing, JWT authentication, request rate limiting and basic security headers

## Requirements
- Node.js 18 or newer
- MySQL 8 or compatible MariaDB
- VS Code recommended

## Setup (Windows / VS Code)

### 1. Create the database
1. Open MySQL Workbench or phpMyAdmin.
2. Run the full script in `database/schema.sql`.

### 2. Configure environment
1. Copy `.env.example` and rename the copy to `.env`.
2. Set your MySQL username and password.
3. Set a long random `JWT_SECRET` (at least 32 characters).

Example:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=origincheck
JWT_SECRET=make_this_a_long_random_secret_value_123456789
```

### 3. Install dependencies
Open terminal in the project folder:
```
npm install
```

### 4. Add demo users and records
```
npm run seed
```

Demo administrator:
- Email: `admin@origincheck.local`
- Password: `Admin@12345`

Demo importer:
- Email: `importer@origincheck.local`
- Password: `Importer@12345`

Change these passwords and do not expose demo credentials in a public deployment.

### 5. Start the server
```
npm start
```
Open:
`http://localhost:5000`

Do not open `public/index.html` directly with file://. Run through the Node server.

## How to test
1. Open the website and verify `OC-DEMO-001`, `OC-DEMO-002`, `OC-DEMO-003`.
2. Sign in as importer and submit a new product with a unique serial number. It will be pending.
3. Sign out and sign in as administrator.
4. Open Products and change the new product status to Verified, Flagged or Rejected.
5. Sign out and verify the serial number on the public page.
6. Register a customer account and submit a claim for an existing serial number.
7. As admin, review the claim in Claims.

## Roles
- **Customer:** public lookup, customer account, submit claims and view own claims through API.
- **Importer:** submit product records and evidence, view their own product records and related claims.
- **Admin:** review all product records, update product statuses, review claims and view logs.

Public registration intentionally creates only a `customer` account. Importer and admin accounts must be provisioned by an administrator through a controlled process. The seed script creates demo accounts for local testing.

## API overview
- `POST /api/auth/register` – customer registration
- `POST /api/auth/login` – login
- `GET /api/auth/me` – current user
- `GET /api/products/verify/:serial` – public serial lookup
- `GET /api/products` – authenticated product list (role-filtered)
- `POST /api/products` – importer/admin product submission; multipart form-data
- `PATCH /api/products/:id/status` – admin review
- `POST /api/claims` – customer claim
- `GET /api/claims` – role-filtered claim list
- `PATCH /api/claims/:id/status` – admin claim review
- `GET /api/dashboard/stats` – admin/importer statistics
- `GET /api/dashboard/logs` – admin/importer verification logs
- `GET /api/health` – database health check

## Important authenticity limitation
**This system verifies records in its own database; it does not independently prove that a physical product is genuine.** An administrator's "Verified" status means the submitted record was reviewed according to the project's process. Real authenticity checks require trusted integrations with manufacturers, authorized importers, official customs/certification sources, tamper-resistant identifiers and an operational review process. QR codes can be copied. Do not represent this student prototype as an official authentication service.

## Before production deployment
- Replace demo passwords and rotate `JWT_SECRET`.
- Use HTTPS and secure deployment secrets.
- Add CSRF protections if switching to cookie-based authentication.
- Add stronger schema validation, audit retention and account recovery.
- Restrict evidence-file access; current demo serves uploaded evidence as static files.
- Add malware scanning and stricter file validation for uploads.
- Configure CORS to the exact production frontend origin.
- Use a managed database with backups.
- Add privacy policy, terms, data retention and consent processes.
- Review all security controls before handling real customer or importer data.

## Portfolio summary
**OriginCheck – Imported Product Record Verification System**

Developed a full-stack web application prototype that allows consumers to check imported product records by serial number and QR code. Implemented customer authentication, importer product submissions, evidence uploads, administrator review workflows, customer claims, role-based access control and verification audit logs using Node.js, Express and MySQL.
