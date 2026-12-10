# Kasha Trading (MERN Stack)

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

Requires Node.js 20.19+ and MongoDB 4.4+.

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

## Deploying to Vercel

The frontend and API deploy together as one Vercel project from the repository root.

- `vercel.json` builds `client/` into static files and rewrites every `/api/*` request to `api/index.mjs`.
- `api/index.mjs` exports the Express app from `server/src/app.js` as a serverless function.
- `server/src/index.js` runs the same app as a normal long-running server for local development.

### Environment variables (Project Settings → Environment Variables)

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB Atlas connection string. In Atlas → Network Access, allow Vercel to connect (`0.0.0.0/0`, or Vercel's static IPs on plans that have them). |
| `JWT_SECRET` | Yes | At least 32 random characters: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Use different values for Preview and Production. The API refuses to start if it is missing, short, or the example value. |
| `JWT_EXPIRES_IN` | No | Default `7d`. |
| `MAX_UPLOAD_MB` | No | Default `4`. Capped at 4 on Vercel, which rejects request bodies over 4.5 MB. |

The API needs **Node.js 20.19 or newer**, as required by Mongoose 9 and MongoDB driver 7, and **MongoDB 4.4 or newer**. Check the Node version under Project Settings → Build and Deployment → Node.js Version.

`NODE_ENV` and `CLIENT_ORIGIN` don't need to be set on Vercel: the site and API share one origin, and any Vercel deployment is treated as production.

### How serverless-specific concerns are handled

- **File uploads**: Vercel's filesystem is read-only and not shared between instances, so files are stored in MongoDB GridFS. Applicant CVs go in the private `cvs` bucket and can only be downloaded through `GET /api/admin/applications/:id/cv`, which requires an HR or super-admin login and records each download in the activity log. CMS images go in the public `media` bucket and are served by `GET /api/public/media/:id`.
- **Rate limiting**: limiter counts live in the MongoDB `rate_limits` collection (a TTL index removes expired windows), so limits apply across all function instances. Sign-in is limited to 10 attempts per IP and 10 per account per 15 minutes; successful sign-ins don't count against either limit.
- **Database connections**: one connection is reused across requests while a function instance stays warm.
