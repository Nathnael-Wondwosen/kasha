# Kasha Agro-Export & Trading (MERN Stack)

A structured, production-ready MERN (MongoDB, Express, React, Node.js) platform for an Ethiopian agricultural export & trading company — featuring a high-trust public B2B portal, interactive Request for Quote (RFQ) flow, 12-month Seasonal Availability Calendar, English/Amharic (`en`/`am`) i18n foundation, and a role-based Admin Dashboard.

> **Note on Placeholder Data**: All company figures, certificates, partner names, and contact details are clearly marked placeholders until replaced via the Admin Dashboard or seed configuration.

## Project Structure

```text
kasha/
├── package.json                 # Root workspace scripts (dev, build, seed)
├── server/                      # Express + MongoDB (Mongoose) REST API
│   ├── src/
│   │   ├── config/              # DB connection, env config
│   │   ├── middleware/          # JWT auth, RBAC, rate limiting, upload, error handler
│   │   ├── models/              # Mongoose schemas (User, Product, QuoteRequest, etc.)
│   │   ├── routes/              # Modular REST routes (public + admin)
│   │   ├── utils/               # Activity logger, spam protection, helpers
│   │   ├── seed/                # Idempotent database seeder with placeholder data
│   │   └── index.js             # Express app entry point
│   └── uploads/                 # CV & media uploads (size/type restricted)
└── client/                      # React + Vite + Tailwind CSS frontend
    ├── src/
    │   ├── components/          # Reusable UI, layout, RFQ modal, Seasonal Calendar
    │   ├── context/             # AuthContext, I18nContext (EN + AM structure)
    │   ├── data/                # Fallback/initial structure & i18n dictionaries
    │   ├── pages/               # Public pages & Admin Dashboard views
    │   ├── services/            # Typed/structured Axios/fetch API client
    │   └── App.jsx              # Route definitions
    └── index.html
```

## Quick Start

1. **Configure environment**
   - Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and `JWT_SECRET`.
2. **Install dependencies**
   ```bash
   npm run install:all
   ```
3. **Seed initial placeholder data**
   ```bash
   npm run seed
   ```
4. **Run development servers**
   ```bash
   npm run dev
   ```
   - Public site & Admin UI: `http://localhost:5173`
   - Express API: `http://localhost:5000`
