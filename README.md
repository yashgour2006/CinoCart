# 🛍️ DesiDeals - Indian Meesho Dropshipping E-Commerce Platform

A modern, responsive, full-stack Indian e-commerce web platform engineered for sourcing trending products from **Meesho** under the dropshipping business model with **₹0 monthly mandatory infrastructure expenses**.

Built with **React.js, Vite, Tailwind CSS, Node.js, Express.js, MongoDB Atlas (M0 Free Tier)** and ready for deployment on **Render**.

---

## 🌟 Key Features

### 🛒 Customer Storefront
- **Modern Responsive Design**: Mobile-first, sleek UI with light/dark theme support, smooth transitions, and Indian festival accents.
- **Homepage Engine**: Hero banner carousel with seasonal deals, shop-by-category pills, trending dropship deals, bestsellers, new arrivals, customer testimonials, and trust badges.
- **Live Search & Autocomplete**: Instant search suggestions matching title, category, or tags with debounced API queries.
- **Product Details Showcase**: Multi-image interactive gallery, original MRP vs selling price calculations with discount %, size/color selector, stock indicator, Indian PIN code delivery and COD availability checker, and verified customer reviews.
- **Cart & Wishlist Engine**: Real-time pricing calculations, free shipping threshold over ₹499, coupon code discounts (`FIRST10`, `FIRST100`), persistent localStorage sync.
- **Indian Checkout**: Multi-address management, 10-digit mobile number and 6-digit PIN code validation, **Cash on Delivery (COD)** as primary default payment, and Razorpay online gateway integration.
- **Visual Order Tracking Stepper**: Interactive status progression: `Pending` -> `Confirmed` -> `Processing` -> `Shipped` -> `Out for Delivery` -> `Delivered`, with live courier partner (Delhivery/Shadowfax) and AWB tracking details. Customer self-service cancellation and 7-day return request forms.

---

### 🛡️ Admin Dropshipping & Fulfillment Dashboard
- **Executive Business KPI Cards**: Real-time Gross Revenue, Estimated Net Profit, Average Profit Margin %, Total Orders, Pending Orders, Delivered Orders, and Supplier Costs.
- **Method 1 - Manual Product Listing**: Set product title, images, sizes, colors, stock, and Meesho source URL. Includes **Real-Time Profit Calculator** (`Profit = Selling Price - Supplier Price - Shipping`).
- **Method 2 - CSV/Excel Bulk Import**: Upload CSV catalogs; automatically validates records, calculates profit margins, and inserts products into MongoDB.
- **Method 3 - Meesho URL Assistant**: Paste any Meesho product link (`https://www.meesho.com/...`); extracts product slug and recommends selling prices and profit margins based on target ROI %.
- **Supplier Order Fulfillment Workflow**:
  1. Admin inspects new customer order in dashboard.
  2. One-click **"Copy for Meesho"** formats the customer's name, phone, address, and PIN code ready for pasting into the Meesho checkout page.
  3. Admin opens the product link on Meesho and places the supplier purchase.
  4. Admin enters the **Meesho Supplier Order ID** and courier **AWB Tracking Number**, updating the customer's tracking stepper live.
- **Customer Database**: View customer directory with total lifetime spend and order counts.

---

## 🧱 Architecture & Technology Stack

