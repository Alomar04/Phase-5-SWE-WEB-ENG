# AppliFlow — Full-Stack Application Tracking Platform

AppliFlow is a role-based application tracking platform for applicants, career advisors, and administrators. The project now includes a React/Vite frontend plus a Node.js, Express.js, and MongoDB backend with REST APIs, authentication, validation, error handling, seed data, and API tests.

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose schemas |
| Auth | JWT bearer tokens, bcrypt password hashing |
| Validation | Zod request validation |
| Testing | Node test runner, Supertest, mongodb-memory-server |

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas connection string or a local MongoDB instance

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create an environment file:

```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection and JWT secret:

```bash
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/appliflow
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
DEMO_PASSWORD=Password123!
NODE_ENV=development
```

For MongoDB Atlas, set `MONGODB_URI` to your `mongodb+srv://...` URI. Do not commit `.env`; it is ignored by Git.

4. Seed the database:

```bash
npm run seed
```

5. Run the backend:

```bash
npm run server:dev
```

The API runs at `http://localhost:5001`.

6. Run the frontend in another terminal:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`. Vite proxies `/api` requests to the Express server.

To run both together:

```bash
npm run dev:full
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite frontend |
| `npm run server` | Start the Express API |
| `npm run server:dev` | Start the Express API with Node watch mode |
| `npm run dev:full` | Run frontend and backend together |
| `npm run seed` | Seed MongoDB with demo users, applications, tickets, categories, issues, and audit entries |
| `npm run test:api` | Run automated API tests with in-memory MongoDB |
| `npm run build` | Build the frontend |

## Demo Accounts

After running `npm run seed`, use this password for all demo accounts:

```text
Password123!
```

| Role | Email |
| --- | --- |
| Applicant | `sarah.chen@email.com` |
| Advisor | `emily.torres@university.edu` |
| Admin | `admin@appliflow.com` |

## Project Structure

```text
server/
├── app.js                    # Express app setup and middleware
├── index.js                  # API startup and MongoDB connection
├── config/db.js              # Mongoose connection helpers
├── controllers/              # Route business logic
├── middleware/               # Auth, validation, error handling
├── models/                   # Mongoose schemas
├── routes/                   # REST route definitions
├── seed/seed.js              # Database seed script
├── tests/api.test.js         # API endpoint tests
├── utils/                    # Shared helpers
└── validation/schemas.js     # Zod request schemas
```

## API Conventions

Protected routes require a JWT bearer token:

```http
Authorization: Bearer <token>
```

Successful responses use:

```json
{
  "data": {}
}
```

List responses also include `count`:

```json
{
  "count": 2,
  "data": []
}
```

Errors use:

```json
{
  "error": {
    "message": "Validation failed.",
    "details": []
  }
}
```

## Authentication API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create applicant account |
| `POST` | `/api/auth/login` | Public | Login with email/password |
| `GET` | `/api/auth/me` | User | Return current user |

Register request:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!"
}
```

Login response:

```json
{
  "data": {
    "user": {
      "id": "u1",
      "name": "Sarah Chen",
      "email": "sarah.chen@email.com",
      "role": "applicant"
    },
    "token": "jwt-token"
  }
}
```

## User API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/users?role=applicant&search=sarah` | Admin, Advisor | List users. Advisors only receive applicants |
| `GET` | `/api/users/:id` | User | Get user profile if permitted |
| `DELETE` | `/api/users/:id` | Admin | Delete a user and their applications |
| `POST` | `/api/users/:id/password-reset` | Admin | Record password reset request |

## Application API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/applications` | User | List applications. Applicants only receive their own |
| `POST` | `/api/applications` | Applicant, Admin | Create application |
| `GET` | `/api/applications/:id` | User | Get application detail |
| `PATCH` | `/api/applications/:id` | Owner, Admin | Update application fields |
| `DELETE` | `/api/applications/:id` | Owner, Admin | Delete application |
| `PATCH` | `/api/applications/:id/status` | Owner, Admin | Update status and append history |
| `PATCH` | `/api/applications/:id/archive` | Owner, Admin | Archive or restore |
| `PATCH` | `/api/applications/:id/reminders` | Owner, Admin | Update reminder booleans |
| `POST` | `/api/applications/:id/notes` | Owner, Admin | Add applicant note |
| `POST` | `/api/applications/:id/flags` | Advisor, Admin | Add advisor flag |
| `POST` | `/api/applications/:id/recommendations` | Advisor, Admin | Add recommendation |

Create application request:

```json
{
  "title": "Backend Engineer Intern",
  "organization": "Acme Labs",
  "type": "Internship",
  "status": "Draft",
  "deadline": "2026-12-15T17:00:00.000Z",
  "reminders": {
    "sevenDays": true,
    "oneDay": true,
    "oneHour": false
  }
}
```

Query examples:

```text
GET /api/applications?archived=false&status=Applied&sortBy=deadline
GET /api/applications?applicantId=u1
```

## Admin and Support APIs

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | User | List categories |
| `POST` | `/api/categories` | Admin | Create category |
| `PATCH` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete unused category |
| `GET` | `/api/tickets` | User | Admin sees all tickets; users see their own |
| `POST` | `/api/tickets` | User | Create support ticket |
| `GET` | `/api/tickets/:id` | User | Get ticket if permitted |
| `PATCH` | `/api/tickets/:id/status` | Admin | Update ticket status |
| `POST` | `/api/tickets/:id/responses` | Admin | Add ticket response |
| `GET` | `/api/issues` | Admin | List reported issues |
| `POST` | `/api/issues` | User | Report issue |
| `GET` | `/api/issues/:id` | Admin | Get issue detail |
| `PATCH` | `/api/issues/:id` | Admin | Update issue status, priority, or internal note |
| `GET` | `/api/audit` | Admin | List audit entries |
| `GET` | `/api/dashboard/admin` | Admin | Aggregated platform analytics |

Ticket request:

```json
{
  "subject": "Cannot upload PDF files",
  "message": "Upload fails for my resume PDF.",
  "priority": "High"
}
```

Issue update request:

```json
{
  "status": "Investigating",
  "priority": "High",
  "internalNote": "Confirmed with user report."
}
```

## cURL Examples

Login:

```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah.chen@email.com","password":"Password123!"}'
```

Create an application:

```bash
curl -X POST http://localhost:5001/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Backend Engineer Intern","organization":"Acme Labs","type":"Internship","deadline":"2026-12-15T17:00:00.000Z"}'
```

Run dashboard query:

```bash
curl http://localhost:5001/api/dashboard/admin \
  -H "Authorization: Bearer <admin-token>"
```

## Validation and Error Handling

- Required fields, email format, password strength, enums, IDs, and request shapes are validated with Zod.
- Mongoose schemas enforce required fields, enum values, indexes, uniqueness, and nested document shapes.
- The API returns appropriate status codes: `200`, `201`, `204`, `400`, `401`, `403`, `404`, and `409`.
- Global error middleware normalizes validation, duplicate key, not found, and server errors.

## Testing

Run API tests:

```bash
npm run test:api
```

The tests cover authentication, authorization, validation errors, application CRUD/status updates, advisor actions, admin-only category management, and dashboard aggregation.

Run frontend build:

```bash
npm run build
```

Check dependency advisories:

```bash
npm audit
```
