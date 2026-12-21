# NexxFlow AI CRM — Enterprise MERN Stack Edition

Built for **GenNexx Global Private Limited** (`gennexx.com`), **NexxFlow AI CRM** is a production-ready, security-hardened **MERN Stack** (MongoDB, Express.js, React 18 + Vite + Tailwind CSS, Node.js) web application designed for global B2B clients.

---

## Key Features & Product Architecture

1. **Customers Management**
   - Full CRUD with search, filtering, and multi-project linking.
   - A single customer can own **multiple independent projects**, each tracked with its own budget/cost.

2. **Projects (No Kanban / No Task Tracking)**
   - Clean, enterprise tabular & card overview strictly focused on **Project Cost, Budget Utilization, Customer Ownership, Status, and Quotation Linking**.
   - Kanban board and Task tracking menus have been completely removed per product specification.

3. **Quotations (Streamlined Global B2B Billing)**
   - **Project Selector**: Link every quotation directly to a specific Customer **and** a specific Project.
   - **No Monthly Subscriptions / One-Time toggle** — clean, direct line-item pricing.
   - **No Quantity column** — each line item represents a deliverable/milestone with a direct **Amount / Cost**.
   - **No GST / Tax fields** — pure net total (`subtotal === total`) suitable for global, multi-jurisdiction B2B proposals.
   - Automatic server-side recalculation of totals (never trusts client-sent totals).

4. **AI Copilot (Product-Aware Context Engine)**
   - Queries live MongoDB data (real customers, projects, project costs, quotations, revenue pipelines) and answers any question about your product, pricing, customers, or pipeline.
   - Also acts as an expert knowledge assistant on **NexxFlow AI CRM** itself (features, workflows, security posture, API capabilities).
   - Ready for seamless drop-in upgrade to Google Gemini / OpenAI API via `AI_API_KEY` in `.env`, with a rich deterministic fallback engine built in so it works 100% out of the box.

5. **Enterprise Security Hardening**
   - **Authentication**: JWT Access Tokens (`15m`) + HttpOnly, Secure, SameSite=Strict Refresh Tokens (`7d`) with rotation.
   - **Password Security**: `bcryptjs` with salt rounds = 12.
   - **HTTP Hardening**: `helmet` (strict security headers), configured CORS allowlist, `express-rate-limit` (global + strict auth brute-force limiter).
   - **Injection Defense**: `express-mongo-sanitize` (NoSQL injection protection), `hpp` (HTTP Parameter Pollution defense), strict `zod` schema validation on every endpoint.
   - **Multi-Tenancy & RBAC**: Every record is scoped by `organizationId` and protected by Role-Based Access Control (`admin`, `manager`, `member`).
   - **Audit Logging**: Security-sensitive actions (login, project creation, quotation approval/deletion) are logged to an immutable `AuditLog` collection.

---

## Project Structure

```text
nexxflow-crm-mern/
├── docker-compose.yml          # One-command MongoDB + Backend + Frontend deployment
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js           # Entry point with Helmet, CORS, Rate Limit, Sanitization
│       ├── config/db.js        # MongoDB connection with retry & indexing
│       ├── models/             # User, Customer, Project, Quotation, AuditLog
│       ├── middleware/         # auth.js (JWT + RBAC), validate.js (Zod), errorHandler.js
│       ├── validators/         # Strict Zod input validation schemas
│       ├── controllers/        # auth, customer, project, quotation, dashboard, copilot
│       ├── routes/             # REST API routes (/api/v1/...)
│       ├── services/           # copilotService.js (Product + Live DB AI engine)
│       └── utils/seed.js       # Optional enterprise demo seeder
└── frontend/
    ├── .env.example
    ├── Dockerfile
    ├── nginx.conf
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx             # Protected routes & layout
        ├── index.css
        ├── api/client.js       # Axios instance with silent refresh token interceptor
        ├── context/AuthContext.jsx
        ├── components/         # Layout (Sidebar, Topbar), Modal, StatusBadge
        └── pages/              # Login, Dashboard, Customers, Projects, Quotations, AICopilot
```

---

## Quick Start (Local Development)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, and MONGO_URI in .env
npm install
npm run seed    # Optional: creates an admin user & sample global B2B records
npm run dev
```

Default seeded credentials (change immediately in production):
- **Email:** `admin@gennexx.com`
- **Password:** `NexxFlow@2026!`

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

### 3. Docker Deployment (Production)
```bash
docker compose up --build -d
```

---

## Git Deployment Checklist
1. Initialize git repository: `git init && git add . && git commit -m "Initial enterprise release: NexxFlow AI CRM"`
2. Never commit `.env` files (already excluded in `.gitignore`).
3. Set strong 64-character random strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in your hosting platform (Render, Railway, AWS ECS, DigitalOcean, VPS).
4. Set `NODE_ENV=production` and `CLIENT_URL` to your exact frontend HTTPS domain.
