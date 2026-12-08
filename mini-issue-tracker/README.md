# Mini Issue Tracker

A full-stack MERN issue tracker with account-based issue ownership, JWT authentication in HTTP-only cookies, validation, filtering, pagination, and a responsive React dashboard.

## Features
- Register, login, logout, and session restoration
- Passwords hashed with bcryptjs
- JWT stored only in an HTTP-only cookie
- Create, view, update, and delete issues
- Every issue operation is scoped to the authenticated owner
- Search by title; filter by status and priority
- Server-side pagination
- Zod request validation and consistent JSON errors
- Helmet, CORS allow-list, body-size limit, and auth rate limiting
- Responsive dashboard, toast feedback, loading/empty/error states
- API integration tests with Supertest and mongodb-memory-server

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas database

## Setup
1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGO_URI` and replace `JWT_SECRET` with a long random secret.
3. Install dependencies from the repository root:
   ```bash
   npm run install:all
   ```
4. Start both applications:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173.

The Vite development server proxies `/api` to Express on port 5000.

## Environment variables
| Variable | Description |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long, random signing secret |
| `JWT_EXPIRES_IN` | JWT lifetime (default `1d`) |
| `CLIENT_URL` | Allowed browser origin |
| `NODE_ENV` | `development` or `production` |
| `COOKIE_SAME_SITE` | `lax` locally; `none` for cross-site deployment |
| `COOKIE_SECURE` | `false` locally; `true` with HTTPS |

## API
All responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": "...", "errors": ... }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| POST | `/api/auth/logout` | No | Clear session cookie |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/issues` | Yes | List with `search`, `status`, `priority`, `page`, `limit` |
| POST | `/api/issues` | Yes | Create issue |
| GET | `/api/issues/:id` | Yes | Get owned issue |
| PATCH | `/api/issues/:id` | Yes | Update owned issue |
| DELETE | `/api/issues/:id` | Yes | Delete owned issue |
| GET | `/api/health` | No | Health check |

## Security notes
- The token payload contains only the user id.
- The cookie is HTTP-only, has a one-day default lifetime, and is secure in production.
- Issue reads and mutations include the owner in the database query. A foreign or missing issue returns 404.
- `owner` is never accepted from client input.
- Search input is regex-escaped.
- Login/register are rate limited.
- In production, use HTTPS and configure cookie settings to match your deployment topology. If frontend and API are on different sites, use `COOKIE_SAME_SITE=none` and `COOKIE_SECURE=true`; browsers may additionally require a same-site deployment/proxy arrangement.

## Tests
```bash
cd server
npm test
```
The integration suite uses an in-memory MongoDB server and verifies authentication and cross-user ownership isolation.

## Deployment
- Deploy `server/` to Render, Railway, or another Node host.
- Deploy `client/` to Vercel or Netlify with the API URL configured as the Vite proxy target only for local development; for separate production origins, set `VITE_API_URL` to the full API URL.
- Set server environment variables in the host dashboard. Add the production frontend origin to `CLIENT_URL`.
- Configure MongoDB Atlas network access for the API host.
- Verify register, login, session restore, CRUD, filters, pagination, and logout on the live HTTPS URLs.

A live deployment is not included because it requires your MongoDB credentials and hosting accounts.
