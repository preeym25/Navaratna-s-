# Navaratna's — Restaurant MERN Application

A full-stack restaurant food-ordering application built for royal Indian dining, celebrating the sacred nine jewel flavors with farm-fresh ingredients, slow-cooked culinary craft, and an authoritative Node.js/Express/MongoDB backend.

## 🌐 Live Deployment

- **Frontend (Render Static Site):** https://navaratnas-frontend.onrender.com
- **Backend API (Render Web Service):** https://navaratnas-backend.onrender.com
- **API Health Check:** https://navaratnas-backend.onrender.com/api/health
- **Database:** MongoDB Atlas (`restaurantDB`)

> **Note:** Hosted on Render's free tier—initial requests after a period of inactivity may take 30–50 seconds while the backend instance wakes up.

---

## 🏛️ Project Architecture & Folder Structure

```text
Navaratna's/
├── .github/
│   └── workflows/
│       └── ci-cd.yml             # GitHub Actions CI (lint, build, seed, API tests) & Render CD
├── .env.example                  # Root environment configuration template
├── .gitignore                    # Protection for node_modules and .env files
├── render.yaml                   # Render Blueprint for backend Web Service & frontend Static Site
├── README.md                     # Master documentation & setup guide
├── backend/                      # Node.js + Express + MongoDB Backend API
│   ├── .env.example              # Backend environment template
│   ├── .env                      # Local server configuration (untracked, PORT, MONGO_URI)
│   ├── package.json              # Express, Mongoose, dotenv, cors, nodemon
│   ├── server.js                 # Express server bootstrap, CORS & route mounting
│   ├── config/
│   │   └── db.js                 # Mongoose connection via MONGO_URI (Atlas / local fallback)
│   ├── models/
│   │   ├── Menu.js               # Menu schema with text indexes & virtuals
│   │   ├── Customer.js           # Customer schema with phone validation & indexes
│   │   └── Order.js              # Order schema with immutable snapshots & totals
│   ├── controllers/
│   │   ├── menuController.js     # Full CRUD handlers for /api/menu
│   │   ├── customerController.js # Full CRUD handlers for /api/customers
│   │   └── orderController.js    # Authoritative calculation & order processing
│   ├── routes/
│   │   ├── menuRoutes.js         # REST endpoints for /api/menu
│   │   ├── customerRoutes.js     # REST endpoints for /api/customers
│   │   └── orderRoutes.js        # REST endpoints for /api/orders
│   ├── middleware/
│   │   ├── errorHandler.js       # Centralized error handler
│   │   └── notFound.js           # 404 JSON handler
│   └── scripts/
│       ├── seedMenu.js           # Seeds the 8 royal dishes into restaurantDB
│       └── testApi.js            # Automated verification test suite (20 test cases)
└── frontend/                     # React + Vite Client Application
    ├── .env.example              # Frontend environment template
    ├── index.html                # Entry HTML with Outfit & Plus Jakarta Sans fonts
    ├── package.json              # React 19, React Router, Axios, Framer Motion
    ├── vite.config.js            # Vite build configuration
    ├── public/
    │   └── favicon.svg           # Custom Navaratna's jewel emblem favicon
    └── src/
        ├── main.jsx              # Application bootstrap & BrowserRouter wrapper
        ├── App.jsx               # Routes, ThemeProvider, CartProvider, CartDrawer & layout
        ├── index.css             # Design tokens (warm cream, burnt orange, typography)
        ├── App.css               # Component layout styles & responsive rules
        ├── services/
        │   └── api.js            # Central Axios service communicating with backend
        ├── context/
        │   ├── CartContext.jsx   # Multi-item cart management & quantity controls
        │   └── ThemeContext.jsx  # Light/dark theme state and persistence
        ├── data/
        │   └── sampleMenu.js     # Royal sample dishes with offline fallback
        ├── components/
        │   ├── Navbar.jsx        # Sticky navigation with cart badge & mobile drawer
        │   ├── Footer.jsx        # Brand story, address, and hours summary
        │   ├── HeroBanner.jsx    # Large vegetable feast banner, tagline & CTAs
        │   ├── AboutSection.jsx  # Royal heritage story & farm-fresh sourcing
        │   ├── MenuItemCard.jsx  # Dish card with veg badge, Add to Cart & Order Now
        │   ├── MenuSection.jsx   # Live backend data fetching, filters & cards grid
        │   ├── WorkingHours.jsx  # Standalone component with live operational status
        │   ├── CartDrawer.jsx    # Slide-out cart with quantity steppers & totals
        │   ├── OrderForm.jsx     # Checkout form connected to POST /api/orders
        │   ├── OrderReceiptModal.jsx # Order receipt modal with live backend order details
        │   └── ThemeToggle.jsx   # Theme switcher control
        └── pages/
            ├── HomePage.jsx      # Landing page integrating all sections
            ├── AboutPage.jsx     # In-depth story & working hours
            ├── MenuPage.jsx      # Full interactive menu page
            ├── HoursPage.jsx     # Operating hours & reservations
            ├── OrderPage.jsx     # Dedicated multi-item checkout view
            └── NotFoundPage.jsx  # Friendly 404 error page
```

