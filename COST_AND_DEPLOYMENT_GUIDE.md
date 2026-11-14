# 💸 Zero-Cost Architecture & Production Deployment Guide

## 1. Zero-Cost Infrastructure Policy (₹0/Month)

This application is purposefully engineered to operate with **₹0 mandatory monthly fixed costs** during development, testing, and initial commercial launch.

| Component | Service Provider | Free Tier Specification | Cost / Month |
| :--- | :--- | :--- | :--- |
| **Frontend Hosting** | Render Static Sites / Vercel | Unlimited bandwidth, custom domains, free SSL | **₹0** |
| **Backend API** | Render Web Services / Railway | 750 free compute hours/month, HTTPS endpoint | **₹0** |
| **Database** | MongoDB Atlas M0 Cluster | 512 MB storage, shared RAM, auto-backups | **₹0** |
| **Image Hosting** | Local Uploads / Cloudinary Free Tier | 25 GB managed bandwidth, 25 credits/month | **₹0** |
| **Payment Gateway** | Razorpay Free Developer Tier | Test Mode: 100% Free; Live Mode: standard per-transaction fee only | **₹0 Fixed** |
| **Code Repository** | GitHub | Unlimited public & private repositories, Actions | **₹0** |
| **Total Mandatory Fixed Monthly Expense** | | | **₹0 / Month** |

---

## 2. Free Tier Limitations & Workarounds

### A. Render Web Service Free Tier (Backend)
- **Limitation**: Free Web Services sleep after 15 minutes of inactivity. When a customer visits after a period of dormancy, the first request takes ~30–50 seconds to boot (cold start).
- **Mitigation / Workarounds**:
  1. Use free uptime monitoring services (such as [cron-job.org](https://cron-job.org) or [UptimeRobot](https://uptimerobot.com)) to ping your backend health endpoint `https://your-backend.onrender.com/api/health` every 10–14 minutes. This prevents the container from spinning down.
  2. The frontend shows animated skeleton placeholders during initial loading so customer experience remains smooth.

### B. MongoDB Atlas M0 Shared Sandbox
- **Limitation**: 512 MB data storage cap, 100 concurrent connections, shared CPU.
- **Capacity**: 512 MB can comfortably store over 250,000 product records and 500,000 customer orders. Large image files are kept on Cloudinary or static storage and only lightweight URL strings are stored in MongoDB.
- **Connection Security**: Make sure to allow IP address `0.0.0.0/0` in MongoDB Atlas Network Access so Render servers can connect securely.

### C. Cloudinary Free Tier (Media & Images)
- **Limitation**: 25 credits/month (~25,000 transformations or 25 GB bandwidth).
- **Capacity**: More than sufficient for up to 5,000 active monthly visitors. Images are auto-compressed in WebP format.

---

## 3. Transaction Charges (Pay-As-You-Earn)

There are **no upfront monthly subscription fees**. Fees only apply when you actually earn revenue from real customer purchases:

| Provider | Fee Structure | When Charged |
| :--- | :--- | :--- |
| **Cash on Delivery (COD)** | ₹0 gateway fee (Only courier freight charges deducted by courier partner) | At delivery time |
| **Razorpay Payment Gateway** | ~2% per successful online transaction (Domestic UPI, Debit cards, Netbanking) | Only when customer pays online |
| **Meesho Supplier Cost** | Wholesale cost of the product | Sourced manually upon order confirmation |

---

## 4. Step-by-Step Deployment Guide to Render

### Step 1: Push Code to GitHub
```bash
git init
git add .
git commit -m "Complete Meesho dropshipping store"
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

---

### Step 2: Set up MongoDB Atlas M0 (Free)
1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0 Sandbox Cluster** (select Mumbai `ap-south-1` or Singapore region).
3. Under **Database Access**, create a database user (e.g., `dropship_admin`) with a strong password.
4. Under **Network Access**, click **Add IP Address** -> Select **Allow Access from Anywhere (`0.0.0.0/0`)**.
5. Click **Connect** -> **Connect your application** -> Copy the connection URI:
   ```env
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/meesho_dropship?retryWrites=true&w=majority
   ```

---

### Step 3: Deploy Backend on Render (Web Service)
1. Log in to [render.com](https://render.com).
2. Click **New +** -> **Web Service** -> Connect your GitHub repository.
3. Configure settings:
   - **Name**: `meesho-dropship-api`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: `Free`
4. Under **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
   - `MONGO_URI` = `<Your MongoDB Atlas connection URI>`
   - `JWT_SECRET` = `<Generate a secure random string>`
   - `JWT_EXPIRE` = `30d`
   - `FRONTEND_URL` = `https://your-frontend-subdomain.onrender.com`
5. Click **Create Web Service**.
6. Once deployed, note down your live Backend URL: `https://meesho-dropship-api.onrender.com`.

---

### Step 4: Deploy Frontend on Render (Static Site)
1. In the Render Dashboard, click **New +** -> **Static Site**.
2. Connect the same GitHub repository.
3. Configure settings:
   - **Name**: `meesho-dropship-store`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Under **Environment Variables**, add:
   - `VITE_API_BASE_URL` = `https://meesho-dropship-api.onrender.com/api`
5. Under **Redirects/Rewrites**:
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite` (Ensures React Router DOM client routes function smoothly upon page reload)
6. Click **Create Static Site**.

---

## 5. First Time Admin Setup & Database Seeding

To automatically populate the initial collection of trending Indian products (sarees, kurtis, smartwatches, earbuds, footwear, jewelry) and set up the default Administrator:

1. Update `backend/.env` with your MongoDB Atlas URI.
2. In the terminal, run:
   ```bash
   cd backend
   npm run seed
   ```
3. Default credentials created:
   - **Admin Account**: `admin@dropship.com` / `Admin@12345`
   - **Customer Account**: `customer@gmail.com` / `Customer@12345`
4. Log in at `https://your-store.onrender.com/login` and start managing your dropshipping business!
