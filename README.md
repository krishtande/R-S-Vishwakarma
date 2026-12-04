# R. S. Vishwakarma & Company · Showcase & Admin Portal

<p align="center">
  <img src="client/public/favicon.svg" width="112" height="112" alt="R. S. Vishwakarma & Company Monogram" />
</p>

<p align="center">
  <strong>Full-Stack Bespoke Woodwork, Modular Interiors, Turnkey Construction Website & Secure Admin CMS</strong><br>
  React 19 · Vite 8 · Tailwind CSS v4 · Express 5 · MongoDB · Google OAuth 2.0
</p>

<p align="center">
  <a href="https://r-s-vishwakarma.onrender.com"><strong>Live Website</strong></a> •
  <a href="#screenshots">Screenshots</a> •
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#folder-structure">Structure</a> •
  <a href="#run-locally">Run Locally</a> •
  <a href="#environment-variables">Environment Variables</a> •
  <a href="#deployment-on-render">Render Deploy</a> •
  <a href="LICENSE">Apache 2.0 License</a>
</p>

---

## Live Website

- **Production Deployment (Render):** https://r-s-vishwakarma.onrender.com
- **Health Check Endpoint:** https://r-s-vishwakarma.onrender.com/api/health

> **Render Free-Tier Cold Start Note:** On Render's free web service tier, the server sleeps after inactivity, so the first request may take **30–60 seconds** to wake up. Once active, Express serves both the compiled React SPA (`client/dist`) and all `/api/*` routes from a single origin. When running locally without MongoDB, the backend automatically uses built-in fallback stores (`server/utils/`) so public pages and forms continue working cleanly.

---

## Features

### Public Website & Bilingual UX (`EN` / `हिं`)
- **Home Showcase (`/`)**:
  - Parallax hero banner, experience highlights, and direct CTA controls
  - 11+ turnkey construction and woodworking service categories
  - Featured furniture products & completed projects hydrated from the backend API with fallback data
  - 8-step workflow timeline, draggable **Before & After** transformation slider, **Furniture by Material** explorer, **Finish Collection**, and **Material Comparison** matrix
  - Partner brands strip, client testimonial slider (`Swiper`), team showcase, and FAQ accordion
- **Company, Portfolio & Content Pages**:
  - **About (`/about`)**: Heritage since 2005, workshop showcase, mission pillars, and team cards
  - **Services (`/services`)**: Specialized trade cards linking directly to pre-selected quote inquiries
  - **Products (`/products`)**: Live search bar, category filters, price range filtering, Quick View modal, and WhatsApp/Quote links
  - **Projects (`/projects`) & Gallery (`/gallery`)**: Category filtering (`Residential`, `Commercial`, `Office`, `Hotels`, `Luxury Villas`), material filtering, and image lightboxes
  - **Blog & Articles (`/blogs`, `/blogs/:id`)**: Markdown editorial articles with `remark-gfm`, view counters, and sharing
  - **Quote (`/quote`) & Contact (`/contact`)**: Interactive validation, direct inquiry submission (`POST /api/messages`), Chandkheda office & Zundal workshop addresses, and embedded maps
  - **Legal & Fallback (`/privacy`, `/terms`, `*`)**: Privacy Policy, Terms of Service, and custom 404 screen
- **Light / Dark Theme & Language Switch**: Persistent Light/Dark theme (`ThemeContext`) and full English / Hindi localization (`LanguageContext`).
- **SEO & Performance**: Route-level titles/meta/Open Graph tags (`SeoManager.jsx`), `HomeAndConstructionBusiness` JSON-LD, dynamic `sitemap.xml` & `robots.txt` (`seoRoutes.js`), route code-splitting (`React.lazy`), lazy-loaded responsive images, desktop floating CTAs, and a mobile bottom action bar.

