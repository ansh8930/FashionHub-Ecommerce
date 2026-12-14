# FashionHub — Full-Stack E-Commerce Platform

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![EJS](https://img.shields.io/badge/EJS-Server_Rendering-green?style=for-the-badge)
![Razorpay](https://img.shields.io/badge/Razorpay-Payments-02042B?style=for-the-badge&logo=razorpay&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-Testing-C21325?style=for-the-badge&logo=jest&logoColor=white)

## Project Overview

FashionHub is a full-stack fashion e-commerce application built using Node.js, Express.js, MongoDB, Mongoose and EJS.

The platform provides user authentication, product discovery, shopping cart management, order processing, administrative product management and Razorpay payment integration.

The application follows a modular backend architecture with separate routes, database models, middleware, utilities and server-rendered views.

An end-to-end payment transaction has been successfully tested using Razorpay Test Mode, including server-side payment verification and order confirmation.

## Key Features

### User Authentication and Authorization

- User registration and login using Passport.js.
- Secure password hashing using bcrypt.
- Session-based authentication.
- Persistent sessions using MongoDB.
- Role-based access control for customers and administrators.
- Protected routes and authorization middleware.

### Product Catalogue

- Browse products across multiple fashion categories.
- Search products by name.
- Category-based product filtering.
- Server-side pagination.
- Dynamic product rendering using EJS.

### Shopping Cart

- Add products to the shopping cart.
- Update product quantities.
- Remove products from the cart.
- Calculate cart totals dynamically.
- User-specific cart persistence using MongoDB.

### Order Management

- Convert shopping cart items into orders.
- Maintain user-specific order history.
- Store order details and payment status.
- Restrict order access to authorized users.
- Update order confirmation status after successful payment.

### Razorpay Payment Integration

- Server-side Razorpay order creation.
- Razorpay Checkout integration.
- Test Mode payment processing.
- HMAC-SHA256 payment signature verification using Node.js Crypto.
- Constant-time signature comparison.
- Server-side payment amount and currency verification.
- Captured payment status verification.
- Payment retry handling.
- Order confirmation after successful payment verification.

### Admin Dashboard

- Role-based administrative access.
- Add new products to the catalogue.
- View and manage product listings.
- Delete existing products.
- Restrict administrative operations to authorized users.

### Security

- Password hashing using bcrypt.
- CSRF protection.
- HTTP security headers using Helmet.
- Rate limiting.
- Input validation.
- Session cookie security.
- Environment-based configuration.
- Server-side payment verification.
- Order ownership validation.

### Testing

- Unit testing using Jest.
- HTTP endpoint testing using Supertest.
- Health endpoint testing.
- Cart total calculation testing.
- Manual end-to-end Razorpay test payment verification.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript, EJS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | Passport.js, bcrypt |
| Session Management | express-session, connect-mongo |
| Payment Gateway | Razorpay SDK |
| Security | Helmet, CSRF Protection, Rate Limiting, Node.js Crypto |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Client Browser] --> B[Express.js Server]
    B --> C[Authentication and Security Middleware]
    C --> D[Application Routes]
    D --> E[Mongoose Models]
    E --> F[(MongoDB)]
    D --> G[EJS Views]
    G --> A
    D --> H[Razorpay API]
    H --> I[Razorpay Checkout]
    I --> A
    A --> J[Payment Verification Endpoint]
    J --> H
    J --> E
```

## Payment Workflow

1. The customer adds products to the shopping cart.
2. The application creates a pending order in MongoDB.
3. The backend creates a corresponding Razorpay order.
4. Razorpay Checkout opens on the frontend.
5. The customer completes a simulated payment in Test Mode.
6. Razorpay returns the payment ID, order ID and payment signature.
7. The backend verifies the HMAC-SHA256 signature.
8. The backend fetches payment details from Razorpay.
9. Payment amount, currency, order ID and captured status are validated.
10. The order is marked as Paid and Confirmed in MongoDB.

## Database Models

| Model | Purpose |
|---|---|
| User | Stores user credentials and roles |
| Product | Stores product information and categories |
| Cart | Maintains user-specific shopping cart items |
| Order | Stores order details, payment information and order status |

## Project Structure

```text
FashionHub-Ecommerce/
│
├── middleware/
│   └── common.js
│
├── models/
│   ├── User.js
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
│
├── public/
│   └── style.css
│
├── routes/
│   ├── auth.js
│   ├── shop.js
│   ├── admin.js
│   └── payment.js
│
├── tests/
│   ├── calculateTotal.test.js
│   └── health.test.js
│
├── utils/
├── views/
│
├── .env.example
├── .gitignore
├── app.js
├── server.js
├── seed.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB or MongoDB Atlas
- Razorpay Test Mode API credentials

### 1. Clone the Repository

```bash
git clone https://github.com/ansh8930/FashionHub-Ecommerce.git
cd FashionHub-Ecommerce
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/fashionhub
SESSION_SECRET=your_random_session_secret
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

Replace the placeholder values with your own configuration.

Never commit actual API credentials or session secrets to version control.

### 4. Start the Application

```bash
npm start
```

Open the application in your browser:

```text
http://localhost:3000
```

### 5. Configure Administrator Access

Register a user through the application.

For local development, open the MongoDB shell and execute:

```javascript
use fashionhub

db.users.updateOne(
    { email: "your-email@example.com" },
    { $set: { role: "admin" } }
)
```

Log out and log in again to access the admin dashboard.

Administrator privileges should never be assigned through a public API.

## Running Tests

Execute the following command:

```bash
npm test
```

The project includes automated tests for cart total calculation and the application health endpoint.

## Razorpay Test Mode

FashionHub uses Razorpay Test Mode for demonstrating payment functionality without processing real money.

To test the payment integration:

1. Create a Razorpay account.
2. Generate Test Mode API keys.
3. Add the credentials to your local `.env` file.
4. Restart the application.
5. Add products to the cart and create an order.
6. Click Pay with Razorpay.
7. Complete the payment using supported Razorpay test credentials.
8. Verify that the order status changes to Confirmed and the payment status changes to Paid.

Refer to the official Razorpay documentation for supported test payment methods:

https://razorpay.com/docs/payments/

## Engineering Highlights

- Modular Express.js architecture with separation of concerns.
- MongoDB-backed session persistence.
- Server-side product search, filtering and pagination.
- Role-based authentication and authorization.
- Secure payment signature verification using HMAC-SHA256.
- Server-side validation of payment amount and captured status.
- Reusable middleware for authentication, validation and error handling.
- Automated unit and HTTP endpoint testing.
- Environment-based configuration for sensitive credentials.

## Current Limitations and Future Enhancements

FashionHub is a portfolio project designed to demonstrate full-stack development and backend engineering concepts.

Planned improvements include:

- Atomic inventory reservation and stock management.
- Automatic cart clearance after successful checkout.
- Admin product editing and order status management.
- Razorpay webhook integration.
- Enhanced payment idempotency and reconciliation.
- Replacement of deprecated CSRF middleware.
- Expanded automated test coverage.
- Cloud deployment and CI/CD integration.

The application currently uses Razorpay Test Mode and is not intended for production payment processing.

## Author

**Ansh Handuja**

GitHub: [ansh8930](https://github.com/ansh8930)

---

Built using Node.js, Express.js, MongoDB and Razorpay.
