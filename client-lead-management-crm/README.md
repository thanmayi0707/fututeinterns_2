# FUTURE_CRM_01: Client Lead Management CRM Application

A professional, high-performance Customer Relationship Management (CRM) system designed for businesses to capture, qualify, and convert website contact leads. This application features a secure **Vite + React** frontend and a robust **Node.js + Express** full-stack database engine with complete JWT authentication and security controls.

---

## 🎨 Creative Preview Features

*   **Dual Portal Workspace**: Features an active customer-facing **Public Website Contact Form** widget alongside the internal **Authorized Administrator Portal**, allowing seamless direct testing of lead propagation.
*   **Anti-Spam Shield Protection**: Integrates a dynamic Math challenge system directly on contact inquiries to prevent bot submissions and validate input fields.
*   **Sandbox Demo Seeding**: Includes a single-click button to seed the active pipeline instantly with 6 highly realistic company leads, pre-filled with notes and statuses, so you can explore the analytics dashboards immediately.
*   **Secure CSV Export**: Allows admins to securely trigger a direct spreadsheet export of full pipeline data.

---

## 🔐 Admin Portal Credentials

A default secure administrator has been automatically pre-seeded into the atomic backend database for testing purposes:

*   **Authorized Admin Email**: `admin@crm.com`
*   **Staff Secure PIN/Password**: `admin123`

---

## 🛠️ Stack Architecture

*   **Frontend**: React (v19), Tailwind CSS, Lucide Icons, Recharts (Analytical Graphs)
*   **Backend Server**: Node.js, Express.js (v4), Tsx (TypeScript Execution)
*   **Database Schema**: Atomic transactional JSON file-based database controller (bypasses risky local native compilation flags while guaranteeing full query speed and persistent storage).
*   **Security Core**: JWT Token authorization headers, bcryptjs password hashing, server-side environment variables.

---

## 📂 Project Directory Layout

```text
CRM_APP/
├── data/                       # Persistent Database Files
│   └── crm_db.json             # Core Database Records (Admins, Leads, Logs)
├── server/                     # Full-Stack Backend Modules
│   └── db.ts                   # Atomic DB Sync & Encryption Controller
├── src/                        # Full-Stack Frontend Modules
│   ├── components/             # Reusable UI Custom Components
│   │   ├── AdminLogin.tsx      # Secure Login Gateway
│   │   ├── ContactForm.tsx     # Customer Lead Capture Form
│   │   ├── DashboardStats.tsx  # Dynamic KPI Counters
│   │   ├── LeadCharts.tsx      # Recharts Analytics Graphs
│   │   ├── LeadModal.tsx       # Detail Communication & Notes Drawer
│   │   └── LeadTable.tsx       # Searchable & Filterable Leads Index
│   ├── App.tsx                 # Master CRM Client Workspace Shell
│   ├── index.css               # Tailwind CSS Styles
│   ├── main.tsx                # Frontend Entry Point
│   └── types.ts                # Rigorous Shared Typings File
├── .env.example                # Sample Environment Parameters File
├── metadata.json               # AI Studio Application Configuration
├── package.json                # Project Script Commands and Manifest
├── server.ts                   # Core Express API Routes & Vite Server Entry
├── tsconfig.json               # TypeScript Compiler Policies
└── vite.config.ts              # Vite Asset Builder Configurations
```

---

## 💼 Core Database Schemas

### 1. Lead Record Schema (`Lead` Interface)
```typescript
interface Lead {
  id: string;               // Auto-generated 9-character key
  name: string;             // Client contact full name
  email: string;            // Validated communication address
  phone: string;            // Contact number (optional)
  companyName: string;      // Enterprise name (optional)
  leadSource: string;       // e.g., 'Website Contact Form', 'Referral', 'Referral Interface'
  status: LeadStatus;       // 'New' | 'Contacted' | 'Interested' | 'Follow-up' | 'Converted' | 'Closed'
  notes: Note[];            // Historic activity log notes array
  followUpDate: string;     // ISO Date string YYYY-MM-DD (or null)
  createdAt: string;        // Record creation ISO Timestamp
}
```

### 2. Follow-Up Action Schema (`Note` Interface)
```typescript
interface Note {
  id: string;               // Unique note key
  content: string;          // Action details text description
  createdBy: string;        // Logged staff or system author
  createdAt: string;        // Log creation ISO Timestamp
}
```

---

## ⚙️ Quick Installation and Setup Guide

### 1. Copy Environment Configuration
Initialize your environment variables configuration checklist:
```bash
cp .env.example .env
```

### 2. Install Project Dependencies
Run npm install to populate all modules:
```bash
npm install
```

### 3. Launch Development Server
Starts the Express server on local port **3000** with integrated Vite middleware:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser to view.

### 4. Direct Production Compiles
Compiles the modular frontend to optimized static assets and packs the server core with `esbuild`:
```bash
npm run build
npm start
```

---

## 🚀 Deployment Instructions

### A. Cloud Run Container Deployment
Since the application operates a custom full-stack backend running on port 3000 matching `0.0.0.0`, it compiles natively to standard Docker container engines and uploads securely to Cloud Run.

### B. Heroku / Railway / Render Full-Stack Dev Deployment
Ensure your target platform sets `NODE_ENV=production` inside variables and triggers the standard starting script:
1.  Define environment variables:
    *   `JWT_SECRET`: (Secure random hash string)
2.  Install command: `npm install`
3.  Build script: `npm run build`
4.  Start command: `npm start`