### Admin Portal (`/admin`)
- **Authentication & Access Control**:
  - Email/Username + `bcryptjs` hashed password sign-in (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` / `ADMIN_PASSWORD`) with **Google OAuth 2.0** (`Google Identity Services`, verified server-side via `google-auth-library` and restricted strictly to `ADMIN_EMAILS`)
  - Signed `HttpOnly` JWT session cookies, rate limiting (`express-rate-limit`), and email OTP password reset flow
  - Dedicated **Security & Admins (`/admin/security`)** page for managing multi-admin credentials
- **Dashboard & Content Management**:
  - Analytics overview (`/admin/dashboard`) with catalog metrics and 7-day lead trend chart (`Recharts`)
  - Full CRUD views for Services, Products, Categories, Projects, Gallery, Transformations, Testimonials, Employees, Blogs, and Customer Inquiries (with optional Cloudinary upload + local `server/uploads/` fallback)

---

## Screenshots

> **Privacy Note:** Real phone numbers, WhatsApp contacts, email addresses, passwords, and private inquiry details are blurred or omitted in all screenshots.

### Home Showcase (Light & Dark Mode)

| Page | Desktop (`1440×900`) | Mobile (`390×844`) | Caption |
| --- | :---: | :---: | --- |
| **Home (Light)** | <img src="docs/screenshots/home-desktop.png" alt="Home page desktop light mode" width="380" /> | <img src="docs/screenshots/home-mobile.png" alt="Home page mobile light mode" width="130" /> | Full landing experience featuring hero, services, heritage story, product showcase, Before/After slider, finishes, testimonials, FAQ, and masked footer. |
| **Home (Dark)** | <img src="docs/screenshots/home-dark-desktop.png" alt="Home page desktop dark mode" width="380" /> | <img src="docs/screenshots/home-dark-mobile.png" alt="Home page mobile dark mode" width="130" /> | Coordinated espresso dark-mode palette across hero, interactive sections, finish explorer, testimonials, and mobile navigation bar. |

### Company Heritage, Services & Product Catalog

| Page | Desktop (`1440×900`) | Mobile (`390×844`) | Caption |
| --- | :---: | :---: | --- |
| **About Us** | <img src="docs/screenshots/about-desktop.png" alt="About page desktop view" width="380" /> | <img src="docs/screenshots/about-mobile.png" alt="About page mobile view" width="130" /> | Company legacy since 2005, experience metrics, mission pillars, Zundal workshop preview, and leadership profiles. |
| **Services** | <img src="docs/screenshots/services-desktop.png" alt="Services page desktop view" width="380" /> | <img src="docs/screenshots/services-mobile.png" alt="Services page mobile view" width="130" /> | Turnkey woodwork, interior design, civil construction, electrical, POP, painting, plumbing, fabrication, glass, curtain, and HVAC cards. |
| **Products** | <img src="docs/screenshots/products-desktop.png" alt="Products page desktop view" width="380" /> | <img src="docs/screenshots/products-mobile.png" alt="Products page mobile view" width="130" /> | Searchable and filterable furniture collection with pricing tiers, WhatsApp inquiry, and direct quote routing. |

### Portfolio Projects, Gallery & Editorial Blog

| Page | Desktop (`1440×900`) | Mobile (`390×844`) | Caption |
| --- | :---: | :---: | --- |
| **Projects** | <img src="docs/screenshots/projects-desktop.png" alt="Projects page desktop view" width="380" /> | <img src="docs/screenshots/projects-mobile.png" alt="Projects page mobile view" width="130" /> | Completed residential villas, corporate offices, retail spaces, and hospitality woodworking projects with category filters. |
| **Gallery** | <img src="docs/screenshots/gallery-desktop.png" alt="Gallery page desktop view" width="380" /> | <img src="docs/screenshots/gallery-mobile.png" alt="Gallery page mobile view" width="130" /> | Filterable showcase grid highlighting finished custom interiors and bespoke carpentry installations. |
| **Blog & News** | <img src="docs/screenshots/blogs-desktop.png" alt="Blog page desktop view" width="380" /> | <img src="docs/screenshots/blogs-mobile.png" alt="Blog page mobile view" width="130" /> | Editorial articles on hardwood selection, modular kitchen craft, and interior material engineering. |

### Quote Request & Contact

| Page | Desktop (`1440×900`) | Mobile (`390×844`) | Caption |
| --- | :---: | :---: | --- |
| **Request a Quote** | <img src="docs/screenshots/quote-desktop.png" alt="Quote page desktop view" width="380" /> | <img src="docs/screenshots/quote-mobile.png" alt="Quote page mobile view" width="130" /> | Guided estimate request form with service selector, input validation, and company craftsmanship highlights. |
| **Contact Us** | <img src="docs/screenshots/contact-desktop.png" alt="Contact page desktop view" width="380" /> | <img src="docs/screenshots/contact-mobile.png" alt="Contact page mobile view" width="130" /> | Chandkheda office & Zundal workshop details, working hours, inquiry form, and privacy-blurred contact cards. |

### Admin Authentication & Dashboard (`/admin`)

| Page | Desktop (`1440×900`) | Mobile (`390×844`) | Caption |
| --- | :---: | :---: | --- |
| **Admin Login** | <img src="docs/screenshots/admin-login-desktop.png" alt="Admin login desktop view" width="380" /> | <img src="docs/screenshots/admin-login-mobile.png" alt="Admin login mobile view" width="130" /> | Branded authentication card supporting email/password login, password visibility toggle, OTP reset, and Google Sign-In. |
| **Admin Dashboard** | <img src="docs/screenshots/admin-dashboard-desktop.png" alt="Admin dashboard desktop view" width="380" /> | <img src="docs/screenshots/admin-dashboard-mobile.png" alt="Admin dashboard mobile view" width="130" /> | Authenticated CMS overview displaying catalog counts, 7-day inquiries trend chart, and sidebar CRUD modules with blurred header identity. |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM 7, Framer Motion, Swiper, Recharts, Lucide React, React Hot Toast, React Markdown (`remark-gfm`), `oxlint` |
| **Backend (`server/`)** | Node.js (ES Modules), Express 5, MongoDB + Mongoose 9, JSON Fallback Stores (`server/utils/`) |
| **Auth & Security** | `jsonwebtoken` (`HttpOnly` cookies), `bcryptjs`, `google-auth-library` (OAuth 2.0 ID token verification), `helmet`, `cors`, `compression`, `express-rate-limit` |
| **Media & Email** | `multer`, `cloudinary`, `nodemailer` (contact notifications & OTP password reset) |
| **Hosting & SEO** | Render (`render.yaml`), dynamic XML sitemap & robots routes (`seoRoutes.js`), `HomeAndConstructionBusiness` JSON-LD |

---

## Folder Structure

```text
R.S. Vishwakarma & Company/
├── LICENSE                       # Apache License 2.0
├── README.md                     # Project overview, screenshots, setup & deploy docs
├── package.json                  # Root build and start scripts (used by Render)
├── render.yaml                   # Render Web Service deployment blueprint
├── docs/
│   └── screenshots/              # Desktop & mobile screenshots embedded in README
├── client/                       # React + Vite frontend
│   ├── .env.example              # Frontend OAuth & optional API URL template
│   ├── index.html                # Base metadata, fonts, favicon & JSON-LD schema
│   ├── package.json
│   ├── vite.config.js            # Dev proxy (/api, /uploads -> port 5000) & bundle chunks
│   ├── public/                   # SVG favicon, robots.txt, sitemap.xml
│   └── src/
│       ├── App.jsx               # Public & lazy-loaded Admin routes
│       ├── index.css             # Tailwind v4 design tokens & typography
│       ├── config/               # contactConfig.js (centralized addresses & contact rules)
│       ├── context/              # ThemeContext (Light/Dark) & LanguageContext (EN/HI)
│       ├── data/                 # servicesData.js, reviewsData.js, teamData.js
│       ├── locales/              # en.js & hi.js translations
│       ├── components/
│       │   ├── admin/            # AdminLayout sidebar, header & session verification
│       │   ├── auth/             # GoogleSignInButton & PasswordStrengthMeter
│       │   ├── home/             # Hero, Services, Timeline, BeforeAfter, Finishes & FAQ
│       │   ├── layout/           # Navbar & Footer
│       │   ├── seo/              # SeoManager dynamic route titles & OG metadata
│       │   └── ui/               # Modals, loaders, theme/lang toggles & mobile bars
│       └── pages/
│           ├── Home.jsx, About.jsx, Services.jsx, Products.jsx, Projects.jsx
│           ├── Gallery.jsx, Blogs.jsx, BlogDetails.jsx, Contact.jsx, Quote.jsx
│           └── admin/            # AdminLogin, Dashboard, AdminSecurity & Manage* pages
└── server/                       # Express 5 + Mongoose backend
    ├── .env.example              # Server, Auth, Google OAuth, Cloudinary & SMTP template
    ├── package.json
    ├── server.js                 # Express app, middleware, API mount & SPA static serving
    ├── config/                   # db.js (MongoDB) & cloudinary.js
    ├── controllers/              # Route handlers for auth, catalog, blogs, dashboard & leads
    ├── middleware/               # JWT cookie auth guard, sanitization & Multer uploads
    ├── models/                   # Mongoose schemas (User, Product, Project, Service, etc.)
    ├── routes/                   # REST endpoints (/api/*) + dynamic SEO routes
    ├── scripts/                  # hashPassword.js helper for generating bcrypt admin hashes
    ├── utils/                    # Cookies, JWT, email helper & fallback stores
    └── uploads/                  # Local uploaded image assets
```

---

## Run Locally

### Prerequisites
- **Node.js** (`v20.19+` or `v22+` recommended for Vite 8) and **npm**
- **MongoDB** *(optional — if no database URI is reachable, Express uses fallback stores under `server/utils/`)*

### Option 1: Development Mode (Recommended while coding)

1. **Configure and start the backend server (Port `5000`):**
   ```bash
   cd server
   npm install
   # Copy server/.env.example -> server/.env and fill local values
   npm start
   ```
   *(Use `npm run dev` to run with `nodemon` auto-reload.)*

2. **Open a second terminal, install, and start the frontend (Port `5173`):**
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser. Vite proxies `/api` and `/uploads` requests directly to `http://localhost:5000`.

### Option 2: Single-Port Production Build (Local Preview)

Run from the root repository folder:
```bash
npm run build
npm start
```
Open `http://localhost:5000` in your browser. Express serves both the built React bundle (`client/dist/`) and the `/api` backend on port `5000`.

To generate a bcrypt password hash for `ADMIN_PASSWORD_HASH`:
```bash
cd server
npm run hash-password -- "<your-strong-password>"
```

---

## Environment Variables

Copy [`server/.env.example`](server/.env.example) to `server/.env` and [`client/.env.example`](client/.env.example) to `client/.env` when configuring credentials (never commit real `.env` files).

### Server (`server/.env`)

| Variable Name | Purpose |
| :--- | :--- |
| `PORT` | Express server port (defaults to `5000`) |
| `NODE_ENV` | Runtime environment (`development` or `production`) |
| `FRONTEND_URL` | Comma-separated allowed CORS origins (e.g. `http://localhost:5173,https://your-site.onrender.com`) |
| `COOKIE_SECURE`, `COOKIE_SAMESITE` | Optional auth cookie overrides (auto-configured for localhost HTTP and HTTPS proxies) |
| `MONGODB_URI`, `MONGO_URI` | MongoDB connection strings (uses built-in fallback stores if omitted) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Secret key and lifetime (`12h`) used to sign/verify Admin JWT cookies |
| `ADMIN_EMAIL`, `ADMIN_USERNAME` | Primary admin login identifier (`ADMIN_USERNAME` defaults to `admin`) |
| `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD` | Bcrypt hash (recommended) or legacy password for admin email/password login |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 credentials for server-side ID token verification |
| `ADMIN_EMAILS` | Comma-separated allowlist of Google emails permitted to access `/admin` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional Cloudinary image upload configuration (falls back to `server/uploads/`) |
| `EMAIL_USER`, `EMAIL_PASS`, `NOTIFY_EMAIL` | Optional mail credentials & notification target for Contact/Quote/OTP emails |
| `SMTP_SERVICE`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional custom SMTP transport settings |

### Client (`client/.env`)

| Variable Name | Purpose |
| :--- | :--- |
| `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID` | Public Google OAuth 2.0 Web Client ID used by the Admin Google Sign-In button |
| `VITE_API_URL` | Optional API base URL when client and server are hosted on separate domains |

---

## Deployment on Render

This project is pre-configured for single-service hosting on **Render** using [`render.yaml`](render.yaml) and root [`package.json`](package.json):

1. **Service Configuration (`render.yaml`):**
   - **Type:** `web` (`runtime: node`, `plan: free`)
   - **Build Command:** `npm run build` (installs `server` + `client` dev dependencies and outputs `client/dist/`)
   - **Start Command:** `npm start` (`npm --prefix server start`, serving both `/api/*` and the React SPA)
   - **Health Check:** `/api/health`
2. **Environment Variables on Render:**
   - `NODE_ENV=production` and auto-generated `JWT_SECRET` are defined in `render.yaml`
   - Provide `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (or `ADMIN_PASSWORD`), `FRONTEND_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_EMAILS`, and mail variables (`EMAIL_USER`, `EMAIL_PASS`, `NOTIFY_EMAIL`) privately in the Render dashboard.

---

## License

Licensed under the **Apache License, Version 2.0** — see [LICENSE](LICENSE) for full terms.
