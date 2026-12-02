# R S Vishwakarma Company Website

A full-stack company showcase website and admin management portal for **R. S. Vishwakarma & Company**, built for custom furniture, modular interiors, and architectural construction services.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Run Locally](#run-locally)
- [Environment Variables](#environment-variables)
- [Deployment on Render](#deployment-on-render)

---

## Features

### Public Website
- **Home Page (`/`):**
  - Parallax hero section with company highlights and project call-to-actions
  - 11-category services overview (Furniture Work, Interior Design, Construction, Electrical, POP & Gypsum, Painting, Plumbing, Fabrication, Glass Work, Curtain, and AC Work)
  - Featured products and featured completed projects fetched from the backend API (with built-in fallback data)
  - 8-step interactive project workflow timeline (Inquiry to Final Handover)
  - Draggable **Before & After** transformation image slider
  - Interactive **Furniture by Material** explorer, **Finish Collection** showcase, and **Material Comparison** table
  - Partner brands slider, client testimonials carousel, team showcase, and expandable FAQ section
- **Company & Portfolio Pages:**
  - **About (`/about`):** Company legacy, craftsmanship details, experience stats, and workshop gallery
  - **Services (`/services`):** Dedicated showcase of all 11 interior and construction trades with direct estimate links
  - **Products (`/products`):** Live search, category filtering, min/max price filtering, pagination, Quick View modal, and WhatsApp/Quote links
  - **Projects (`/projects`):** Portfolio showcase with material query filtering and multi-image popup viewer
  - **Gallery (`/gallery`):** Category-filtered interior gallery (`Residential`, `Commercial`, `Office`, `Hotels`, `Luxury Villas`)
  - **Blog (`/blogs` & `/blogs/:id`):** Markdown articles with tags, view counts, and share button
  - **Contact (`/contact`) & Quote (`/quote`):** Office and workshop interactive maps, direct call/WhatsApp links, pre-filled product/service quotes, and inquiry forms (`POST /api/messages`)
  - **Legal & Fallback Pages (`/privacy`, `/terms`, `*`):** Privacy Policy, Terms of Service, and 404 Not Found navigation page
- **SEO & Discovery:** Per-route page titles, `HomeAndConstructionBusiness` JSON-LD metadata, `robots.txt`, and `sitemap.xml`
- **Navigation & Mobile UX:**
  - Live product search suggestions in the top navbar
  - Floating WhatsApp button on desktop and a fixed bottom bar (`Call Now`, `WhatsApp`, `Catalog`, `Get Quote`) on mobile

### Admin Dashboard (`/admin`)
- JWT-based admin login (`/admin`)
- Overview dashboard (`/admin/dashboard`) with summary counts and a 7-day inquiries chart (`Recharts`)
- Full management screens for:
  - Products & Categories
  - Projects, Gallery & Before/After Transformations
  - Testimonials, Employees & Blogs
  - Customer Messages & Quote Requests

### Backend Resilience
- Connects to **MongoDB** when `MONGODB_URI` is provided
- Automatically falls back to an in-memory mock dataset (`server/utils/mockStore.js`) when MongoDB is not running locally, so all APIs continue working out of the box

---

## Tech Stack

**Frontend (`client/`)**
- **Framework:** React 19, Vite 8
- **Routing:** React Router DOM 7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), `Playfair Display` & `Poppins` Google Fonts
- **UI & Visualization:** Framer Motion, Swiper, Recharts, Lucide React, React Hot Toast, React Hook Form, React Markdown (`remark-gfm`)

**Backend (`server/`)**
- **Runtime & Framework:** Node.js (ES Modules), Express 5
- **Database:** MongoDB with Mongoose 9 (plus in-memory fallback dataset)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **File Uploads:** `multer` (disk storage under `server/uploads/`)

---

## Folder Structure

```text
R.S. Vishwakarma & Company/
├── package.json              # Root build and start scripts (used by Render)
├── render.yaml               # Render Web Service deployment configuration
├── client/                   # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js        # Dev proxy for /api and /uploads -> port 5000
│   ├── public/               # Static assets and favicon
│   └── src/
│       ├── App.jsx           # Public & Admin route definitions
│       ├── index.css         # Tailwind CSS v4 theme colors and fonts
│       ├── components/
│       │   ├── admin/        # AdminLayout sidebar & header
│       │   ├── home/         # Hero, Services, Timeline, BeforeAfter, Material & FAQ sections
│       │   ├── layout/       # Navbar & Footer
│       │   └── ui/           # Buttons, cards, loaders, WhatsApp & mobile bars
│       └── pages/
│           ├── Home.jsx, About.jsx, Products.jsx, Projects.jsx
│           ├── Gallery.jsx, Blogs.jsx, BlogDetails.jsx, Contact.jsx, Quote.jsx
│           └── admin/        # AdminLogin, Dashboard, and Manage* CRUD pages
└── server/                   # Express + Mongoose backend
    ├── server.js             # API routes, security middleware & SPA static serving
    ├── package.json
    ├── config/               # db.js (MongoDB) and cloudinary.js
    ├── controllers/          # Business logic for auth, catalog, blogs, dashboard & leads
    ├── middleware/           # JWT auth protection & Multer file upload setup
    ├── models/               # Mongoose schemas (User, Product, Category, Project, etc.)
    ├── routes/               # Express REST API endpoints (/api/*)
    ├── utils/                # generateToken.js & mockStore.js fallback data
    ├── uploads/              # Uploaded image storage directory
    └── seed_*.js             # Optional database seeding helper scripts
```

---

## Run Locally

### Prerequisites
- **Node.js** (v20.19+ or v22+ recommended for Vite 8) and **npm**
- **MongoDB** *(optional — the server runs with an in-memory dataset if no database URI is configured)*

### Option 1: Development Mode (Recommended while coding)

1. **Install and start the backend server (Port `5000`):**
   ```bash
   cd server
   npm install
   npm start
   ```
   *(Use `npm run dev` to run with `nodemon` auto-reload.)*

2. **Open a second terminal, install, and start the frontend (Port `5173`):**
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser. Vite automatically forwards `/api` and `/uploads` requests to `http://localhost:5000`.

### Option 2: Single-Port Production Build (Local Preview)

Run from the root folder:
```bash
npm run build
npm start
```
Open `http://localhost:5000` in your browser. Express serves both the built React app (`client/dist`) and the `/api` routes on one port.

*(Note: Copy `server/.env.example` to `server/.env` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET` for admin authentication when running locally or in mock mode.)*

---

## Environment Variables

Copy `server/.env.example` into `server/.env` when configuring your database, admin credentials, or production keys. Below are the environment variable **names** used in the codebase (no real values are included):

| Variable Name | Purpose |
| :--- | :--- |
| `PORT` | Port number for the Express server (defaults to `5000`) |
| `NODE_ENV` | Runtime mode (`development` or `production`) |
| `MONGODB_URI` | MongoDB connection string used by `server/config/db.js` and seed scripts |
| `MONGO_URI` | Alternate database connection variable checked by `server/check_db.js` |
| `JWT_SECRET` | Secret key used to sign and verify Admin JWT tokens |
| `FRONTEND_URL` | Allowed CORS origin URL for the frontend |
| `ADMIN_EMAIL` | Admin login / seed email address (`authController.js`, `seed_admin.js`) |
| `ADMIN_PASSWORD` | Admin login / seed password (`authController.js`, `seed_admin.js`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud name for persistent image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key (`server/config/cloudinary.js`) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (`server/config/cloudinary.js`) |
| `EMAIL_USER` | Default email account for lead notifications when SMTP host is omitted |
| `EMAIL_PASS` | App password or credential for `EMAIL_USER` |
| `SMTP_HOST` | Optional custom SMTP server host for email inquiry notifications |
| `SMTP_PORT` | Optional SMTP port (defaults to `587`) |
| `SMTP_SECURE` | Set `true` for TLS on SMTP port `465` |
| `SMTP_USER` | Custom SMTP authentication username (falls back to `EMAIL_USER`) |
| `SMTP_PASS` | Custom SMTP authentication password (falls back to `EMAIL_PASS`) |
| `SMTP_FROM` | Sender address used on notification emails |
| `NOTIFY_EMAIL` | Recipient email receiving new Contact/Quote alerts |

---

## Deployment on Render

This project is configured for single-service deployment on **Render** using `render.yaml` and the root `package.json`:

1. **Service Configuration (`render.yaml`):**
   - **Type:** `web` (`runtime: node`, `plan: free`)
   - **Build Command:** `npm run build` — runs `cd client && npm install --include=dev && npm run build` to build the React bundle into `client/dist/`
   - **Start Command:** `npm start` — runs `cd server && npm start` (`node server.js`), which starts Express and serves both `/api/*` endpoints and the static React SPA (`client/dist/index.html`)
2. **Render Environment Variables:**
   - `NODE_ENV` is set to `production` in `render.yaml`
   - `JWT_SECRET` uses `generateValue: true` so Render auto-generates a secure secret
   - `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` use `sync: false` in `render.yaml` so Render prompts you to enter them privately in the dashboard (never stored in Git)
   - Optionally add `FRONTEND_URL`, Cloudinary variables (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`), and email variables (`EMAIL_USER`, `EMAIL_PASS`) if needed
3. **Health Check:**
   - Render / uptime monitors can ping `GET /api/health`, which returns `{ "success": true, "status": "ok", ... }`.
