# OVRTHNK

A full-stack minimalist fashion storefront with a React + Vite frontend and a dependency-free Node.js backend.

## Features

- **Storefront & Catalog**: Editorial landing page and shop view with category filters (`All`, `Tops`, `Bottoms`, `Layers`), live search, multi-image product slider, and stock availability badges.
- **Shopping Bag & Checkout**: Persistent cart (`localStorage`), delivery form with 6-digit Indian pincode validation, automatic shipping calculation (free over ₹2,000, ₹99 otherwise), Cash on Delivery, and a demo UPI QR payment flow.
- **User Accounts**: Sign up, log in, edit profile details, manage wishlist items, and track order delivery status (`Processing`, `Shipped`, `Out for Delivery`, `Delivered`).
- **Admin Dashboard**: View revenue, order, product, and user metrics; add products with multi-image uploads (`/uploads`); update product prices and discounts; delete products; and update order delivery statuses.
- **JSON Persistence**: Products, orders, subscribers, and users persist locally in `data/store.json`, and uploaded product images are saved to `uploads/`.

## Tech Stack

- **Frontend**: React 19, React Router, Vite, Lucide React
- **Backend**: Node.js (`node:http`, `node:fs`, `node:path`, `node:crypto` — no external dependencies)
- **Storage**: Local JSON file (`data/store.json`) and local filesystem (`uploads/`)

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- npm

### 1. Clone and install frontend dependencies

```bash
git clone <your-repo-url>
cd OVRTHNK
npm run build
```

> `npm run build` installs dependencies inside `frontend/` and builds the production bundle into `frontend/dist`, which `server.js` serves.

### 2. Run in production mode

```bash
npm run start
```

Open `http://localhost:3000`.

### 3. Run in development mode

To run the Node.js API server (`:3000`) alongside the Vite dev server (`:5173`):

```bash
cd frontend && npm install && cd ..
npm run dev
```

### Other scripts

- `npm run check` — Syntax-check `server.js` with `node --check server.js`
- `cd frontend && npm run lint` — Run `oxlint` on the frontend

## Environment Variables

Copy `.env.example` to `.env` if you want to customize environment variables (keep `.env` untracked via `.gitignore`):

- `PORT` — Port for the Node.js server (defaults to `3000`)

> **Note:** No third-party payment or external service API keys are currently wired into this project. For a real payment flow, replace the demo UPI/card step in `frontend/src/components/CheckoutModal.jsx` with a gateway such as Razorpay or Stripe using server-side credentials stored in `.env` and verified webhooks.

## Project Structure

```text
OVRTHNK/
├── server.js              # Dependency-free Node.js HTTP & API server
├── package.json           # Root scripts (start, dev, build, check)
├── data/
│   └── store.json         # Local JSON data store (products, orders, subscribers, users)
├── uploads/               # Uploaded product images served at /uploads/*
├── frontend/              # React + Vite application
│   ├── src/
│   │   ├── components/    # Navbar, CartPanel, CheckoutModal, SuccessModal, ImageSlider, LoadingScreen
│   │   ├── context/       # AppContext (auth & cart state)
│   │   └── pages/         # Home, Shop, Login, Profile, Admin
│   └── package.json
└── index.html / app.js / styles.css  # Legacy static storefront files
```

## API Overview

- `GET /api/products` — List all products with availability
- `POST /api/auth/login` & `POST /api/auth/register` — User authentication
- `GET /api/user/profile/:id` & `PUT /api/user/profile/:id` — User profile and order history
- `POST /api/user/wishlist` — Toggle wishlist items
- `POST /api/orders` — Create an order with server-side totals and inventory deduction
- `POST /api/newsletter` — Save newsletter subscriber email
- `POST /api/upload` — Multipart product image upload
- `GET /api/admin/data`, `POST /api/admin/products`, `PUT /api/admin/products/:id`, `DELETE /api/admin/products/:id`, `PUT /api/admin/orders/:reference/status` — Admin endpoints