---

## 🎨 Visual Design Palette

- **Background:** Warm cream (`#FAF6F0`, `#F4ECE1`)
- **Primary Accent:** Burnt orange (`#C85A17`, hover `#AA470B`)
- **Accent Subtle:** Warm tint (`#F8EBE1`)
- **Typography:** Espresso dark (`#251B15`) & warm charcoal (`#5C4A40`)
- **Headings:** Outfit / Google Fonts
- **Body:** Plus Jakarta Sans / Google Fonts
- **Animations:** Framer Motion with automatic detection of user's `prefers-reduced-motion` settings.

---

## 🗄️ Database Architecture (`restaurantDB`)

The backend connects to MongoDB database `restaurantDB` via Mongoose with three collections:

### 1. `menu` Collection (`Menu.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String | Dish name (Indexed, Required, max 100 chars) |
| `description`| String | Detailed description (Required, max 500 chars) |
| `price` | Number | Authoritative price in INR (Required, min 0) |
| `image` | String | Photography URL / image path (Required) |
| `category` | String | Category pill filter (Indexed) |
| `prepTime` | String | Kitchen preparation time (e.g. "20 mins") |
| `isVeg` | Boolean | Vegetarian symbol flag (Default: true) |
| `isChefSpecial`| Boolean | Highlight badge flag (Default: false) |
| `rating` | Number | Customer rating out of 5 (Default: 4.8) |
| `isAvailable` | Boolean | Live order availability flag (Indexed, Default: true) |

### 2. `customers` Collection (`Customer.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String | Full customer name (Required, min 2 chars) |
| `mobileNumber`| String | Validated 10-digit Indian phone number (Indexed) |
| `address` | String | Complete street delivery address (Required, min 8 chars) |
| `createdAt` / `updatedAt` | Date | Automatic Mongoose timestamps |

### 3. `orders` Collection (`Order.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `orderId` | String | Unique custom reference (e.g. `NAV-832104`, Indexed) |
| `customer` | ObjectId | Reference to `Customer` document in `customers` |
| `customerSnapshot` | Object | Embedded immutable snapshot of name, mobile, address |
| `items` | Array | Array of ordered items with immutable snapshots |
| ↳ `menuItem` | ObjectId | Reference to `Menu` document |
| ↳ `name` | String | Immutable dish name snapshot at order time |
| ↳ `price` | Number | Authoritative unit price snapshot at order time |
| ↳ `quantity` | Number | Positive integer quantity ($q \ge 1$) |
| ↳ `subtotal` | Number | Line subtotal ($unitPrice \times quantity$) |
| `itemsSubtotal` | Number | Authoritative sum of all ordered items |
| `taxAmount` | Number | Standard 5% Restaurant GST |
| `deliveryFee` | Number | Free delivery on orders $\ge ₹499$, else $₹40$ |
| `totalAmount` | Number | Authoritative Grand Total ($itemsSubtotal + tax + deliveryFee$) |
| `status` | String | `Pending` \| `Preparing` \| `Out for Delivery` \| `Delivered` \| `Cancelled` |
| `idempotencyKey`| String | Unique submission key to prevent double charging (Indexed) |

