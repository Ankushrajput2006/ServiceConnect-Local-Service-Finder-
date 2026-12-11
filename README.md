# ServiceConnect — Local Service Finder

ServiceConnect connects customers with independent local professionals. The project includes a responsive React/Vite frontend and a Node.js/Express REST API backed by MongoDB.

## Features

- Customer and service-provider registration, sign-in, and persisted JWT sessions. Admin accounts are created through the protected seed script.
- Public service discovery with city, category, rating, and keyword filters.
- Provider listings with pricing, category, city, service description, and rating summaries.
- Customer booking requests; providers can accept, decline, or complete requests, and customers can cancel pending/accepted bookings.
- Reviews restricted to completed customer bookings; service ratings update from real reviews.
- Customer, provider, and admin dashboards. Admins can inspect listings and suspend/reactivate accounts.
- Password hashing with bcrypt, role-based authorization, request validation, auth rate limiting, Helmet, and consistent JSON errors.

## Requirements

- Node.js 20.19 or later
- MongoDB 6 or later, local or hosted

## Setup

1. Install dependencies from the project root:

   ```sh
   npm install
   ```

2. Create `server/.env` from `server/.env.example`. Set `MONGODB_URI` to a reachable MongoDB database and replace `JWT_SECRET` with a random secret of at least 24 characters. Set `CLIENT_ORIGIN` to the frontend origin if it differs from `http://localhost:5173`.

3. Start both apps in development:

   ```sh
   npm run dev
   ```

   The frontend is at `http://localhost:5173`; the API is at `http://localhost:5000`. The Vite development server proxies `/api` requests to the API.

4. Create an admin account (optional, for the admin dashboard). Add `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters to `server/.env`, then run:

   ```sh
   npm run seed:admin
   ```

   The seeder is idempotent for an existing admin account and will not promote an existing non-admin account.

5. Build the production frontend:

   ```sh
   npm run build
   ```

   For production, host the built `client/dist` directory on a static host and run the API with `npm start`. Set `VITE_API_URL` at client build time when the API is hosted on another origin, and set `CLIENT_ORIGIN` on the API to the deployed frontend origin.

   Run the API’s request/authorization checks with:

   ```sh
   npm test
   ```

## API overview

All endpoints return JSON. Authenticated endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API health |
| POST | `/api/auth/register` | Public | Register as `user` or `provider` |
| POST | `/api/auth/login` | Public | Sign in |
| GET | `/api/auth/me` | Signed-in | Current account |
| GET | `/api/services?city=&category=&rating=&q=&sort=` | Public | Search active listings |
| GET | `/api/services/:id/reviews` | Public | Reviews for a listing |
| POST | `/api/bookings` | Customer | Request a service |
| GET | `/api/bookings/mine` | Customer | Customer booking history |
| PATCH | `/api/bookings/:id/status` | Booking owner/provider | Allowed booking state changes |
| POST | `/api/reviews` | Customer | Review a completed booking |
| GET | `/api/provider/dashboard` | Provider | Provider listings and requests |
| POST/PATCH | `/api/provider/services[/:id]` | Provider | Create/update own listing |
| GET | `/api/admin/dashboard` | Admin | Community stats and records |
| PATCH | `/api/admin/users/:id/status` | Admin | Suspend/reactivate account |
| PATCH | `/api/admin/services/:id/status` | Admin | Pause/reactivate listing |

## Data and security notes

- Passwords are bcrypt-hashed and never returned by API responses.
- Admin role cannot be assigned through public registration.
- Booking transitions are checked server-side against the signed-in customer/provider and current booking status.
- Reviews require a completed booking owned by the reviewer and are unique per booking.
- MongoDB is the source of truth; an empty database intentionally shows no service cards until providers create listings.
- Do not commit `server/.env` or use development secrets in production.
