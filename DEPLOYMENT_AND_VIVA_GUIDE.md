# Deployment steps (do these in order)

## A. MongoDB Atlas
1. Create a free cluster at cloud.mongodb.com.
2. Database Access -> add a user + password.
3. Network Access -> allow 0.0.0.0/0 (needed for Render).
4. Connect -> Drivers -> copy the URI. Replace `<password>` and add `/fuel_delivery` before the `?`.

## B. Test locally first
Backend: `npm install`, create `.env`, `npm run seed`, `npm run dev`.
Frontend: `npm install`, create `.env`, `npm run dev`.
Register a customer and a driver, place and deliver one order, log in as admin.
Then run the Postman collection.

## C. GitHub
```bash
cd fuel-delivery
git init
git add .
git commit -m "feat: initial project structure"
```
Make several smaller commits as you go (e.g. "feat: auth", "feat: order workflow", "docs: readme") - the rubric checks commit history.
Check `git status` shows NO .env file. Create a repo on GitHub and push.

## D. Backend on Render
1. New -> Web Service -> connect the repo.
2. Root Directory: `backend`. Build: `npm install`. Start: `npm start`.
3. Environment variables: MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN=7d, CLIENT_URL (set after frontend deploy), DELIVERY_CHARGE=200, MIN_LITRES=5, MAX_LITRES=100, NODE_ENV=production.
4. Deploy. Open the URL, you should see the "API is running" message.
5. Run the seed once against Atlas from your PC: put the Atlas URI in your local `.env` and run `npm run seed`.

## E. Frontend on Vercel
1. Import the repo, Root Directory: `frontend`, framework Vite.
2. Env var: `VITE_API_URL=https://YOUR-API.onrender.com/api`
3. Deploy. Copy the Vercel URL.
4. Go back to Render and set `CLIENT_URL` to the Vercel URL (no trailing slash), redeploy.

Note: Render free tier sleeps; the first request can take ~50 seconds. Open the API URL before your demo.

## F. Submit
GitHub repo link, frontend live URL, backend live URL, and the docs (already in the repo: ARCHITECTURE.md + Postman collection). Add 3-4 screenshots to the README.

---

# Questions your mentor may ask (understand these!)
1. **How does login work?** Server checks email, compares password with `bcrypt.compare`, signs a JWT with the user id and JWT_SECRET. Frontend stores it and sends it as `Authorization: Bearer`.
2. **How is RBAC done?** `protect` verifies the token and loads the user; `authorize('driver')` checks `req.user.role` and returns 403 otherwise (middleware/auth.js).
3. **Why store pricePerLitre inside Order?** Admin can change prices later; old orders must keep the price the customer agreed to.
4. **How do you stop two drivers accepting one order?** `findOneAndUpdate({_id, status:'pending'})` is atomic - only one succeeds.
5. **What does the error middleware do?** Converts Mongoose, duplicate-key and JWT errors into clean JSON with proper status codes.
6. **Why is `select:false` on password?** So the hash is never returned unless asked with `.select('+password')`.
7. **How does the frontend protect pages?** `ProtectedRoute` checks the user from AuthContext and their role; the backend still enforces permissions, because frontend checks can be bypassed.
8. **How does tracking work?** Status field changes by driver; customer page polls every 10 seconds.