---

## 📡 REST API Reference

All endpoints return standardized JSON structures: `{ success: true, data: ... }` or `{ success: false, message: ... }`.

### Menu Endpoints
- `GET /api/menu` — List all dishes (supports `?category=...`, `?search=...`, `?availableOnly=true`)
- `GET /api/menu/:id` — Get single dish by ObjectId
- `POST /api/menu` — Create a new dish
- `PUT /api/menu/:id` — Update existing dish details or availability
- `DELETE /api/menu/:id` — Remove dish from menu

### Customer Endpoints
- `GET /api/customers` — List all registered customer profiles
- `GET /api/customers/:id` — Get customer profile by ID
- `POST /api/customers` — Create customer profile
- `PUT /api/customers/:id` — Update customer name or address
- `DELETE /api/customers/:id` — Delete customer profile

### Order Endpoints
- `POST /api/orders` — **Place Order**: Authoritatively validates customer, queries MongoDB for current prices, rejects unavailable items, calculates total, saves order with immutable snapshots, and prevents duplicate submissions.
- `GET /api/orders` — List all orders (supports `?status=...`, `?limit=...`)
- `GET /api/orders/:id` — Get order by MongoDB ObjectId or `orderId` (e.g. `NAV-832104`)
- `PUT /api/orders/:id/status` — Update order status (`Pending`, `Preparing`, `Out for Delivery`, `Delivered`, `Cancelled`)
- `DELETE /api/orders/:id` — Delete order record

---

## 🔒 Authoritative Order Processing Rules

1. **Client Price Untrusted:** The client only supplies `{ menuItemId, quantity }`. The server fetches the authoritative price from MongoDB. Any submitted price or total in the payload is ignored.
2. **Item Existence & Availability:** All `menuItemId`s are verified in MongoDB. If an item does not exist or is marked `isAvailable: false`, the order is rejected with status 404 or 400.
3. **Quantity Enforced:** Quantities must be positive integers ($q \ge 1$).
4. **Idempotency Protection:** If an `idempotencyKey` is provided (auto-generated by the React client on each order session), repeated clicks return the existing confirmed order without duplicating records.
5. **Snapshot Preservation:** Historical orders retain the exact name and price at the time of purchase, even if the menu price is changed later.

---

## 🚀 Execution & Setup Guide

### 1. Prerequisites
- Node.js v18+ (tested on v22.21.0)
- MongoDB instance running on `localhost:27017` (e.g. via Docker: `docker run -d --name navaratna-mongodb -p 27017:27017 -v navaratna_mongo_data:/data/db mongo:7`)

### 2. Backend Setup
```bash
cd backend
npm install

# Seed the 8 royal dishes into restaurantDB
npm run seed

# Run automated API test suite (20 test cases)
npm run test:api

# Start the Express server
npm start
# or with auto-reload:
npm run dev
```
Backend API will be running at `http://localhost:5000/`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will be running at `http://localhost:5173/`.

---

## ☁️ Cloud Deployment & CI/CD Pipeline

### 1. MongoDB Atlas Setup
- Create a cluster in **MongoDB Atlas** and configure a database user with read/write access.
- Under **Network Access**, allow `0.0.0.0/0` so Render's dynamic IPs can connect.
- Set `MONGO_URI` with the `restaurantDB` database name included:
  ```env
  mongodb+srv://<username>:<password>@<cluster-url>/restaurantDB?retryWrites=true&w=majority
  ```
- On startup, `backend/server.js` automatically seeds the 8 initial menu items if the `menu` collection is empty.

