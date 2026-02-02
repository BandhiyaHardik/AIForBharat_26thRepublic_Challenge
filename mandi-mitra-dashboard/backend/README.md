# Mandi-Mitra Backend

API service that powers authentication, farmer profiles, and mandi intelligence for the Mandi-Mitra dashboard.

## Features

- Express + TypeScript server with MongoDB persistence via Mongoose
- Secure user authentication with bcrypt password hashing and JWT session cookies
- Registration, login, OTP-based access, and offline queue ingestion endpoints that match the existing front-end flows (`public/auth.html`)
- Seed-friendly schemas for mandi intelligence, farmer profiles, and market alerts to support future admin tooling
- Zod-based input validation and structured error handling

## Getting Started

1. Install dependencies:
   ```powershell
   cd backend
   npm install
   ```

2. Copy `.env.example` to `.env` and adjust values:
   ```powershell
   Copy-Item .env.example .env
   ```

   - `MONGODB_URI`: Connection string to your MongoDB instance.
   - `JWT_SECRET`: Generate a long random string (at least 32 characters).
   - `CORS_ORIGIN`: URL where the Vite dev server runs (default `http://localhost:5173`).

3. Start the development server:
   ```powershell
   npm run dev
   ```

   The API listens on `http://localhost:4000` by default. The front-end already guesses this port during local development.

## API Overview

| Method | Endpoint              | Purpose                                   |
| ------ | --------------------- | ----------------------------------------- |
| GET    | `/api/health`         | Liveness probe                            |
| GET    | `/api/auth/metrics`   | Summary stats for the auth portal         |
| POST   | `/api/auth/register`  | Create a new farmer/admin account         |
| POST   | `/api/auth/login`     | Email/phone + password login              |
| POST   | `/api/auth/logout`    | Clear the session cookie                  |
| POST   | `/api/auth/offline`   | Store offline jobs queued by the front-end|
| POST   | `/api/auth/otp`       | Generate an OTP for phone-based login     |
| POST   | `/api/auth/otp/verify`| Verify OTP, issue session cookie          |

Successful login or OTP verification sets an HTTP-only `mandi_session` cookie and returns the user/profile payload expected by the React dashboard.

## Project Structure

```
backend/
  src/
    config/        # Environment + database bootstrap
    controllers/   # Express handlers wrapping service logic
    middleware/    # Shared middleware (error handling, async helper)
    models/        # Mongoose schemas (User, FarmerProfile, Mandi, etc.)
    routes/        # Route definitions
    services/      # Business logic (auth, metrics, OTP)
    utils/         # Logger, OTP helper
```

## Next Steps

- Add protected routes (e.g., `/api/profile/me`) that leverage the JWT cookie
- Implement admin tooling for mandi/master data updates
- Wire the React dashboard to fetch farmer profile and mandi insights from these endpoints instead of static mocks
- Expand automated tests for the service layer and controllers
