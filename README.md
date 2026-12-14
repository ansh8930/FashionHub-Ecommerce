# FashionHub — Learning implementation

Node.js, Express, EJS, MongoDB, Mongoose, Passport, bcrypt, cart, orders, Razorpay test checkout, admin pages, CSRF protection, rate limiting, Jest and Supertest.

## Run locally
1. Install Node.js 20+ and MongoDB, or create a MongoDB Atlas database.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGO_URI` and a long random `SESSION_SECRET`.
4. Run `npm start` and open http://localhost:3000.
5. Register an account. New accounts are **customers**, not admins.
6. For local testing, promote your own user in a local MongoDB shell: `db.users.updateOne({email:'you@example.com'},{$set:{role:'admin'}})` after selecting the `fashionhub` database. Never expose admin promotion as a public API.
7. Visit `/admin` to add products, then shop at `/products`.
8. To test payment checkout, set Razorpay **test mode** keys in `.env` and restart the server.
9. Run `npm test` for the health endpoint test.

## Learning limitations — not production-ready
- Checkout creates a pending order but does **not** reserve stock, decrement inventory, or clear the cart. Implement an atomic inventory reservation/decrement workflow before real transactions.
- Payment verification checks HMAC and captured payment, but production needs Razorpay webhooks, replay/idempotency protection, payment reconciliation and robust retry handling.
- The admin UI includes create/delete, but not edit and order-status management.
- The CSP is disabled for instructional simplicity. Configure a strict CSP, use a secure session strategy, and audit dependencies before public deployment.
- Session storage uses connect-mongo except in the Jest test environment, which uses an in-memory store. Use isolated test infrastructure for broader integration tests.
- Monetary values use JS Number for simplicity; production should use integer minor units (paise) or a decimal-safe strategy.
- No shipping addresses, tax, shipping fees, image upload, email verification, password reset or production monitoring.

## Structure
- `app.js`: Express setup and route mounting; exports the app for Supertest.
- `server.js`: connects MongoDB and listens on a port.
- `models/`: User, Product, Cart and Order schemas.
- `routes/`: auth, shop, admin and payment routers.
- `middleware/common.js`: authentication, validation and rate limiting.
- `utils/calculateTotal.js`: cart total calculation.
- `views/`: EJS pages.
- `public/`: CSS.
- `tests/`: Jest + Supertest.

**Use Razorpay test keys only until the production safeguards are implemented.**

## Lecture alignment
Reconstructed from the previous learning ZIP and available lecture snippets; not a verbatim archive of every lecture. Separate routes and models, server startup, and Jest examples follow the lecture structure.
