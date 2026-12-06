# ShopEase - MERN E-Commerce Platform

**Live demo:** https://backend-capstone-project-zeta.vercel.app

**Backend API:** https://shopease-api-0gd2.onrender.com

A full-stack e-commerce web application built with the MERN stack as a capstone project (Project 3: E-Commerce Platform).
Customers browse products, manage a cart and wishlist, check out with a **simulated** payment flow and track orders.
Admins manage categories, products, stock, orders and users from a dashboard.

## Features

**Customer**
- Register, login, logout (JWT + bcrypt), profile and change password
- Product catalogue with search, category filter, price filter, in-stock filter, sorting and pagination
- Product detail page with image gallery, variants (size/colour), stock status and reviews (only after delivery)
- Cart (add / update quantity / remove, stored in the database per user) and wishlist
- Saved addresses, checkout with stock validation, shipping and tax calculation
- Mock payment (card / UPI / cash on delivery, with a "simulate failure" option). No real card data is collected
- Order history, order detail, status tracker and order cancellation (stock is restored)

**Admin**
- Sales dashboard (revenue, orders, status breakdown, low-stock alerts)
- Product CRUD, category CRUD, order status updates (Placed, Confirmed, Shipped, Delivered, Cancelled)
- User management (activate / deactivate accounts)

**Security**
- Passwords hashed with bcrypt, JWT access tokens, secrets in environment variables
- Role-based authorization enforced on the **backend** routes (`protect` + `authorize('admin')`)
- Ownership checks on orders, public registration can only create customers

## Tech Stack
React 18 (Vite), React Router, Axios, react-hot-toast, plain CSS | Node.js, Express | MongoDB, Mongoose | JWT, bcryptjs

## Folder Structure
```
shopease/
  client/   React app (components, pages, context, services)
  server/   Express API (config, controllers, middleware, models, routes, utils, seed.js)
```

## Setup (local)

Requirements: Node.js 18+, and either local MongoDB or a free MongoDB Atlas cluster.

```bash
# 1. Backend
cd server
npm install
cp .env.example .env      # then edit MONGO_URI and JWT_SECRET
npm run seed              # creates demo users, categories and products
npm run dev               # API on http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm run dev               # App on http://localhost:5173
```

### Environment variables
Server (`server/.env`): `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
Client (`client/.env`): `VITE_API_URL`

## Demo credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopease.com | Admin@123 |
| Customer | customer@shopease.com | Customer@123 |

## Database models
User (with embedded addresses), Category, Product, Cart, Wishlist, Order (with address and item snapshots), Review.

## API endpoints
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| PUT | /api/auth/profile | Logged in |
| POST / DELETE | /api/auth/addresses, /api/auth/addresses/:id | Logged in |
| GET | /api/categories | Public |
| POST / PUT / DELETE | /api/categories(/:id) | Admin |
| GET | /api/products (search, category, minPrice, maxPrice, sort, inStock, page, limit) | Public |
| GET | /api/products/:id | Public |
| POST / PUT / DELETE | /api/products(/:id) | Admin |
| POST | /api/products/:id/reviews | Customer who received the product |
| GET / POST | /api/cart | Logged in |
| PUT / DELETE | /api/cart/:itemId | Logged in |
| GET | /api/wishlist | Logged in |
| POST | /api/wishlist/:productId (toggle) | Logged in |
| POST | /api/orders | Logged in |
| GET | /api/orders/mine | Logged in |
| GET | /api/orders/:id | Owner or admin |
| PUT | /api/orders/:id/cancel | Owner |
| GET | /api/orders | Admin |
| PUT | /api/orders/:id/status | Admin |
| GET | /api/orders/stats/summary | Admin |
| GET | /api/users | Admin |
| PUT | /api/users/:id/toggle | Admin |

## Deployment
- Database: MongoDB Atlas
- Backend: Render (root directory `server`, build `npm install`, start `npm start`)
- Frontend: Vercel or Netlify (root directory `client`, build `npm run build`, output `dist`)

## Credits
Product images from Pexels (free to use). Built with open-source libraries listed above.