### 2. Render Blueprint (`render.yaml`)
The repository includes a root [`render.yaml`](./render.yaml) Blueprint defining two services with `autoDeploy: false` (deployments are gated by CI):
- **`navaratnas-backend`** (Node Web Service, `rootDir: backend`, health check at `/api/health`)
  - Environment variables: `NODE_ENV=production`, `MONGO_URI`, `CLIENT_ORIGIN=https://navaratnas-frontend.onrender.com`
- **`navaratnas-frontend`** (Static Site, `rootDir: frontend`, publish directory `dist`, SPA rewrite `/*` → `/index.html`)
  - Environment variables: `VITE_API_BASE_URL=https://navaratnas-backend.onrender.com/api`, `VITE_RESTAURANT_NAME="Navaratna's"`

### 3. GitHub Actions CI/CD (`.github/workflows/ci-cd.yml`)
Every push and pull request targeting `main` runs the automated pipeline:
1. **`frontend-ci`**: Installs dependencies (`npm ci`), runs `oxlint` (`npm run lint`), and verifies the production Vite bundle (`npm run build`).
2. **`backend-ci`**: Spins up a `mongo:7` service container, seeds `restaurantDB` (`npm run seed`), boots the Express server, waits for `/api/health`, and executes all 20 API checks (`npm run test:api`).
3. **`deploy`**: Runs on pushes to `main` after both CI jobs pass and triggers Render deployments via repository secrets:
   - `RENDER_BACKEND_DEPLOY_HOOK`
   - `RENDER_FRONTEND_DEPLOY_HOOK`

---

## 🧪 Verification & Automated Test Results

The backend includes an automated test suite executed via `npm run test:api`:

| # | Test Scenario | Expected Outcome | Status |
| :-: | :--- | :--- | :---: |
| 1 | Health Check (`GET /api/health`) | 200 OK, healthy message | **PASSED** |
| 2 | Menu Fetch (`GET /api/menu`) | Array of royal dishes ($\ge 8$ items) | **PASSED** |
| 3 | Single Menu Item (`GET /api/menu/:id`) | Returns requested dish | **PASSED** |
| 4 | Create Menu Item (`POST /api/menu`) | 201 Created with new ObjectId | **PASSED** |
| 5 | Update Menu Item (`PUT /api/menu/:id`) | 200 OK with updated price | **PASSED** |
| 6 | Delete Menu Item (`DELETE /api/menu/:id`) | 200 OK | **PASSED** |
| 7 | Create Customer (`POST /api/customers`) | 201 Created with validated mobile | **PASSED** |
| 8 | Read Customer (`GET /api/customers/:id`) | 200 OK with customer details | **PASSED** |
| 9 | Update Customer (`PUT /api/customers/:id`) | 200 OK with updated address | **PASSED** |
| 10 | Delete Customer (`DELETE /api/customers/:id`)| 200 OK | **PASSED** |
| 11 | Order Validation: Empty Items Array | 400 Bad Request | **PASSED** |
| 12 | Order Validation: Invalid Mobile (<10 digits)| 400 Bad Request | **PASSED** |
| 13 | Order Validation: Zero or Negative Quantity | 400 Bad Request | **PASSED** |
| 14 | Order Validation: Nonexistent Menu Item ID | 404 Not Found | **PASSED** |
| 15 | **Authoritative Calculation & Tampering Defense** | Server calculates from DB price, ignores fake client price | **PASSED** |
| 16 | **Idempotency Verification** | Duplicate key returns original order without duplicate record | **PASSED** |
| 17 | Read Order by Reference (`GET /api/orders/:id`)| Returns order by custom `orderId` | **PASSED** |
| 18 | Update Order Status (`PUT /api/orders/:id/status`)| Updates status to `Preparing` | **PASSED** |
| 19 | Invalid Status Rejection | 400 Bad Request on illegal status string | **PASSED** |
| 20 | JSON 404 Handler (`GET /api/nonexistent`) | 404 JSON response | **PASSED** |

**Summary:** 20 Passed, 0 Failed.
