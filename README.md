# FuelDash - On-Demand Petrol & Diesel Delivery

AUREX Internship, Full-Stack Engineering, Month 3 industry project.
A MERN application where customers order fuel, drivers deliver it, and an admin manages the platform.
- **Live frontend:** https://fuel-delivery-seven.vercel.app
- **Live backend:** https://fuel-delivery-production.up.railway.app
- **Demo admin:** admin@fuel.com / (password set in your seed `.env`)

## Features
- Role-based system: Customer, Driver, Admin
- bcrypt password hashing, JWT authentication, RBAC middleware
- Order workflow: pending -> accepted -> on the way -> delivered (or cancelled)
- Price calculation, litre limits, one-order-per-driver rule, atomic accept
- Admin dashboard: stats, all orders with filter, fuel price management, user management
- Customer and driver pages auto-refresh every 10 seconds for status tracking

## Tech stack
React 18 (Vite, React Router, Axios, Context API) | Node.js + Express | MongoDB Atlas + Mongoose | JWT + bcryptjs | Postman | Vercel + Render

## Screenshots
## Screenshots

### Login
![Login](screenshots/login.png)

### Customer dashboard
![Customer](screenshots/customer.png)

### Driver dashboard
![Driver](screenshots/driver.png)

### Admin dashboard
![Admin](screenshots/admin.png)
### Postman API tests (27/27 passed)
![Postman](screenshots/postman.png)

## Project structure
```
/backend   Express API (config, models, controllers, middleware, routes, docs)
/frontend  React app (pages, components, context)
```
Full design docs: [backend/docs/ARCHITECTURE.md](backend/docs/ARCHITECTURE.md)
Postman collection: `backend/docs/FuelDash.postman_collection.json`

## Run locally
Requirements: Node 18+, a MongoDB Atlas connection string.

**Backend**
```bash
cd backend
npm install
cp .env.example .env     # then fill MONGO_URI and JWT_SECRET
npm run seed             # creates admin + Petrol/Diesel
npm run dev              # http://localhost:5000
```
**Frontend**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

## Environment variables
| Backend | Meaning |
|---|---|
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | long random string |
| JWT_EXPIRES_IN | token life, e.g. 7d |
| CLIENT_URL | frontend URL for CORS |
| DELIVERY_CHARGE, MIN_LITRES, MAX_LITRES | business rule settings |
| ADMIN_EMAIL, ADMIN_PASSWORD | used by the seed script |

| Frontend | Meaning |
|---|---|
| VITE_API_URL | backend URL ending with /api |

`.env` files are git-ignored. Only `.env.example` is committed.

## Testing
Import `backend/docs/FuelDash.postman_collection.json` into Postman, run the Auth folder first (it saves tokens into collection variables), then Fuels, Orders and Users. The collection includes negative tests for 401, 403 and 400 cases.

## Security
- Passwords hashed with bcrypt before saving, never returned by the API
- JWT verified on every protected route; role checked by `authorize()`
- Admin cannot be created from public signup
- No secrets in the repository

## Author
AQSA NAWAZ - AUREX Full-Stack Engineering Intern
