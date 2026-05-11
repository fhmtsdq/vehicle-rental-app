# Car rental (MERN)

Full-stack demo: **MongoDB** + **Express** + **React** (Vite) + **Node**. Includes JWT auth, fleet catalog with filters, reservations with overlap checks, dealer self-service car listings, and an admin fleet manager.

Dealers can upload car photos directly from their device (stored by the API under `/uploads`).

## Prerequisites

- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

1. **Server environment**

   Copy `server/.env.example` to `server/.env` and adjust values:

   - `MONGODB_URI` — e.g. `mongodb://127.0.0.1:27017/car-rental`
   - `JWT_SECRET` — long random string
   - Optional: `PORT` (default `5000`), `CLIENT_ORIGIN` (default `http://localhost:5173`)

2. **Install dependencies**

   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Seed sample data** (creates admin + demo users and five cars)

   ```bash
   cd server && npm run seed
   ```

   - Admin: `admin@example.com` / `password123`
   - Demo renter: `demo@example.com` / `password123`

4. **Run**

   Terminal 1 — API:

   ```bash
   cd server && npm run dev
   ```

   Terminal 2 — React app (proxies `/api` to the server):

   ```bash
   cd client && npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173).

## API overview

| Method | Path | Notes |
|--------|------|--------|
| POST | `/api/auth/register` | Body: `name`, `email`, `password` |
| POST | `/api/auth/login` | Body: `email`, `password` |
| GET | `/api/auth/me` | Bearer token |
| GET | `/api/cars` | Query: `category`, `search`, `available` |
| GET | `/api/cars/:id` | |
| POST/PUT/DELETE | `/api/cars` | Admin only |
| GET | `/api/bookings` | User: own bookings; admin: all |
| POST | `/api/bookings` | Body: `carId`, `startDate`, `endDate` (ISO) |
| PATCH | `/api/bookings/:id/cancel` | User or admin |

## Production build

```bash
cd client && npm run build
```

Serve the `client/dist` folder with any static host and point `CLIENT_ORIGIN` at that URL, or integrate the API with your own hosting setup.
