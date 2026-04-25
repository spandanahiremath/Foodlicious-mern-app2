<<<<<<< HEAD
# 🍽️ Foodlicious — MERN Full Stack

India's #1 Fresh Food App — React + Express + MongoDB + Google OAuth

---

## Project Structure

```
foodlicious/
├── backend/
│   ├── config/db.js            ← MongoDB connection
│   ├── controllers/            ← Business logic
│   │   ├── authController.js   ← Google OAuth + JWT
│   │   ├── userController.js
│   │   ├── mealController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   ├── auth.js             ← JWT protect + signToken
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Meal.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── user.js
│   │   ├── meals.js
│   │   └── orders.js
│   ├── .env.example
│   ├── package.json
│   └── server.js               ← Express entry point
│
└── frontend/
    ├── src/
    │   ├── api/index.js        ← Axios + all API calls
    │   ├── context/AuthContext.jsx
    │   ├── components/ProtectedRoute.jsx
    │   ├── hooks/useToast.js
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx   ← Google OAuth button here
    │   │   ├── OnboardingPage.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── SearchPage.jsx
    │   │   ├── MealDetailPage.jsx
    │   │   ├── OrdersPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── App.jsx             ← Router + Providers
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Step 1 — Set up Google OAuth

1. Go to https://console.cloud.google.com
2. Create a new project (or select existing)
3. Go to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Add Authorized JavaScript origins:
   - `http://localhost:5173`
7. Add Authorized redirect URIs:
   - `http://localhost:5173`
8. Copy the **Client ID** and **Client Secret**

---

## Step 2 — Set up MongoDB Atlas

1. Go to https://cloud.mongodb.com
2. Create a free cluster (M0)
3. Create a database user with a password
4. Click **Connect → Drivers** and copy the connection string
5. Replace `<password>` with your DB user's password
6. The database name in the URI should be `foodlicious`

---

## Step 3 — Backend Setup

```bash
cd backend

# Copy env file and fill in your values
cp .env.example .env
# Edit .env:
#   MONGO_URI=<your Atlas connection string>
#   JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
#   GOOGLE_CLIENT_ID=<from Google Console>
#   GOOGLE_CLIENT_SECRET=<from Google Console>

# Install dependencies
npm install

# Start dev server (with nodemon)
npm run dev
# → API running at http://localhost:5000
# → Health check: http://localhost:5000/api/health
```

---

## Step 4 — Frontend Setup

```bash
cd frontend

# Copy env file and fill in your values
cp .env.example .env
# Edit .env:
#   VITE_GOOGLE_CLIENT_ID=<same Client ID from Google Console>
#   VITE_API_URL=http://localhost:5000/api

# Install dependencies
npm install

# Start dev server
npm run dev
# → App at http://localhost:5173
```

---

## Step 5 — Seed the Database

After both servers are running:

1. Log in with Google on the app
2. Complete onboarding
3. On the Home page, click **"🌱 Seed DB (dev)"** in the sidebar

This adds 8 sample meals to your MongoDB collection.

Or do it via API:
```bash
curl -X POST http://localhost:5000/api/meals/seed
```

---

## API Reference

### Auth
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/auth/google | — | Google OAuth login |
| GET | /api/auth/me | JWT | Get current user |
| POST | /api/auth/logout | JWT | Logout |

### User
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | /api/user/profile | JWT | Get profile |
| PUT | /api/user/profile | JWT | Update name/phone |
| PUT | /api/user/onboarding | JWT | Save onboarding data |
| PUT | /api/user/preferences | JWT | Toggle vegMode/notifs |

### Meals
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| GET | /api/meals | — | List meals (?category=Lunch&veg=true) |
| GET | /api/meals/search?q=chicken | — | Full-text search |
| GET | /api/meals/:id | — | Single meal |
| POST | /api/meals/seed | — | Seed sample data (dev) |

### Orders
| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/orders | JWT | Place order |
| GET | /api/orders | JWT | My orders |
| GET | /api/orders/:id | JWT | Single order |
| PUT | /api/orders/:id/review | JWT | Rate + review |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Vite |
| Auth (frontend) | @react-oauth/google |
| HTTP client | Axios (with JWT interceptors) |
| Backend | Node.js, Express.js |
| Auth (backend) | google-auth-library, jsonwebtoken |
| Database | MongoDB Atlas, Mongoose |
| Security | Rate limiting, CORS, JWT, .env secrets |

---

## User Flow

```
Landing → Login (Google) → Onboarding (6 steps) → Home
                                                    ├── Search meals
                                                    ├── Meal detail → Order
                                                    ├── My Orders → Review
                                                    └── Profile → Preferences
```
=======
# Foodlicious-mern-app2
This is MERN Stack Ecommerce Project Made to Teach MERN Stack on YouTube
>>>>>>> 3da2659ee08821b0d1c8c01a4d3216483b6a1c01