```
spaceio/
├── backend/                  # Node.js & Express REST API
│   ├── config/               # Database connection (MongoDB Atlas + Fallback)
│   ├── controllers/          # Business logic (Auth, Product, Order, Admin)
│   ├── middleware/           # JWT Auth, Roles, Error & Upload Multer
│   ├── models/               # Mongoose Schemas (User, Product, Order, Category, Review)
│   ├── routes/               # REST API Endpoints
│   ├── utils/                # Database Seeder & Mock Fallback Store
│   ├── uploads/              # Local image and CSV file storage
│   ├── server.js             # Express app entry point
│   ├── .env.example          # Environment variables template
│   └── package.json
│
├── frontend/                 # Vite + React.js Single Page App
│   ├── public/               # Public assets & logo
│   ├── src/
│   │   ├── components/       # Reusable UI (Navbar, Footer, ProductCard, Modals)
│   │   ├── context/          # State management (Auth, Cart, Wishlist, Theme)
│   │   ├── pages/            # View pages (Home, Catalog, Details, Cart, Checkout, Admin)
│   │   ├── services/         # Axios API client with JWT interceptor
│   │   ├── utils/            # Currency (INR), date, and regex validators
│   │   ├── App.jsx           # Client routes and route guards
│   │   ├── main.jsx          # React DOM entry point
│   │   └── index.css         # Tailwind directives & theme styles
│   ├── tailwind.config.js    # Custom brand colors & box shadows
│   ├── vite.config.js        # Vite configuration & proxy
│   ├── .env.example          # Frontend API base URL
│   └── package.json
│
├── COST_AND_DEPLOYMENT_GUIDE.md  # Detailed Zero-Cost hosting & Render deployment guide
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js** v18+ installed
- (Optional) MongoDB Atlas free cluster connection string

---

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
```

Edit `backend/.env` with your settings:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/meesho_dropship
JWT_SECRET=meesho_dropship_secret_jwt_key_2026_xyz
FRONTEND_URL=http://localhost:3000
```
> **Note**: If MongoDB is not yet running locally or on Atlas, the backend automatically runs in **Seamless Offline Demo Mode**, pre-populated with Indian dropship items so you can test immediately without any database setup!

#### Optional: Seed Database with Indian Dropship Products
```bash
npm run seed
```

#### Start Backend Server
```bash
npm run dev
# Server runs on http://localhost:5000
```

---

### 3. Frontend Setup
```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
# Frontend runs on http://localhost:3000
```

---

## 🔑 Default Demo Accounts

For immediate evaluation, the login screen includes **1-Click Quick Demo Login** buttons:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@dropship.com` | `Admin@12345` | Full access to Admin Dashboard, Profit Analytics, Product Management, CSV Import & Order Fulfillment |
| **Customer** | `customer@gmail.com` | `Customer@12345` | Browse catalog, add to cart, checkout with COD, track orders, manage addresses |

---

## 📦 API Endpoints Overview

### Public & Customer Endpoints
- `GET /api/health` — System status & database connectivity diagnostic
- `GET /api/products` — Filter, search keyword, price range, sort, pagination
- `GET /api/products/:identifier` — Product details by ID or slug
- `GET /api/products/curated/sections` — Curated trending & best sellers
- `POST /api/auth/register` — Customer sign up (auto-assigned `customer` role)
- `POST /api/auth/login` — Customer and Admin authentication
- `GET /api/auth/profile` — Authenticated user details & saved delivery addresses
- `POST /api/orders` — Create new order with server-side price validation
- `GET /api/orders/myorders` — Customer order history
- `GET /api/orders/:id` — Order tracking details & timeline stepper
- `PUT /api/orders/:id/cancel` — Cancel pending order
- `PUT /api/orders/:id/return` — Request return on delivered item

### Admin Endpoints (Protected by JWT + Admin Role)
- `GET /api/admin/dashboard/stats` — Executive KPI stats (Revenue, Net Profit, Orders)
- `GET /api/admin/analytics` — Monthly sales trends & top selling products
- `GET /api/admin/orders` — Filter orders by status & search
- `PUT /api/admin/orders/:id/status` — Update order status, Meesho supplier order ID & AWB tracking
- `GET /api/admin/customers` — Registered customers with spend analytics
- `POST /api/admin/products/import-csv` — Bulk CSV product import
- `POST /api/admin/products/meesho-assistant` — URL parse & profit margin assistant
- `POST /api/products` — Manual product entry with profit calculations
- `DELETE /api/products/:id` — Delete product from store

---

## 💸 Zero-Cost Production Deployment

Refer to [`COST_AND_DEPLOYMENT_GUIDE.md`](./COST_AND_DEPLOYMENT_GUIDE.md) for full instructions on deploying:
- **Frontend** to Render Static Sites (Free)
- **Backend** to Render Web Service (Free Tier)
- **Database** to MongoDB Atlas M0 Cluster (Free 512MB)

---

## 📜 License
MIT License - Open Source and Free for Commercial Use.
