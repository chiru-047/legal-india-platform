# Legal India — Complete Master Project Technical Report (VTU Major Project External / Viva Reference)

> **Purpose of this Document:** This is an exhaustive, code-verified single-source-of-truth technical report of the **Legal India** repository (`chiru-047/legal-india-platform`). Every file name, schema field, route, controller, service, algorithm, formula, prompt template, environment variable name, UI component, and known limitation below was extracted directly from the live source code as of **December 29, 2026** (post commit `c0e8def`, including uncommitted local chat/video updates). It is structured to be uploaded to any AI chat for tailored viva prep, report writing, PPT slides, or deep technical Q&A.
>
> **Security Note:** No secret values or `.env` file contents are included anywhere in this document — only variable *names* referenced by the source code.

---

## Table of Contents

1. [Document Metadata & Verified Codebase Metrics](#1-document-metadata--verified-codebase-metrics)
2. [Project Overview, Problem Statement, Motivation & Objectives](#2-project-overview-problem-statement-motivation--objectives)
3. [Project Development Phases & Git Status](#3-project-development-phases--git-status)
4. [High-Level System Architecture & Diagrams](#4-high-level-system-architecture--diagrams)
5. [Complete Technology Stack & Dependency Manifest](#5-complete-technology-stack--dependency-manifest)
6. [Repository & Directory Structure](#6-repository--directory-structure)
7. [Database Architecture — All 19 Mongoose Models](#7-database-architecture--all-19-mongoose-models)
8. [Middleware Layer & Express App Configuration](#8-middleware-layer--express-app-configuration)
9. [Complete REST API Reference — All 21 Route Files](#9-complete-rest-api-reference--all-21-route-files)
10. [Backend Controllers — All 18 Files](#10-backend-controllers--all-18-files)
11. [Backend Services, Algorithms & Mathematical Formulas — All 19 Files](#11-backend-services-algorithms--mathematical-formulas--all-19-files)
12. [AI, NLP & Prompt Engineering Subsystem (Gemini + 12 Prompts + Datasets)](#12-ai-nlp--prompt-engineering-subsystem-gemini--12-prompts--datasets)
13. [Frontend Architecture (`client/`)](#13-frontend-architecture-client)
14. [Security, Authentication, Cryptography & Auditing Architecture](#14-security-authentication-cryptography--auditing-architecture)
15. [Environment Variables, Setup, Seed Data & Utility Scripts](#15-environment-variables-setup-seed-data--utility-scripts)
16. [Honest Technical Audit: Discrepancies vs Old Docs, Mocks, Bugs & Limitations](#16-honest-technical-audit-discrepancies-vs-old-docs-mocks-bugs--limitations)
17. [End-to-End User Journeys (Citizen, Lawyer, Admin)](#17-end-to-end-user-journeys-citizen-lawyer-admin)
18. [VTU Major Project Viva Preparation Cheat Sheet & Key Q&A](#18-vtu-major-project-viva-preparation-cheat-sheet--key-qa)

---

## 1. Document Metadata & Verified Codebase Metrics

| Attribute | Value |
|---|---|
| **Project Name** | Legal India — AI-Powered Legal Assistance & Advocate Workspace Platform |
| **Git Repository** | `https://github.com/chiru-047/legal-india-platform.git` |
| **Active Branch / HEAD** | `master` at `c0e8def` (`feat: Add chat system, calendar constraints, and telegram notifications`) |
| **Local Working Tree Status** | 12 modified tracked files + 8 untracked files (includes Messages Hub, VideoConsultations, VideoCall, `ChatBox.css`, `add_sample_chats.js`, and documentation files) |
| **Author / Attribution** | Chirag S & Team (VTU / DBIT affiliation logos referenced in `client/src/components/landing/Hero.jsx`) |
| **Architecture Pattern** | Decoupled MERN Monorepo (`client/` + `server/`), MVC + Service Layer on Backend |
| **License** | MIT License (`LICENSE`) |
| **Ports (Local Dev)** | Frontend (Vite): `http://localhost:5173` / Backend (Express): `http://localhost:5000` |

### Verified Source File Counts (Live Codebase)

| Layer | Count | Notes |
|---|---|---|
| Backend Mongoose Models (`server/models/*.js`) | **19** | 18 actively used; 1 unused (`CaseUpdate.js`) |
| Backend Route Files (`server/routes/*.js`) | **21** | All mounted in `server/app.js` |
| Backend Controllers (`server/controllers/*.js`) | **18** | 3 routes (`calendar`, `hearing`, `search`) use inline route handlers |
| Backend Services (`server/services/*.js`) | **19** | Core business, AI, crypto, PDF, cron, notification logic |
| Backend Prompt Templates (`server/prompts/*.js`) | **12** | 8 JSON-output prompts, 4 Markdown-output prompts |
| Backend Middleware (`server/middleware/*.js`) | **5** | Auth, RBAC, ErrorHandler, Profile Upload, Document Upload |
| Backend Seed / Helper Scripts (`server/scripts/*.js`) | **12** | Plus `server/seed.js` and 5 root utility/scratch scripts |
| Backend Static Datasets (`server/data/*.json`) | **2** | `legal_cases.json` (10 entries), `legal_dictionary.json` (20 entries) |
| Frontend Page Files (`client/src/pages/*.jsx`) | **41** | 39 referenced in `App.jsx` routing + 2 unrouted legacy (`MyCases.jsx`, `CaseDetail.jsx`); plus 5 page CSS files |
| Frontend Components (`client/src/components/**/*.jsx`) | **65** | Includes 10 landing sections, 2 unused 3D components; plus 11 component CSS files |
| Frontend Layouts (`client/src/layouts/*.jsx`) | **5** | `MainLayout`, `AuthLayout`, `CitizenLayout`, `LawyerLayout`, `AdminLayout` |
| Frontend Contexts (`client/src/context/*.jsx`) | **3** | `AuthContext`, `NotificationContext`, `ThemeContext` |
| Frontend Custom Hooks (`client/src/hooks/*.js`) | **5** | `useApi`, `useDebounce`, `useDocumentTitle`, `useLocalStorage`, `useResponsive` |
| Frontend Constants (`client/src/constants/*.js`) | **8** | API, config, caseTypes, colors, dashboard, practiceAreas, roles, routes |
| Frontend Utilities (`client/src/utils/*.js`) | **6** | `capitalize`, `fileValidator`, `formatDate`, `generateAvatar`, `truncateText`, `validators` |
| Frontend Style Sheets (`client/src/styles/*.css`) | **6** | `index`, `theme`, `bootstrap-shim`, `global`, `components`, `dashboards` |
| Environment Variable Names | **14** | 13 backend (`server/`) + 1 frontend (`client/`) |

---

## 2. Project Overview, Problem Statement, Motivation & Objectives

### 2.1 Overview
**Legal India** is a full-stack MERN-based AI-powered legal assistance and advocate collaboration platform built to bridge the gap between ordinary Indian citizens and the judiciary. It explicitly **does not replace lawyers or courts**; instead, it simplifies legal information, organizes case documents securely, connects citizens with verified advocates, automates reminders, and provides educational AI-guided intelligence.

### 2.2 Problem Statement
Indian litigants face structural barriers:
- **Severe Information Asymmetry:** Legal jargon, court orders, and procedural rules (CPC, CrPC/BNSS, Consumer Protection Act, Evidence Act) are inaccessible to laypeople.
- **Difficulty Finding Verified Advocates:** Fragmented offline discovery with little transparency into Bar Council credentials, expertise, fees, or authentic client feedback.
- **Disorganized Documentation:** Physical evidence, notices, invoices, and orders are easily misplaced or shared insecurely over unencrypted consumer chat apps.
- **Missed Hearings & Deadlines:** Lack of centralized case timelines and automated reminders leads to missed appearances and procedural delays.

### 2.3 Core Objectives
1. Simplify legal jargon, court orders, and Indian legal procedures using **Google Gemini AI**.
2. Provide **role-based workspaces (RBAC)** for Citizens, Advocates (Lawyers), and Platform Administrators.
3. Enable **secure document vaulting** (AES-256-GCM encryption at rest, SHA-256 integrity hashing, version tracking, explicit citizen-to-lawyer sharing, revocation, password-protected ZIP downloads, and immutable audit logs).
4. Offer **transparent advocate discovery, matchmaking, appointment booking** (with smart calendar rules), and **verified post-consultation reviews**.
5. Support **collaborative communication** via a Case-based Messages Hub, **Jitsi Video Consultations**, Lawyer Notes, Hearing Updates, Tasks, Document Requests, and **multi-channel alerts** (In-App, Email, Telegram, WhatsApp).

### 2.4 Core Project Boundaries (from `AGENTS.md`)
- Strict separation of `client/` and `server/` dependencies and configuration.
- MVC architecture on the backend (extended with a dedicated `services/` and `prompts/` layer).
- Plain React state + Context API (no Redux/Zustand).

---

## 3. Project Development Phases & Git Status

From `README.md`, `CHANGELOG.md`, and recent commits:

- **Phase 1:** Project Initialization & Setup (MERN base structure, Express + Vite).
- **Phase 1.5:** Foundation Enhancement & Design System (component library, constants, hooks, contexts, utilities, layouts, error boundary, router).
- **Phase 2:** Authentication & RBAC (JWT, bcrypt, User schema, profile uploads, `AuthContext`).
- **Phase 3:** Lawyer Discovery & Advocate Management (public search/filter directory, forced onboarding).
- **Phase 4:** Citizen Dashboard & Case Workspace (Cases, Documents, Multer uploads, Sidebar UI).
- **Phase 5:** AI Legal Assistant (Google Gemini integration, prompt engineering, chat UI, document explainer).
- **Phase 6:** AI Matter Intelligence (context-aware AI, `matterSummary`, `evidenceAnalysis`, `AIInsightsPanel`, `MatterTimeline`, renamed "Cases" to "Legal Matters" in UI).
- **Phase 7:** AI Court Order Intelligence (PDF upload pipeline, parallel structured Gemini prompting, `pdfkit` PDF summary export, `CourtOrderViewer`).
- **Phase 8:** Smart Legal Guidance & Lawyer Recommendation (Readiness Assessment, Evidence Completeness, Legal Roadmap, Completeness/Health Score, Lawyer Matchmaking algorithm).
- **Phase 9:** Lawyer Workspace & Collaboration System (CRM dashboard, Client Directory, Client Workspace, Matter Notes, Hearing Updates, Professional Profile).
- **Phase 10:** Consultation & Appointment Management (booking, state machine, modes, rescheduling, timeline integration).
- **Phase 11:** Reviews, Verification & Admin Portal (Admin analytics with Recharts, lawyer verification, review moderation, verified reviews restricted to completed appointments).
- **Post-Phase 11 Enhancements (Commits `a161240`, `c0e8def` & local changes):**
  - Encrypted Document Vault (AES-256-GCM + SHA-256), `DocumentShare`, `AuditLog`, password-protected ZIP download.
  - Intelligence Layer: TF-IDF Cosine Similarity precedent matching, Legal Dictionary, Ask Documents, Ask Court Order, Compare Documents (backend + unmounted panel).
  - Case Workflow Engine (status transitions, deterministic priority score, checklist, PDF case export).
  - Tasks, Document Requests, Case Health scoring, Global Search, Calendar aggregation & smart booking constraints.
  - Autonomous `node-cron` Reminder Engine + Multi-Channel Notifications (Email via Nodemailer, WhatsApp via Twilio, Telegram Bot API mirror).
  - Email 2FA OTP on login.
  - Direct Messaging (`Message`, `ChatBox`, `Messages` Hub with contact list & polling).
  - Embedded Video Consultations via Jitsi (`@jitsi/react-sdk`, `VideoConsultations`, `VideoCall`).

### Recent Git History
- `4af760b` — Initial commit of Legal India project
- `a161240` — Implement UI fixes, document viewer, and mock data for action center
- `c0e8def` — `feat: Add chat system, calendar constraints, and telegram notifications` (HEAD / `origin/master`)

---

## 4. High-Level System Architecture & Diagrams

### 4.1 System Architecture Flowchart

```mermaid
flowchart TB
    subgraph Client ["Frontend (React 19 + Vite 8 + Custom CSS)"]
        UI["41 Page JSX Files / 65 Components"]
        CTX["Contexts: Auth, Notification, Theme"]
        API["Axios Instance (client/src/services/api.js)"]
        JITSI["JitsiMeeting SDK (jitsi.riot.im)"]
        UI --> CTX
        UI --> API
        UI --> JITSI
    end

    subgraph Server ["Backend (Node.js + Express 5 — Port 5000)"]
        MW["Middleware: Helmet, CORS, RateLimit, Morgan, JWT Auth, RBAC, Multer"]
        RT["21 Route Modules (/api/*)"]
        CT["18 Controllers"]
        SV["19 Services (AI, Crypto, PDF, Cron, Similarity, Workflow, Health)"]
        PR["12 Gemini Prompt Templates"]
        CRON["node-cron Reminder Engine (Hourly 0 * * * *)"]
        FS["Local Filesystem (/uploads/documents, /uploads/profiles)"]

        MW --> RT --> CT --> SV
        SV --> PR
        CRON --> SV
        SV --> FS
    end

    subgraph External ["Database & External Services"]
        DB[("MongoDB via Mongoose 9 (19 Models)")]
        DATA["Static JSON (legal_cases.json, legal_dictionary.json)"]
        GEM["Google Gemini API (@google/generative-ai)"]
        SMTP["SMTP Email (Nodemailer)"]
        TG["Telegram Bot API (via axios)"]
        WA["WhatsApp API (Twilio)"]
    end

    API -->|"REST JSON / FormData / Blobs + Bearer JWT"| MW
    SV --> DB
    SV --> DATA
    SV --> GEM
    SV --> SMTP
    SV --> TG
    SV --> WA
```

### 4.2 Authentication + 2FA Login Sequence

```mermaid
sequenceDiagram
    actor User
    participant FE as React Client (Login.jsx)
    participant API as Express (/api/auth)
    participant DB as MongoDB (User)
    participant COM as communicationService

    User->>FE: Submit email + password
    FE->>API: POST /api/auth/login
    API->>DB: Find User by email & comparePassword (bcrypt)
    API->>DB: Save plaintext 6-digit otp + otpExpires (+10 min)
    API->>COM: sendEmail(OTP) [+ Telegram mirror if telegramChatId set]
    API-->>FE: 200 { requires2FA: true, userId, email }
    User->>FE: Enter 6-digit OTP
    FE->>API: POST /api/auth/verify-otp { userId, otp }
    API->>DB: Verify OTP & expiry, clear otp/otpExpires
    API-->>FE: 200 { token (7d JWT), user }
    FE->>FE: Store token in localStorage & update AuthContext
```

### 4.3 Encrypted Document Upload & Lawyer Secure Download Sequence

```mermaid
sequenceDiagram
    actor Citizen
    actor Lawyer
    participant BE as Express Backend
    participant SEC as documentSecurityService
    participant DISK as /uploads/documents
    participant DB as MongoDB (Document, DocumentShare, AuditLog)

    Citizen->>BE: POST /api/documents (PDF/image)
    BE->>SEC: generateFileHash(tempPath) -> SHA-256 hex
    BE->>SEC: encryptFile(tempPath, tempPath.enc) -> AES-256-GCM (iv, authTag)
    BE->>DISK: Delete plaintext temp file, keep .enc
    BE->>DB: Save Document (filePath, fileHash, encryptionIV, encryptionAuthTag) + AuditLog(UPLOAD)

    Citizen->>BE: POST /api/secure-documents/:id/share { lawyerId }
    BE->>DB: Create/reactivate DocumentShare(Active) + AuditLog(SHARE) + Notifications

    Lawyer->>BE: GET /api/secure-documents/:id/secure-download
    BE->>DB: verifyAccess (Active share & assignedLawyer)
    BE->>DB: AuditLog(DOWNLOAD) + update lastViewedAt + Notification(DOCUMENT_VIEWED)
    BE->>SEC: decryptFile(.enc -> .tmp.decrypted) & verify SHA-256 hash
    alt ?action=view
        BE-->>Lawyer: Stream decrypted file inline
    else download
        BE-->>Lawyer: Stream zip20 encrypted ZIP (password: FIRST4_ALPHA_NAME + DDMMYYYY)
    end
    BE->>DISK: Delete .tmp.decrypted
```

### 4.4 Case Lifecycle State Machine (`caseWorkflowService.js`)

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Filed
    Draft --> Closed
    Filed --> Under_Review
    Filed --> Hearing_Scheduled
    Filed --> Closed
    Under_Review --> Hearing_Scheduled
    Under_Review --> Closed
    Hearing_Scheduled --> Hearing_Completed
    Hearing_Scheduled --> Closed
    Hearing_Completed --> Hearing_Scheduled
    Hearing_Completed --> Order_Awaited
    Hearing_Completed --> Order_Issued
    Hearing_Completed --> Closed
    Order_Awaited --> Order_Issued
    Order_Awaited --> Closed
    Order_Issued --> Closed
    Closed --> [*]
```

*(Note: `caseWorkflowService.js` also lists `'Adjourned'` and `'Cancelled'` as outgoing targets from `Hearing Scheduled`, though those two strings are not in `Case.status` enum — see Section 16.)*

---

## 5. Complete Technology Stack & Dependency Manifest

### 5.1 Backend (`server/package.json`) — CommonJS (`"type": "commonjs"`)

| Package | Version | Purpose |
|---|---|---|
| `express` | `^5.2.1` | REST API HTTP framework |
| `mongoose` | `^9.9.1` | MongoDB ODM (schemas, validation, hooks, aggregation) |
| `@google/generative-ai` | `^0.24.1` | Google Gemini AI SDK (chat, Vision OCR, JSON generation) |
| `jsonwebtoken` | `^9.0.3` | Stateless JWT signing & verification (7-day expiry) |
| `bcryptjs` | `^3.0.3` | Password hashing (salt rounds: 10) |
| `helmet` | `^8.3.0` | HTTP security headers (`crossOriginResourcePolicy: false`) |
| `cors` | `^2.8.6` | Cross-Origin Resource Sharing |
| `express-rate-limit` | `^8.6.2` | IP-based API rate limiting |
| `express-validator` | `^7.3.2` | Request payload validation (`register`, `login`) |
| `express-mongo-sanitize` | `^2.2.0` | Installed, **commented out** (Express 5 incompatibility) |
| `xss-clean` | `^0.1.4` | Installed, **commented out** (Express 5 incompatibility) |
| `morgan` | `^1.11.0` | HTTP request logging (`'dev'` format) |
| `dotenv` | `^17.4.2` | `.env` loader |
| `multer` | `^2.2.0` | Multipart file upload handling (diskStorage, 50MB cap) |
| `pdf-parse` | `^2.4.5` | PDF text extraction (`PDFParse` v2 API) |
| `pdfkit` | `^0.19.1` | Programmatic PDF generation (Court Order summary & Case export) |
| `archiver` | `^7.0.1` | Streaming ZIP archive builder |
| `archiver-zip-encrypted` | `^2.0.0` | Password-protected ZIP (`zip20` / ZipCrypto) |
| `node-cron` | `^4.6.0` | Scheduled hourly reminder engine |
| `nodemailer` | `^10.0.9` | SMTP email transport |
| `twilio` | `^6.1.1` | WhatsApp notifications via Twilio API |
| *`axios`* | *(undeclared!)* | Used in `communicationService.js` for Telegram Bot API (works only via hoisting/nested install unless added to `server/package.json`) |
| `nodemon` *(dev)* | `^3.1.14` | Auto-reload dev server (`npm run dev`) |
| `eslint` *(dev)* | `^10.8.0` | Linting |

Scripts: `npm start` (`node server.js`), `npm run dev` (`nodemon server.js`), `npm test` (placeholder echo).

### 5.2 Frontend (`client/package.json`) — ES Modules (`"type": "module"`)

| Package | Version | Purpose |
|---|---|---|
| `react` / `react-dom` | `^19.2.8` | UI library (StrictMode, Lazy/Suspense) |
| `vite` *(dev)* | `^8.2.0` | Dev server & bundler (`@vitejs/plugin-react ^6.0.4`) |
| `react-router-dom` | `^7.18.2` | Declarative client-side routing (`BrowserRouter`, `Outlet`, `Navigate`) |
| `axios` | `^1.19.0` | HTTP client with JWT request & unwrap response interceptors |
| `@jitsi/react-sdk` | `^1.4.4` | Embedded video consultation rooms (`domain="jitsi.riot.im"`) |
| `framer-motion` | `^13.0.0` | Scroll/entrance animations in Navbar & Landing sections |
| `recharts` | `^3.10.1` | Admin dashboard donut `PieChart` (matters by status) |
| `react-markdown` | `^10.1.0` | Renders AI Markdown responses safely |
| `react-hook-form` | `^7.84.0` | Form state & validation across 11 pages/components |
| `react-hot-toast` | `^2.6.0` | Toast notifications (`NotificationContext`) |
| `lucide-react` | `^1.29.0` | Crisp SVG icon library |
| `classnames` | `^2.5.1` | Conditional CSS class joining |
| `three` / `@react-three/fiber` / `@react-three/drei` | `^0.185.1` / `^9.7.0` / `^10.7.8` | 3D Logo scene (currently **unmounted/unused** in active routes) |
| `react-is` | `^19.2.8` | React element type inspection (Recharts peer dep) |
| `oxlint` *(dev)* | `^1.75.0` | Fast JS/JSX linter |

**Important CSS/UI Note:** The project does **NOT** use Tailwind CSS and does **NOT** install or load Bootstrap CSS/JS or Bootstrap Icons (`bootstrap-icons`). Styling uses custom CSS variables (`theme.css`), a hand-rolled lightweight `bootstrap-shim.css`, `global.css`, `components.css`, `dashboards.css`, and page/component stylesheets.

---

## 6. Repository & Directory Structure

```text
major project final/
├── .env.example                    # Template for client & server env var names
├── AGENTS.md                       # Project guidelines & boundaries
├── README.md / CHANGELOG.md / FINAL_SUMMARY.md / PROJECT_FEATURES.md
├── LICENSE                         # MIT License
├── docs/                           # Planning docs (APIEndpoints, DatabaseDesign, FeatureRoadmap, etc.)
├── client/                         # React + Vite Frontend
│   ├── index.html                  # Title: "Legal India - AI Legal Assistant"
│   ├── package.json / vite.config.js / .oxlintrc.json
│   ├── public/                     # Static assets (favicon, logos)
│   └── src/
│       ├── main.jsx                # StrictMode + ErrorBoundary + styles/index.css
│       ├── App.jsx                 # Providers, FloatingChatbot, Suspense, 35 lazy-loaded pages
│       ├── components/             # 65 JSX components + 11 CSS files (+ landing/ + 3d/)
│       ├── constants/              # 8 config/enum files
│       ├── context/                # AuthContext, NotificationContext, ThemeContext
│       ├── hooks/                  # 5 custom hooks
│       ├── layouts/                # 5 layout shells
│       ├── pages/                  # 41 JSX pages + 5 CSS files (39 routed, 2 legacy unrouted)
│       ├── services/api.js         # Axios instance + interceptors
│       ├── styles/                 # 6 global/theme/shim CSS files
│       └── utils/                  # 6 helper modules
└── server/                         # Node.js + Express 5 Backend
    ├── server.js                   # dotenv -> connectDB -> app.listen(0.0.0.0:PORT) -> reminderEngine.start()
    ├── app.js                      # Express middleware stack, static /uploads, 21 mounted routes, errorHandler
    ├── package.json
    ├── config/db.js                # Mongoose connection (warns & skips if MONGO_URI absent)
    ├── controllers/                # 18 controller files
    ├── data/                       # legal_cases.json (10), legal_dictionary.json (20)
    ├── middleware/                 # 5 middleware files
    ├── models/                     # 19 Mongoose schema files
    ├── prompts/                    # 12 Gemini prompt builders
    ├── routes/                     # 21 Express router files
    ├── services/                   # 19 business/AI/crypto/PDF/notification/cron services
    ├── scripts/                    # 12 seed/demo/test helper scripts
    ├── seed.js                     # Full DB wipe + demo seed script
    └── uploads/                    # Local storage (documents/ & profiles/)
```

---

## 7. Database Architecture — All 19 Mongoose Models

> **Global Schema Facts:** All 19 models enable `{ timestamps: true }` (`createdAt`, `updatedAt`). None define `statics` or `virtuals`. Only `User.js` defines a `pre('save')` hook and instance method (`comparePassword`). Only `Review.js` defines a compound unique index.

### 7.1 `User` (`server/models/User.js`)
Unified user model for Citizens, Lawyers, and Admins (all lawyer/citizen fields are **flat top-level fields**, NOT nested under `lawyerProfile`!).
- **Core Auth:** `fullName` (String, required, trim), `email` (String, required, unique, lowercase, trim), `password` (String, required), `role` (String, enum `['citizen', 'lawyer', 'admin']`, default `'citizen'`), `phone` (String, default `''`), `profilePicture` (String, default `''`), `isVerified` (Boolean, default `false`), `otp` (String), `otpExpires` (Date), `telegramChatId` (String, default `''`).
- **Citizen Fields:** `address` (String, default `''`), `dateOfBirth` (Date — also used by lawyers for ZIP encryption password!), `savedLawyers` (`[ObjectId]` ref `User`), `dashboardPreferences` (Object, default `{ showHearings: true, showDeadlines: true, showTasks: true, showHealth: true, showNotifications: true }`).
- **Lawyer Fields:** `barCouncilNumber` (String, default `''`), `yearsOfExperience` (Number, default `0`), `state` (String, default `''`), `city` (String, default `''`), `officeAddress` (String, default `''`), `languages` (`[String]`, default `[]`), `practiceAreas` (`[String]`, enum of 12 Indian law areas: `Consumer Law`, `Civil Law`, `Criminal Law`, `Family Law`, `Property Law`, `Cyber Law`, `Corporate Law`, `Labour Law`, `Tax Law`, `Motor Accident Claims`, `Constitutional Law`, `Other`), `consultationFee` (Number, default `0`), `verificationStatus` (String, enum `['Pending', 'Approved', 'Rejected', 'Suspended']`, default `'Pending'`), `biography` (String, default `''`), `education` (String, default `''`), `availabilityStatus` (Boolean, default `true`), `isProfileComplete` (Boolean, default `false`).
- **Hook:** `pre('save')` hashes `password` using `bcryptjs` (`genSalt(10)` + `hash`) only if `this.isModified('password')` (async hook, no `next`).
- **Method:** `comparePassword(candidatePassword)` -> `bcrypt.compare`.

### 7.2 `Case` (`server/models/Case.js`) — "Legal Matter"
- `title` (String, required, trim), `description` (String, required), `caseType` (String, required)
- `status` (String, enum `['Draft', 'Filed', 'Under Review', 'Hearing Scheduled', 'Hearing Completed', 'Order Awaited', 'Order Issued', 'Closed']`, default `'Draft'`)
- `priority` (String, enum `['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']`, default `'MEDIUM'`), `priorityScore` (Number, default `0`), `priorityReasons` (`[String]`)
- `filingDate` (Date), `hearingDate` (Date), `courtName` (String, trim), `city` (String, trim)
- `assignedLawyer` (ObjectId ref `User`), `citizenOwner` (ObjectId ref `User`, required)
- `notes` (String), `tags` (`[String]`, trimmed)
- `healthStatus` (String, enum `['ON_TRACK', 'NEEDS_ATTENTION', 'AT_RISK', 'CRITICAL']`, default `'ON_TRACK'`), `progressPercentage` (Number, default `0`, min `0`, max `100`)
- AI metadata: `lastAiInteraction` (Date), `lastAiSummary` (String), `lastAiAnalysisDate` (Date), `aiConversationCount` (Number, default `0`)
- `deadlines`: embedded array `[{ title: String (required), date: Date (required), status: enum ['Pending', 'Completed', 'Overdue'] (default 'Pending') }]`

### 7.3 `Document` (`server/models/Document.js`)
- `documentName` (String, required, trim), `category` (String, required, enum `['Evidence', 'Invoice', 'Notice', 'Court Order', 'Identity Proof', 'Communication', 'Other']`), `filePath` (String, required)
- `caseId` (ObjectId ref `Case`, optional), `citizenOwner` (ObjectId ref `User`, required)
- AI fields: `aiSummary` (String), `chatSessionId` (String)
- Crypto fields: `fileHash` (String, SHA-256), `encryptionIV` (String, AES-256-GCM IV hex), `encryptionAuthTag` (String, AES-256-GCM tag hex)
- Versioning: `version` (Number, default `1`), `parentDocumentId` (ObjectId ref `Document`)

### 7.4 `DocumentShare` (`server/models/DocumentShare.js`)
- `documentId` (ObjectId ref `Document`, required), `legalMatterId` (ObjectId ref `Case`, required), `citizenId` (ObjectId ref `User`, required), `lawyerId` (ObjectId ref `User`, required)
- `status` (String, enum `['Active', 'Revoked', 'Expired']`, default `'Active'`)
- `permissions` (`[String]`, enum `['VIEW', 'DOWNLOAD', 'UPLOAD_NEW_VERSION']`; note schema quirk: `default: ['VIEW']` is placed on the element definition instead of array)
- `expiresAt` (Date), `sharedAt` (Date, default `Date.now`), `revokedAt` (Date), `lastViewedAt` (Date)

### 7.5 `DocumentRequest` (`server/models/DocumentRequest.js`)
- `caseId` (ObjectId ref `Case`, required), `requesterId` (ObjectId ref `User`, required), `recipientId` (ObjectId ref `User`, required)
- `documentType` (String, required, trim), `reason` (String, required, trim)
- `priority` (String, enum `['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']`, default `'MEDIUM'`), `dueDate` (Date)
- `status` (String, enum `['PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CANCELLED', 'OVERDUE']`, default `'PENDING'`), `linkedDocumentId` (ObjectId ref `Document`)

### 7.6 `CourtOrder` (`server/models/CourtOrder.js`)
- `legalMatterId` (ObjectId ref `Case`, optional), `citizenOwner` (ObjectId ref `User`, required)
- `originalFileName` (String, required), `storedFilePath` (String, required), `uploadDate` (Date, default `Date.now`), `extractedText` (String)
- `aiSummary`: `{ hearingSummary: String, whatHappened: [String], courtDirections: [String] }`
- `courtObservations` (String), `importantDates`: `[{ label: String, dateValue: String }]`, `nextSteps` (String)
- `courtTerminology`: `[{ term: String, explanation: String }]`, `suggestedQuestions` (`[String]`)
- `aiConfidenceNote` (String, default disclaimer urging user to consult advocate)

### 7.7 `Appointment` (`server/models/Appointment.js`)
- `citizenId` (ObjectId ref `User`, required), `lawyerId` (ObjectId ref `User`, required), `legalMatterId` (ObjectId ref `Case`, required)
- `appointmentType` (enum `['Initial Consultation', 'Follow-up', 'Document Review', 'Court Preparation', 'General Advice']`, required)
- `meetingMode` (enum `['Online', 'Offline', 'Phone Call']`, required)
- `preferredDate` (Date, required), `preferredTime` (String, required), `confirmedDate` (Date), `confirmedTime` (String)
- `purpose` (String, required), `notes` (String), `summary` (String), `rejectionReason` (String)
- `status` (enum `['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled']`, default `'Pending'`)

### 7.8 `LawyerAvailability` (`server/models/LawyerAvailability.js`)
- `lawyerId` (ObjectId ref `User`, required), `dayOfWeek` (enum `Monday`–`Sunday`, required), `startTime` (String `HH:MM`, required), `endTime` (String `HH:MM`, required), `isAvailable` (Boolean, default `true`)

### 7.9 `Review` (`server/models/Review.js`)
- `citizenId`, `lawyerId` (ObjectId ref `User`, required), `appointmentId` (ObjectId ref `Appointment`, required), `legalMatterId` (ObjectId ref `Case`)
- 5 Rating dimensions (all Number, required, min `1`, max `5`): `overallRating`, `communicationRating`, `professionalismRating`, `transparencyRating`, `valueRating`
- `title` (String, required), `description` (String, required), `isVerified` (Boolean, default `true`), `isHidden` (Boolean, default `false`)
- **Compound Unique Index:** `{ citizenId: 1, appointmentId: 1 }` (`unique: true`) — enforces one review per citizen per completed appointment.

### 7.10 `ChatHistory` (`server/models/ChatHistory.js`) — AI Chat
- `userId` (ObjectId ref `User`, required), `sessionId` (String, required, **indexed**), `matterId` (ObjectId ref `Case`, default `null`), `role` (enum `['user', 'model']`, required), `message` (String, required)

### 7.11 `Message` (`server/models/Message.js`) — Citizen ↔ Lawyer Direct Chat
- `caseId` (ObjectId ref `Case`, required), `sender` (ObjectId ref `User`, required), `receiver` (ObjectId ref `User`, required), `content` (String, required), `isRead` (Boolean, default `false`)

### 7.12 `HearingUpdate` (`server/models/HearingUpdate.js`)
- `legalMatterId` (ObjectId ref `Case`, required), `lawyerId` (ObjectId ref `User`, required), `date` (Date, required), `time` (String `HH:MM`), `court` (String, required), `summary` (String, required), `purpose` (String), `outcome` (String), `citizenVisibility` (Boolean, default `true`), `nextHearingDate` (Date), `status` (enum `['Scheduled', 'Completed', 'Adjourned', 'Cancelled', 'Missed']`, default `'Scheduled'`), `attachments` (`[String]`)

### 7.13 `LawyerNote` (`server/models/LawyerNote.js`)
- `title` (String, required), `content` (String, required), `legalMatterId` (ObjectId ref `Case`, required), `lawyerId` (ObjectId ref `User`, required), `visibility` (enum `['Private', 'SharedWithCitizen']`, default `'Private'`)

### 7.14 `CaseChecklistItem` (`server/models/CaseChecklistItem.js`)
- `legalMatterId` (ObjectId ref `Case`, required), `title` (String, required, trim), `isCompleted` (Boolean, default `false`), `linkedDocumentId` (ObjectId ref `Document`)

### 7.15 `Task` (`server/models/Task.js`)
- `title` (String, required, trim), `description` (String, trim, default `''`), `caseId` (ObjectId ref `Case`, required), `assignedTo` (ObjectId ref `User`), `createdBy` (ObjectId ref `User`, required), `priority` (enum `['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']`, default `'MEDIUM'`), `dueDate` (Date), `status` (enum `['TODO', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE', 'CANCELLED']`, default `'TODO'`), `completedDate` (Date)

### 7.16 `Notification` (`server/models/Notification.js`)
- `recipient` (ObjectId ref `User`, required), `type` (enum `['APPOINTMENT_REMINDER', 'DEADLINE_ALERT', 'GENERAL', 'NEW_APPOINTMENT_REQUEST', 'SYSTEM_ALERT', 'APPOINTMENT_ACCEPTED', 'DOCUMENT_VIEWED', 'DOCUMENT_SHARED']`, default `'GENERAL'`), `message` (String, required), `referenceId` (ObjectId), `referenceModel` (enum `['Appointment', 'Case', 'Document']`), `isRead` (Boolean, default `false`)

### 7.17 `Reminder` (`server/models/Reminder.js`) — Dynamic `refPath` Deduplication
- `referenceId` (ObjectId, required, **`refPath: 'referenceModel'`**), `referenceModel` (enum `['Appointment', 'Case']`, required), `type` (enum `['24H_APPOINTMENT', '1H_APPOINTMENT', 'DEADLINE']`, required), `scheduledFor` (Date, required), `status` (enum `['PENDING', 'SENT', 'CANCELLED']`, default `'PENDING'`)

### 7.18 `AuditLog` (`server/models/AuditLog.js`)
- `userId` (ObjectId ref `User`, required), `role` (String, required)
- `action` (enum of **24** actions: `UPLOAD`, `SHARE`, `ACCESS`, `DOWNLOAD`, `REVOKE`, `VERIFY`, `INTEGRITY_FAILED`, `CASE_CREATED`, `CASE_UPDATED`, `STATUS_CHANGED`, `HEARING_SCHEDULED`, `HEARING_COMPLETED`, `HEARING_ADJOURNED`, `DEADLINE_CREATED`, `DEADLINE_COMPLETED`, `DEADLINE_MISSED`, `CHECKLIST_UPDATED`, `LAWYER_ASSIGNED`, `LAWYER_REMOVED`, `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGOUT`, `PASSWORD_CHANGE`, `APPOINTMENT_CREATED`)
- `documentId` (ObjectId ref `Document`), `legalMatterId` (ObjectId ref `Case`), `status` (enum `['Success', 'Failed']`, default `'Success'`), `details` (String)

### 7.19 `CaseUpdate` (`server/models/CaseUpdate.js`) — **UNUSED**
- Schema: `caseId`, `authorId`, `message`, `visibility` (`PUBLIC` | `LAWYER_ONLY`). Currently has **0 references** anywhere in `server/` (superseded by `HearingUpdate` and `LawyerNote`).

---

## 8. Middleware Layer & Express App Configuration

### 8.1 `server/app.js` Stack (Execution Order)
1. `helmet({ crossOriginResourcePolicy: false })` — allows cross-origin static images.
2. `express.json({ limit: '50mb' })` & `express.urlencoded({ limit: '50mb', extended: true })`.
3. `cors()` — open origin policy.
4. `express-mongo-sanitize` & `xss-clean` — **commented out** because Express 5 exposes `req.query` as a read-only getter, which breaks those legacy Express 4 middlewares.
5. `express-rate-limit` on `/api`: `windowMs: 15 * 60 * 1000` (15 min), **`max: 2000`** requests per IP (comment incorrectly says 100/15m and error message says "try again in an hour!").
6. `morgan('dev')` — request logging.
7. `app.use('/uploads', express.static(path.join(__dirname, 'uploads')))` — serves files statically (**without JWT authentication**).
8. 21 mounted API route prefixes + `GET /` health check (`'Legal India API is running...'`).
9. Centralized `errorHandler`.

### 8.2 The 5 Middleware Files (`server/middleware/`)
1. **`authMiddleware.js`:** Extracts `Bearer <token>` from `Authorization` header, verifies using `jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_here')`, sets `req.user = decoded.user`. Returns `401` on missing/invalid token.
2. **`roleMiddleware.js`:** Factory `roleMiddleware(...roles)` (flattens nested arrays so both `'citizen'` and `['citizen', 'admin']` work). Returns `403` if `!req.user || !flatRoles.includes(req.user.role)`.
3. **`errorHandler.js`:** 4-arg handler `(err, req, res, next)`; logs `err.stack` and returns `{ success: false, error: err.message || 'Server Error' }` with `err.statusCode || 500`.
4. **`uploadMiddleware.js`:** Multer `diskStorage` -> `server/uploads/profiles` (auto-created); random timestamp filename; `image/*` only; **50MB** limit.
5. **`documentUploadMiddleware.js`:** Multer `diskStorage` -> `server/uploads/documents` (auto-created); `doc-<timestamp>-<rand><ext>`; `application/pdf` or `image/*`; **50MB** limit. *(Note: `courtOrderRoutes.js` defines its own inline Multer config targeting relative `'uploads/documents'` instead of reusing this middleware.)*

---

## 9. Complete REST API Reference — All 21 Route Files

| Base Mount | Method & Subpath | Auth / Role / Extra MW | Handler |
|---|---|---|---|
| **`/api/auth`** | `POST /register` | Public, `registerValidation` | `authController.register` |
| | `POST /login` | Public, `loginValidation` | `authController.login` |
| | `POST /verify-otp` | Public | `authController.verifyOtp` |
| | `POST /logout` | Public (stateless stub) | `authController.logout` |
| | `GET /profile`, `GET /check-auth` | `auth` | `authController.getProfile` |
| | `PUT /profile` | `auth`, `uploadMiddleware('profilePicture')` | `authController.updateProfile` |
| | `GET /export` | `auth` | `authController.exportUserData` |
| **`/api/lawyers`** | `GET /`, `/search`, `/filter` | Public (aliases) | `lawyerController.getLawyers` |
| | `GET /:id` | Public | `lawyerController.getLawyerById` |
| | `PUT /profile` | `auth`, `role('lawyer')` | `lawyerController.updateLawyerProfile` |
| | `GET /availability` *(shadowed by `/:id`!)* | `auth`, `role('lawyer')` | `lawyerController.getAvailability` |
| | `PUT /availability` | `auth`, `role('lawyer')` | `lawyerController.setAvailability` |
| **`/api/cases`** | `GET /`, `POST /` | `auth` | `getCases`, `createCase` |
| | `GET /:id`, `PUT /:id`, `DELETE /:id` | `auth` | `getCaseById`, `updateCase`, `deleteCase` |
| | `PATCH /:id/status` | `auth` | `updateCaseStatus` |
| | `GET /:id/activities` | `auth` | `getCaseActivities` |
| | `GET/POST /:id/checklist`, `PUT/DELETE /:id/checklist/:itemId` | `auth` | checklist CRUD |
| | `GET /:id/export` | `auth` | `exportCaseFile` (streams PDF) |
| **`/api/documents`** | `GET /`, `POST /`, `DELETE /:id` | `auth`, `role('citizen')` (+ `documentUploadMiddleware('documentFile')` on POST) | `getDocuments`, `uploadDocument`, `deleteDocument` |
| | `POST /:id/versions` | `auth`, `role('citizen')`, `documentUploadMiddleware` | `uploadVersion` |
| | `GET /:id/download` | `auth`, `role('citizen')` | `downloadDocument` |
| **`/api/secure-documents`** | `POST /:id/share` | `auth`, `role('citizen')` | `shareDocument` |
| | `DELETE /:id/share/:lawyerId` | `auth`, `role('citizen')` | `revokeShare` |
| | `GET /:id/shares`, `GET /:id/audit` | `auth`, `role('citizen')` | `getShares`, `getAuditLog` |
| | `GET /shared-with-me`, `GET /matter/:matterId` | `auth`, `role('lawyer')` | `getAllSharedDocumentsForLawyer`, `getSharedDocumentsForLawyer` |
| | `GET /:id/secure-download` | `auth`, `role('lawyer')` | `secureDownload` |
| **`/api/ai`** | `POST /chat`, `GET /history`, `DELETE /history` | `auth` | `chat`, `getHistory`, `clearHistory` |
| | `POST /explain-document` | `auth`, `documentUploadMiddleware('documentFile')` | `explainDocument` |
| | `GET /saved-documents`, `DELETE /saved-documents/:id` | `auth` | `getSavedDocuments`, `deleteSavedDocument` |
| **`/api/legal-matters`** | `POST /:id/summary`, `POST /:id/evidence-analysis`, `POST /:id/procedure-guide`, `POST /:id/question-suggestions` | `auth` | `aiMatterController.*` |
| | `GET /:matterId/court-orders` | `auth` | `courtOrderController.getMatterCourtOrders` |
| **`/api/court-orders`** | `POST /upload` | `auth`, inline multer `'documentFile'` | `uploadCourtOrder` |
| | `GET /`, `GET /:id`, `DELETE /:id` | `auth` | `getAllCourtOrders`, `getCourtOrder`, `deleteCourtOrder` |
| | `GET /:id/download-summary` | `auth` | `downloadSummaryPDF` |
| **`/api/legal-guidance`** | `POST /:id/readiness`, `POST /:id/evidence-check`, `POST /:id/roadmap`, `POST /:id/health-score` | `auth` | `legalGuidanceController.*` |
| | `GET /:id/recommended-lawyers` | `auth` | `getRecommendedLawyers` |
| **`/api/intelligence`** | `GET /similar-cases/:legalMatterId` | `auth` | `getSimilarCases` |
| | `POST /ask-documents`, `POST /ask-court-order`, `POST /compare-documents` | `auth` | `intelligenceController.*` |
| | `GET /dictionary` | `auth` | `searchDictionary` |
| **`/api/lawyer`** | `GET /dashboard`, `GET /clients`, `GET /clients/:id`, `GET /legal-matters`, `PUT /profile`, `GET /workload` | `auth` (`enforceLawyer` helper on most, omitted on some) | `lawyerWorkspaceController.*` |
| | `GET/POST /legal-matters/:id/notes`, `DELETE /legal-matters/:id/notes/:noteId` | `auth` (`enforceLawyer`) | notes CRUD |
| | `GET/POST /legal-matters/:id/hearing-updates` | `auth` (no `enforceLawyer` on GET) | hearing updates |
| | `GET /availability`, `POST /availability` | `auth` (no `enforceLawyer`) | availability |
| **`/api/appointments`** | `POST /`, `GET /citizen`, `PUT /:id/cancel` | `auth`, `role('citizen')` | `create`, `getCitizen`, `cancel` |
| | `GET /lawyer`, `PUT /:id/accept`, `PUT /:id/reject`, `PUT /:id/complete` | `auth`, `role('lawyer')` | `getLawyer`, `accept`, `reject`, `complete` |
| | `GET /:id`, `PUT /:id/reschedule` | `auth` | `getDetails`, `reschedule` |
| **`/api/reviews`** | `GET /lawyer/:id` | Public | `getLawyerReviews` |
| | `POST /`, `PUT /:id`, `DELETE /:id` | `auth`, `role('citizen')` | `create`, `update`, `delete` |
| **`/api/admin`** | `GET /dashboard`, `GET /lawyers`, `PUT /lawyers/:id/verify`, `GET /reviews`, `PUT /reviews/:id/moderate`, `DELETE /reviews/:id` | `auth`, `role('admin')` | `adminController.*` |
| **`/api/notifications`** | `GET /`, `PUT /:id/read` | `auth` | `getNotifications`, `markAsRead` |
| **`/api/hearings`** | `POST /`, `PUT /:id`, `GET /case/:caseId` | `auth` (no `roleMiddleware`!) | inline handlers calling `hearingService` / `HearingUpdate` |
| **`/api/calendar`** | `GET /` (`?startDate=&endDate=`) | `auth` | inline handler calling `calendarService.getUserCalendarEvents` |
| **`/api/search`** | `GET /` (`?q=`) | `auth` | inline handler querying `Case`, `Document`, `User` (max 5 each) |
| **`/api/tasks`** | `POST /`, `GET /case/:caseId`, `GET /my-tasks`, `PUT /:id`, `DELETE /:id` | `auth` | `taskController.*` |
| **`/api/document-requests`** | `POST /`, `GET /case/:caseId`, `GET /my-requests`, `PUT /:id`, `DELETE /:id` | `auth` | `documentRequestController.*` |
| **`/api/chat`** | `GET /contacts`, `GET /:caseId`, `POST /:caseId`, `PUT /:messageId`, `DELETE /:messageId`, `DELETE /clear/:caseId` | `auth` | `chatController.*` |

---

## 10. Backend Controllers — All 18 Files

1. **`adminController.js`:** Platform KPI stats + `$status` aggregation (`getDashboardStats`), lawyer listing/verification (`getLawyers`, `updateLawyerStatus` — *bug: uses nested `lawyerProfile.verificationStatus`*), review listing/hide/delete (`getReviews`, `moderateReview`, `deleteReviewAdmin`).
2. **`aiController.js`:** Context-aware Gemini chat (`chat` injects `[HIDDEN SYSTEM CONTEXT]` from `documentContext` and/or `matterId`), session listing/retrieval/clearing (`getHistory`, `clearHistory`), direct PDF/image explanation (`explainDocument` sends file directly to Gemini Vision without `pdf-parse`), saved AI documents (`getSavedDocuments`, `deleteSavedDocument`).
3. **`aiMatterController.js`:** Thin wrappers delegating to `aiMatterService` for summary, evidence analysis, procedure guide, and question suggestions.
4. **`appointmentController.js`:** Booking + smart calendar constraints (`checkCalendarConstraints`: blocks Sundays, 5 hardcoded Indian holidays `01-01`, `01-26`, `08-15`, `10-02`, `12-25`, and hours outside `09:00–18:59`), lawyer availability verification, double-booking check on `Accepted` slots, auto-assigning `Case.assignedLawyer = req.user.id` upon accept, 24-hour cancellation lock on accepted appointments, reschedule resets to `Pending`, complete with summary, reject with reason.
5. **`authController.js`:** JWT generator (`7d` expiry), register (blocks `admin` role, bcrypt via pre-save hook, returns JWT immediately), login (always triggers email 2FA OTP — 6-digit `Math.random()`, 10 min expiry; hardcoded email redirect for one dev lawyer email), `verifyOtp`, stateless `logout` stub, `getProfile`, `updateProfile` (updates `fullName`, `phone`, `telegramChatId`, avatar), `exportUserData` (GDPR-style JSON dump — *bug: queries `uploadedBy` instead of `citizenOwner`*). **No password reset endpoint exists.**
6. **`caseController.js`:** Paginated/filtered/sorted CRUD on `Case`, case deletion cascades to `Document` & `CourtOrder` files, **closure guard** (blocks `status -> 'Closed'` if incomplete `Task` or pending/overdue `DocumentRequest` exists), status transition wrapper, `AuditLog` activities, `CaseChecklistItem` CRUD (recalculates priority), PDF export via `caseExportService`.
7. **`chatController.js`:** Citizen-lawyer contacts list with latest message & `ui-avatars.com` fallback, get messages (marks incoming as `isRead: true`), send message + `GENERAL` notification (30-char preview), sender-only edit/delete, clear entire case thread.
8. **`courtOrderController.js`:** PDF validation (`application/pdf`, `<= 15MB`), calls `courtOrderAIService.processUploadedOrder`, owner-scoped CRUD (file unlink on delete is commented out), streams citizen summary PDF via `pdfGeneratorService`.
9. **`documentController.js`:** Filtered listing, encrypted upload (SHA-256 hash + AES-256-GCM `.enc` + unlinks plaintext + `UPLOAD` audit log), delete, owner download (decrypts to `.tmp.decrypted`, re-verifies SHA-256 hash, streams, deletes temp file), version upload (`version = parent.version + 1`, `parentDocumentId`).
10. **`documentRequestController.js`:** CRUD on `DocumentRequest`, triggers notification + recalculates case health.
11. **`intelligenceController.js`:** `getSimilarCases` (TF-IDF, top 5), `askDocuments` (reads docs as base64 `inlineData` for Gemini, expects JSON `{ answer, sources }`), `askCourtOrder`, `searchDictionary` (case-insensitive substring search over `legal_dictionary.json`), `compareDocuments` (multi-doc Gemini comparison returning `{ summary, commonalities, differences, keyDates }`).
12. **`lawyerController.js`:** Public searchable/filterable/sortable/paginated lawyer directory (`isProfileComplete: true`, hides email/phone/password), public profile, lawyer onboarding/profile update (flat `User` fields), `LawyerAvailability` get/set.
13. **`lawyerWorkspaceController.js`:** CRM dashboard stats, unique client aggregation, assigned matters, `LawyerNote` CRUD, `HearingUpdate` get/create, profile update (enforces mandatory `dateOfBirth`, blocks changing `barCouncilNumber`/`isVerified`), workload metrics, availability get/set.
14. **`legalGuidanceController.js`:** Thin wrappers for readiness, evidence check, roadmap, health score, and recommended lawyers.
15. **`notificationController.js`:** Delegates `getNotifications` (latest 50) and `markAsRead` to `notificationService`.
16. **`reviewController.js`:** Enforces verified reviews (must have `Completed` appointment with that lawyer, unique per citizen+appointment), computes 5-category averages rounded to 1 decimal, hides `isHidden: true` reviews, citizen-only update/delete.
17. **`secureDocumentController.js`:** Share/revoke/list shares/audit logs, lawyer shared docs list (filters orphaned shares), **`secureDownload`** (access check -> audit log -> notify citizen -> decrypt & re-hash verify -> either stream inline for `?action=view` or stream **password-protected `zip20` ZIP**).
18. **`taskController.js`:** CRUD on `Task`, sets/clears `completedDate`, triggers notification + recalculates case health.

---

## 11. Backend Services, Algorithms & Mathematical Formulas — All 19 Files

### 11.1 Document Security & Encryption (`documentSecurityService.js` + `secureDocumentController.js`)
- **Algorithm (at rest):** **`AES-256-GCM`** (Authenticated Encryption with Associated Data) via Node.js built-in `crypto`.
  - Key derivation: `SHA-256(process.env.DOCUMENT_ENCRYPTION_KEY || 'legal_india_secure_default_secret_key')` -> 32-byte key.
  - IV: Random **16 bytes** (`crypto.randomBytes(16)`) generated per file, stored as hex in `Document.encryptionIV`.
  - Auth Tag: GCM authentication tag stored as hex in `Document.encryptionAuthTag`.
- **Integrity Hash:** **`SHA-256`** hex digest of plaintext file stored in `Document.fileHash`. Recomputed & verified on every download/secure-download; mismatch logs `AuditLog(VERIFY, Failed)` and aborts with HTTP 500.
- **In-transit ZIP Protection (`secureDocumentController.js`):** Uses `archiver` + `archiver-zip-encrypted` (`encryptionMethod: 'zip20'`, zlib level 8).
  - **Dynamic Password Formula:** First **4 uppercase alphabetic characters** of `lawyer.fullName` (non-letters stripped) + lawyer's `dateOfBirth` as **`DDMMYYYY`** (e.g., `JOHN15081985`). Returns HTTP 400 if lawyer's DOB is unset.

### 11.2 Precedent Case Similarity (`similarityService.js`)
Pure JavaScript **TF-IDF + Cosine Similarity** over `server/data/legal_cases.json` (10 entries):
1. **Tokenize:** lowercase -> strip `[^\w\s]` -> split on whitespace -> retain tokens with `length > 2` (no stopword list, no stemming).
2. **Corpus text per case:** `caseName + ' ' + category + ' ' + description + ' ' + keywords.join(' ')`.
3. **Term Frequency:** $\text{TF}(t, d) = \frac{\text{count}(t, d)}{|d|}$
4. **Inverse Document Frequency:** $\text{IDF}(t) = \ln\left(\frac{N}{\text{df}(t)}\right)$ *(no $+1$ smoothing)*.
5. **Cosine Similarity:** $\text{sim}(q, d) = \frac{\vec{q} \cdot \vec{d}}{\|\vec{q}\| \, \|\vec{d}\|}$, rounded as percentage `Math.round(sim * 100)`.
6. Drops `0%` scores, sorts descending, returns `topK` (default 3; controller requests 5).

### 11.3 Deterministic Case Health Score (`caseHealthService.js`)
Starts at **100** and deducts:
- Overdue Task (`status === 'OVERDUE'` or `dueDate < now && status !== 'COMPLETED'`): **−10 each**
- Pending/Overdue Document Request (`PENDING` / `OVERDUE`): **−15 each**
- Approaching Deadline (`0 < daysLeft < 3`, not Completed): **−10 each**
- Overdue Deadline (`date < now`, not Completed): **−20 each**
- Clamped to `[0, 100]`.
- **Health Thresholds:** `< 40` -> `CRITICAL`, `< 70` -> `AT_RISK`, `< 90` -> `NEEDS_ATTENTION`, `>= 90` -> `ON_TRACK`.
- **Progress Percentage by Status:** Draft `10%`, Filed `30%`, Under Review `50%`, Hearing Scheduled `70%`, Hearing Completed `80%`, Order Awaited `90%`, Closed `100%`.

### 11.4 Case Workflow & Priority Score (`caseWorkflowService.js`)
State machine transitions validated by `transitionStatus()`, logging `STATUS_CHANGED` and calling `recalculatePriority()` (max **100** points):
- `Draft` or `Closed`: `0` pts.
- Active base: **+20** pts.
- Deadlines (max **40**, highest tier only): overdue (`< 0d`) **+40**, critical (`<= 3d`) **+30**, future pending **+10**.
- Upcoming `Scheduled` hearings (max **30**): within 7 days **+30**, beyond 7 days **+15**.
- Incomplete `CaseChecklistItem`s (max **10**): any incomplete **+10**.
- **Priority Tiers:** `>= 80` -> `CRITICAL`, `>= 50` -> `HIGH`, `>= 30` -> `MEDIUM`, else `LOW`.

### 11.5 Lawyer Recommendation Scoring (`lawyerRecommendationService.js`)
Evaluates `{ role: 'lawyer', isVerified: true }` (max **20** pts), returns top **10**:
- `practiceAreas.includes(matter.caseType)`: **+10**
- Exact case-insensitive `city` match: **+5**
- `yearsOfExperience >= 10`: **+3**
- `rating >= 4.5`: **+2** *(dead check — `User` schema has no `rating` field)*

### 11.6 Remaining Services Summary
- **`aiMatterService.js`:** Builds matter context (`Case` + up to 3 latest `Document`s, PDFs extracted via `pdfService` capped at 5,000 chars each + base64 `inlineData` for Vision OCR). Calls 4 prompts via `geminiService`.
- **`auditLogService.js`:** Safe non-throwing wrapper saving `AuditLog` rows.
- **`calendarService.js`:** Aggregates `APPOINTMENT` (`MEDIUM`), `HEARING` (`CRITICAL`), and `DEADLINE` (`HIGH`/`LOW`) events within `[startDate, endDate]`.
- **`caseExportService.js`:** Uses `pdfkit` (`PDFDocument`) to stream `Complete_Case_File_<caseId>.pdf` (header, matter info, parties, hearings, document index, activity timeline excluding `ACCESS`/`DOWNLOAD`).
- **`communicationService.js`:**
  - `sendEmail` (Nodemailer SMTP; **automatically mirrors** message to Telegram if user has `telegramChatId`; falls back to `[MOCK EMAIL]`).
  - `sendTelegram` (`axios.post` to Telegram Bot API with Markdown; falls back to `[MOCK TELEGRAM]`).
  - `sendWhatsApp` (Twilio `whatsapp:` prefix; falls back to `[MOCK WHATSAPP]`).
- **`courtOrderAIService.js`:** Runs 4 court-order JSON prompts **in parallel** via `Promise.all` (combines `pdfService` text + base64 `inlineData`), robust fenced-JSON cleaner with fallback error object.
- **`documentSharingService.js`:** Enforces ownership, case assignment check, creates/reactivates/revokes `DocumentShare`, logs `SHARE`/`REVOKE`, sends dual notifications.
- **`geminiService.js`:** Detailed in Section 12.
- **`hearingService.js`:** Creates/updates `HearingUpdate`, logs audit event, recalculates priority, notifies citizen.
- **`legalGuidanceService.js`:** Runs readiness, evidence completeness, roadmap, and AI health-score JSON prompts (text context only, no `inlinePdfParts`).
- **`notificationService.js`:** Saves `Notification` to DB (latest 50 queried), asynchronously dispatches Email (+ Telegram mirror) and WhatsApp.
- **`pdfGeneratorService.js`:** `pdfkit` summary generator streaming `Court_Order_Summary_<id>.pdf`.
- **`pdfService.js`:** `pdf-parse` v2 (`new PDFParse({ data: dataBuffer }).getText()`); returns scanned-PDF placeholder if extracted text is blank.
- **`reminderEngine.js`:** `node-cron` schedule **`'0 * * * *'`** (hourly at minute 0) + runs immediately at server startup. Look-ahead window: **`[now + 23h, now + 25h]`** (24-hour reminders). Deduplicated via `Reminder` collection (`status: 'SENT'`). Checks accepted appointments, pending deadlines, and scheduled hearings.

---

## 12. AI, NLP & Prompt Engineering Subsystem (Gemini + 12 Prompts + Datasets)

### 12.1 Gemini Integration (`server/services/geminiService.js`)
- **SDK:** `@google/generative-ai` (`^0.24.1`).
- **Model Fallback Chain (`FALLBACK_MODELS`):**
  1. `"gemini-3.5-flash"`
  2. `"gemini-2.5-flash"`
  3. `"gemini-2.5-pro"`
  4. `"gemini-1.5-flash"`
  5. `"gemini-1.5-pro"`
- **Fallback Retry Condition:** Retries the next model **only** when lowercased error message includes `"429"`, `"503"`, `"quota"`, `"limit"`, or `"overloaded"`. Other errors (e.g., invalid model 404) throw immediately.
- **System Instruction:** Enforces strict Indian law/Legal India domain boundary, refuses off-topic requests, forbids definitive legal advice, mandates advocate-consultation disclaimers, anti-hallucination, empathetic Markdown formatting.
- **Generation Config:** `maxOutputTokens: 4000` for chat; `responseMimeType: "application/json"` when `isJson = true`.
- **Demonstration/Quota Fallbacks:** If `GEMINI_API_KEY` is missing or quota fails, returns structured `"*(Demonstration Mode)*"` Markdown or hardcoded JSON stubs (matching Health Score, Readiness, Evidence, Roadmap schemas) so the UI remains usable.

### 12.2 All 12 Prompt Templates (`server/prompts/*.js`)

| # | File | Exported Function | Format | Expected Output Structure / Purpose |
|---|---|---|---|---|
| 1 | `courtOrderSummary.js` | `getCourtOrderSummaryPrompt(extractedText)` (30k cap) | JSON | `{ hearingSummary (<=150w), whatHappened[], courtDirections[] }` |
| 2 | `courtProcedure.js` | `getCourtProcedurePrompt(extractedText)` (30k cap) | JSON | `{ importantDates: [{ label, dateValue }], nextSteps }` |
| 3 | `courtTerminology.js` | `getCourtTerminologyPrompt(extractedText)` (30k cap) | JSON | `{ terminology: [{ term, explanation }] }` (up to 7 terms) |
| 4 | `lawyerQuestions.js` | `getLawyerQuestionsPrompt(extractedText)` (30k cap) | JSON | `{ questions: string[5] }` |
| 5 | `matterSummary.js` | `getMatterSummaryPrompt(matter, documentsText)` | Markdown | 5 sections: Short Summary, Current Situation, Key Issues, Important Info, Next Steps |
| 6 | `evidenceAnalysis.js` | `getEvidenceAnalysisPrompt(matter, documentsText)` | Markdown | 4 sections: Strong/Weak Evidence, Missing Info, Questions to Ask Lawyer |
| 7 | `procedureGuide.js` | `getProcedureGuidePrompt(matter)` | Markdown | Educational Indian procedural guide by `caseType` & `status` |
| 8 | `questionSuggestions.js` | `getQuestionSuggestionsPrompt(matter, documentsText)` | Markdown | 5–7 strategic questions for citizen to ask lawyer |
| 9 | `readinessAssessment.js` | `getReadinessPrompt(matterContext)` | JSON | `{ currentStage, generalReadiness ("High"\|"Medium"\|"Low"), missingInformation[], recommendedNextSteps[], confidenceNote }` |
| 10 | `evidenceCompleteness.js` | `getEvidenceCompletenessPrompt(matterContext)` | JSON | `{ strongEvidence, weakEvidence, possibleMissingDocuments, missingTimelineInformation, missingCommunicationRecords, suggestionsForBetterDocumentation, disclaimer }` |
| 11 | `legalRoadmap.js` | `getLegalRoadmapPrompt(matterContext)` | JSON | `{ roadmap: [{ stage, description }] (5–7 stages), disclaimer }` |
| 12 | `healthScore.js` | `getHealthScorePrompt(matterContext)` | JSON | `{ score (0–100), rating, explanation, categories: { documentation, timeline, evidence, matterDetails }, suggestedActions: [{ action, link }] }` |

### 12.3 Static Datasets (`server/data/`)
- **`legal_cases.json` (6,008 bytes, 10 entries `CASE-001`–`CASE-010`):** Supreme Court / High Court precedents (8 Consumer Law, 1 Property Law, 1 Banking Law) with fields `id`, `caseName`, `court`, `year`, `caseNumber`, `category`, `description`, `keywords[]`. Example: `CASE-001` *V.N. Shrikhande vs Anita Sena Fernandes* (SC 2010, Civil Appeal No. 8983 of 2010).
- **`legal_dictionary.json` (4,123 bytes, 20 entries):** Legal terms (`Affidavit`, `Amicus Curiae`, …, `Pro Bono`) with `term`, `definition`, `synonyms[]`.

---

## 13. Frontend Architecture (`client/`)

### 13.1 Entry & Provider Hierarchy
- `main.jsx`: `<StrictMode>` -> `<ErrorBoundary>` -> `<App />` (imports `styles/index.css`).
- `App.jsx`: `<ThemeProvider>` -> `<NotificationProvider>` -> `<AuthProvider>` -> `<BrowserRouter>` -> `<FloatingChatbot />` + `<Suspense fallback={<Loader fullScreen />}>` -> `<Routes>` (all 35 distinct routed page components are **`React.lazy()`** code-split).
- `services/api.js`: Axios instance (`baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`, `timeout: 60000`). Request interceptor attaches `Bearer ${localStorage.token}`. Response interceptor **unwraps `response.data`** directly and logs errors (no auto-logout on 401).

### 13.2 Contexts, Hooks, Constants & Utilities
- **Contexts (3):** `AuthContext` (`checkAuth`, `login` with 2FA short-circuit, `verifyOtp`, `register`, `logout`), `NotificationContext` (`react-hot-toast` wrapper), `ThemeContext` (`light`/`dark` persisted in `localStorage`, sets `data-theme` on `<html>`).
- **Hooks (5):** `useApi`, `useDebounce`, `useDocumentTitle`, `useLocalStorage`, `useResponsive` (mobile `<=768`, tablet `769-1024`, desktop `>1024`).
- **Constants (8):** `api.js`, `appConfig.js`, `caseTypes.js`, `colors.js`, `dashboard.js`, `practiceAreas.js` (12 areas), `roles.js`, `routes.js`.
- **Utils (6):** `capitalize`, `fileValidator` (5MB default, pdf/jpeg/png), `formatDate`, `generateAvatar`, `truncateText`, `validators`.

### 13.3 Complete Routing Table (`client/src/App.jsx`)

- **Public (`MainLayout`):** `/` (`Home`), `/about` (`About`), `/contact` (`Contact`), `/lawyers` (`LawyerDirectory`), `/lawyers/:id` (`LawyerDetail`), `/profile` (`Profile`, Protected any role).
- **Auth (`AuthLayout`):** `/login`, `/register`, `/forgot-password` *(simulated)*, `/reset-password/:token` *(simulated)*.
- **Citizen (`CitizenLayout`, `['citizen']`):** `/citizen`, `/citizen/calendar`, `/citizen/appointments`, `/citizen/appointments/:id`, `/citizen/search`, `/citizen/messages`, `/citizen/video-consultations`, `/citizen/video-call/:caseId`, `/citizen/legal-matters`, `/citizen/legal-matters/:id`, `/citizen/court-orders`, `/citizen/documents`, `/citizen/ai-assistant`, `/citizen/ai-explain`, `/citizen/research`, `/citizen/profile`, `/citizen/saved-lawyers`, `/citizen/security`.
- **Lawyer Onboarding (standalone, `['lawyer']`):** `/lawyer/onboarding` *(enforced by `ProtectedRoute` when `!user.isProfileComplete`)*.
- **Lawyer (`LawyerLayout`, `['lawyer']`):** `/lawyer`, `/lawyer/calendar`, `/lawyer/appointments`, `/lawyer/appointments/:id`, `/lawyer/search`, `/lawyer/messages`, `/lawyer/video-consultations`, `/lawyer/video-call/:caseId`, `/lawyer/clients`, `/lawyer/clients/:id`, `/lawyer/matters`, `/lawyer/matters/:id`, `/lawyer/shared-documents`, `/lawyer/profile`.
- **Admin (`AdminLayout`, `['admin']`):** `/admin`, `/admin/lawyer-verification`, `/admin/review-moderation`.
- **Fallback:** `*` (`NotFound`).
- **Unrouted legacy pages on disk:** `MyCases.jsx`, `CaseDetail.jsx`.

### 13.4 Key Technical Implementations in Frontend
- **Video Calling (`VideoCall.jsx`):** `@jitsi/react-sdk` `<JitsiMeeting>` on `domain="jitsi.riot.im"`, room name `LegalIndia_Case_${caseId}`, prejoin disabled, watermark disabled, subject `'Secure Legal Consultation'`, `videoConferenceLeft` ends call. Triggered from `ChatBox.jsx` and `VideoConsultations.jsx` (posts chat alert then opens new tab).
- **Real-Time Strategy (HTTP Polling — No WebSockets/Socket.io):**
  - `ChatBox.jsx`: Polls `GET /chat/:caseId` every **5 seconds**. WhatsApp-style ticks (`isRead` -> blue double check; `>2s` -> grey double check; `<2s` -> single check).
  - `Messages.jsx`: Polls `GET /chat/contacts` every **5 seconds**; local pinned chats (`localStorage['pinnedChats']`).
  - `NotificationCenter.jsx`: Polls `GET /notifications?t=...` every **30 seconds** + listens for custom window event `'refresh_notifications'`.
- **Floating AI Chatbot (`FloatingChatbot.jsx`):** Global inside `<Router>`, hidden when unauthenticated or on `/messages`, lazily restores latest AI session, renders Markdown.
- **Mega Workspace (`LegalMatterDetail.jsx`, 677 lines):** 9 tabs (`overview`, `court_orders`, `workspace`, `ai_assistant`, `similar_cases`, `timeline`, `hearings`, `checklist`, `chat`) integrating `CaseProgressTracker`, `LegalGuidancePanel`, `AIInsightsPanel`, `TaskManager`, `DocumentRequestsPanel`, `AskDocumentsPanel`, `SimilarCasesPanel`, `ChatBox`, `CourtOrderUpload`, `CourtOrderViewer`.
- **CSS & Dark Mode:** `theme.css` (Google Fonts `Lato` + `EB Garamond`, `:root` & `[data-theme="dark"]` tokens), `bootstrap-shim.css` (custom lightweight utility grid), `global.css`, `components.css`, `dashboards.css`.
- **Charts & Animation:** Recharts `PieChart` in `AdminDashboard.jsx`; Framer Motion in `Navbar.jsx` + all 10 `components/landing/*` sections (`LegalJourney` scroll-linked timeline via `useScroll`/`useTransform`).
- **3D Scene (`components/3d/Scene.jsx`, `LegalIndiaLogo.jsx`):** Built with `three`, `@react-three/fiber`, `@react-three/drei` (stylized scales of justice), **currently unused/unmounted**.
- **Unmounted AI Component:** `CompareDocumentsPanel.jsx` exists and targets `POST /intelligence/compare-documents`, but is not currently mounted in any page.

---

## 14. Security, Authentication, Cryptography & Auditing Architecture

| Layer | Implementation |
|---|---|
| **Password Hashing** | `bcryptjs` with salt rounds = `10` in `User` `pre('save')` hook |
| **Authentication** | Stateless JWT (`HS256`, `7d` expiry) via `Authorization: Bearer <token>` |
| **Two-Factor Auth (2FA)** | 6-digit email OTP triggered on every login (`10-min` expiry, mirrored to Telegram if linked) |
| **Authorization (RBAC)** | 3 roles (`citizen`, `lawyer`, `admin`) enforced by `roleMiddleware` + ownership checks + React `ProtectedRoute` |
| **HTTP Headers** | `helmet` (`crossOriginResourcePolicy: false` for images) |
| **Rate Limiting** | `express-rate-limit` on `/api` (`2000` req / `15 min` / IP) |
| **Input Validation** | `express-validator` on `/auth/register` and `/auth/login`; `react-hook-form` on client |
| **File Encryption at Rest** | `AES-256-GCM` with random 16-byte IV + auth tag per uploaded document (`.enc`) |
| **File Integrity** | `SHA-256` hash computed at upload and verified on every download |
| **Download Archive Protection** | Password-protected ZIP (`zip20`) with `FIRST4_ALPHA_NAME + DDMMYYYY` password |
| **Access Control & Sharing** | Explicit `DocumentShare` record + live check that lawyer is still `Case.assignedLawyer` |
| **Revocation** | Citizens can revoke shares instantly (`status: 'Revoked'`, `revokedAt`) |
| **Audit Logging** | `AuditLog` tracks 24 security/workflow event types (who, role, action, doc/case, success/fail, timestamp) |
| **Verified Reviews** | Compound unique index `{ citizenId, appointmentId }` + requires `Completed` appointment |

---

## 15. Environment Variables, Setup, Seed Data & Utility Scripts

### 15.1 Environment Variable Names (Values Omitted)
**Frontend (`client/.env` — 1 variable):**
- `VITE_API_URL` (defaults to `http://localhost:5000/api`)

**Backend (`server/.env` — 13 variables):**
- Core: `PORT`, `MONGO_URI`, `JWT_SECRET`, `DOCUMENT_ENCRYPTION_KEY`
- AI: `GEMINI_API_KEY`
- Email (Nodemailer): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- Telegram Bot: `TELEGRAM_BOT_TOKEN`
- WhatsApp (Twilio): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`

### 15.2 Run & Setup Commands
```bash
# Terminal 1 — Backend
cd server && npm install && npm run dev    # Runs nodemon server.js on port 5000

# Terminal 2 — Frontend
cd client && npm install && npm run dev    # Runs Vite dev server on http://localhost:5173
```

### 15.3 Seed Data & Scripts (`server/`)
- **`server/seed.js`:** **Wipes** `User`, `Case`, `Document`, `CourtOrder`, `Appointment`, `Review`, then creates 1 admin (`admin@legalindia.com`), 3 citizens (`chirag@example.com`, `rahul@example.com`, `priya@example.com`), 2 lawyers (`santosh@example.com`, `vikram@example.com`), all password `'password123'`, plus demo consumer dispute (*"Deficiency in Service - Wrong Product Delivery (Insta360 vs Bellavita)"*).
- **`server/scripts/` (12 files):**
  - `add_case_data.js`–`add_case_data_7.js`: Incrementally attach sample order sheets & final judgments to `chirag@example.com`'s Insta360 case.
  - `add_case_data_8.js`: Attaches Original Consumer Complaint & Amazon Written Version.
  - `add_more_lawyers.js`: Adds 8 diverse advocates.
  - `add_sample_chats.js`: Inserts sample case chat threads (e.g., BiteRight vs RightBite trademark).
  - `addMoreReviews.js`: Seeds appointment-linked lawyer reviews.
  - `testReminders.js`: Overwrites test contact details on first citizen/lawyer, clears `Reminder` collection, and triggers `reminderEngine`.

---

## 16. Honest Technical Audit: Discrepancies vs Old Docs, Mocks, Bugs & Limitations

> **Why this section matters for viva:** External examiners often read code directly. Knowing these exact caveats lets you answer honestly, professionally, and impress them with deep mastery of your own codebase.

### 16.1 Outdated Claims in Older Documentation (`FINAL_SUMMARY.md`, old `.txt` report)
- Old docs say **8 MongoDB collections** -> Reality: **19 Mongoose models**.
- Old docs say **Bootstrap 5** -> Reality: **Custom CSS + `bootstrap-shim.css`** (no Bootstrap npm/CDN).
- Old docs say **no video calling** -> Reality: **`@jitsi/react-sdk`** is integrated (`VideoCall.jsx`, `VideoConsultations.jsx`).
- Old docs say **`mongoSanitize` and `xss-clean` are active** -> Reality: **Commented out** due to Express 5 `req.query` getter incompatibility.
- Old docs say **SMS notifications** -> Reality: **Email + WhatsApp (Twilio) + Telegram Bot** (no SMS code).
- Old docs mention **Gemini 1.5/2.0** -> Reality: fallback list starts at `"gemini-3.5-flash"`, then `2.5-flash`, `2.5-pro`, `1.5-flash`, `1.5-pro`.
- Old docs mention **rate limit 100 req/15m** -> Reality: configured to **`max: 2000`** per 15 min.

### 16.2 Simulated / Mocked / Fallback Features
1. `ForgotPassword.jsx` and `ResetPassword.jsx` are UI simulations (`setTimeout(1000)` only — no backend endpoints).
2. `authController.logout` is a stateless stub (no JWT blacklist/revocation).
3. `AccountSecurity.jsx` calls non-existent `GET /auth/security-logs` and falls back to 3 hardcoded mock logs.
4. `ActionCenter.jsx`, `TaskManager.jsx`, `DocumentRequestsPanel.jsx` inject sample mock items when API returns empty; `SavedLawyers.jsx`/`LawyerDetail.jsx` include `mock1`/`mock2`/`mock3` fallbacks.
5. `communicationService.js` gracefully logs `[MOCK EMAIL]`/`[MOCK TELEGRAM]`/`[MOCK WHATSAPP]` if credentials are absent.
6. `geminiService.js` returns `"*(Demonstration Mode)*"` Markdown or hardcoded JSON if `GEMINI_API_KEY` is missing or rate-limited.
7. `Contact.jsx` is a minimal placeholder page.

### 16.3 Verified Bugs & Technical Limitations (Great Fixes / Future Scope Points)
**Backend:**
1. **Encryption vs AI Read Conflict:** `documentController.uploadDocument` encrypts files to `.enc` on disk, but `aiMatterService.getMatterContext`, `intelligenceController.askDocuments`, and `compareDocuments` read `doc.filePath` directly without decrypting first.
2. **Admin Verification Field Path Mismatch:** `adminController.js` queries/updates `'lawyerProfile.verificationStatus'`, and `appointmentController.js` selects `'lawyerProfile.city'`, whereas `User.js` stores all lawyer fields flat at top level.
3. **Route Shadowing (`lawyerRoutes.js`):** `GET /api/lawyers/:id` appears *before* `GET /api/lawyers/availability`, making the latter unreachable.
4. **Mongoose 9 `.remove()` Removal:** `taskController.deleteTask` and `documentRequestController.deleteRequest` call `.remove()` (removed in Mongoose 7+; project uses Mongoose 9).
5. **Notification / AuditLog Enum & Contract Mismatches:** Several controllers/services pass notification types (`APPOINTMENT_UPDATE`, `HEARING_UPDATE`, `HEARING_REMINDER`, `TASK_ASSIGNED`, `DOCUMENT_REQUESTED`) or `AuditLog` action (`HEARING_UPDATED`) outside schema enums; `taskController`/`documentRequestController` pass `{ userId, title, ... }` instead of `{ recipient, type, message }`.
6. **AI History Aggregation Casting:** `aiController.getHistory` uses `$match: { userId: req.user.id }` (string vs `ObjectId` — Mongoose does not auto-cast inside `aggregate()`).
7. **Other Schema Field Mismatches:** `caseHealthService` reads `h.hearingDate` instead of `h.date` (and `Case` lacks `healthScore` field); `lawyerWorkspaceController.getDashboard` queries `appointmentDate` instead of `preferredDate`/`confirmedDate`; `authController.exportUserData` queries `uploadedBy` instead of `citizenOwner`; `lawyerRecommendationService` checks non-existent `lawyer.rating`; `caseController.createCase` defaults `'Medium'` vs enum `'MEDIUM'`; `caseWorkflowService` includes `'Adjourned'`/`'Cancelled'` not in `Case.status` enum.
8. **Duplicate Reminders:** `reminderEngine.js` calls `notificationService.createNotification` (which sends email+WhatsApp+Telegram) and then explicitly calls `sendEmail`/`sendWhatsApp` again; deadline dedup uses `legalCase._id` instead of individual deadline ID.
9. **Password Regex Flag (`authRoutes.js`):** Case-insensitive `"i"` flag weakens the separate uppercase/lowercase lookaheads.
10. **Security Hardening Gaps (Prototype-Level):** Hardcoded fallback secrets for `JWT_SECRET`/`DOCUMENT_ENCRYPTION_KEY`; unauthenticated static `/uploads` mount; wide-open `cors()`; unescaped `new RegExp(q, 'i')` in `searchRoutes.js` (ReDoS risk); plaintext 2FA OTP generated with `Math.random()` + hardcoded dev email redirect; legacy `zip20` ZIP encryption with predictable name+DOB password; single fixed `.tmp.decrypted` temp filename (race condition under concurrent downloads); missing `roleMiddleware` on `hearingRoutes.js` and missing `enforceLawyer` on 4 `lawyerWorkspaceController` handlers; `express-mongo-sanitize`/`xss-clean` disabled for Express 5; `axios` missing from `server/package.json`.
11. **Minor Cleanup:** `CaseUpdate.js` unused; `courtOrderController.deleteCourtOrder` leaves PDFs on disk; `aiController.explainDocument` stores bare filename instead of `/uploads/documents/...`; `calendarRoutes`, `hearingRoutes`, `searchRoutes` contain inline DB logic (MVC deviation).

**Frontend:**
1. **Response Unwrapping Bug (`api.js` vs callers):** `api.js` returns `response.data`, so `GlobalSearch.jsx` calling `res.data.data` evaluates to `undefined` (similar double-`.data` pattern appears in `ActionCenter`, `LawyerProfile`, `SavedLawyers`, `AccountSecurity`, `MatterTimeline`).
2. **Missing `notifySuccess` import/destructure** in `LawyerAppointments.jsx` (throws ReferenceError on accept/reject).
3. **Missing `bootstrap-icons` package/CSS:** 15+ files reference `bi bi-*` classes without loading Bootstrap Icons.
4. **Role-aware Link Hardcoding:** `GlobalSearch.jsx` routes case/doc links to `/citizen/...` even for lawyers; `LegalMatterDetail.jsx` hardcodes `isLawyer={false}` on `<ChatBox>` and citizen back link.
5. **Minor Mismatches:** `LawyerOnboarding.jsx` calls `PUT /lawyers/profile` vs `LawyerProfile.jsx` `PUT /lawyer/profile`; `DocumentExplanation.jsx` allows images in `accept` attribute but rejects non-PDFs and says "Max 10MB" while checking 50MB; `Messages.jsx` "Mark as Read" menu item is toast-only; `CitizenDashboard.jsx` `upcomingHearings` toggle renders nothing; `CompareDocumentsPanel.jsx`, `3d/Scene.jsx`, `3d/LegalIndiaLogo.jsx`, `MyCases.jsx`, `CaseDetail.jsx` are unused/unmounted; `api.js` lacks global 401 redirect.

### 16.4 Future Scope
- Replace local `/uploads` with **AWS S3 / GCS** (signed URLs) and decrypt-on-the-fly for AI analysis.
- Replace HTTP polling with **Socket.io / WebSockets** for true push chat and live notifications.
- Upgrade static 10-case TF-IDF to a **Vector Database (RAG)** with embeddings covering thousands of Indian Kanoon judgments and **BNS/BNSS/BSA** statutes.
- Add **Razorpay / Stripe** consultation payments and invoices.
- Upgrade `zip20` to AES-256 ZIP or in-browser Web Crypto streaming; move to `crypto.randomInt` + hashed OTPs; add Redis token blacklist & refresh tokens.
- Implement real forgot/reset password endpoints and automated Jest/Supertest/Playwright test suites.
- Support multilingual vernacular Indian languages (Kannada, Hindi, Tamil, Telugu, Marathi).

---

## 17. End-to-End User Journeys (Citizen, Lawyer, Admin)

1. **Citizen Journey:** Register -> Login (email 2FA OTP) -> Create Legal Matter (`Case`) -> Upload encrypted Documents (AES-256-GCM + SHA-256) -> Upload Court Order PDF -> Parallel Gemini analysis + downloadable PDF summary -> Run AI Readiness / Evidence / Roadmap / Health Score -> Check TF-IDF Similar Cases & Legal Dictionary -> Discover/filter Advocates or AI Recommendations -> Book Appointment (smart Sunday/holiday/9–7 rules) -> Video Call via Jitsi / Chat in Messages Hub -> Share Documents securely -> Track Hearing Updates & Hourly Reminders -> Leave Verified 5-dimension Review after `Completed` appointment.
2. **Lawyer Journey:** Register -> Forced Onboarding (`isProfileComplete: true`, mandatory DOB & Bar Council No.) -> Set 7-day Availability -> Review & Accept Appointments (auto-assigned to `Case.assignedLawyer`) -> View Client Directory & Assigned Matters -> Add Private/Shared Notes & Hearing Updates -> Create Tasks & Document Requests -> Access Shared Documents (View inline or download DOB-protected ZIP) -> Conduct Jitsi Video Consultations & Chat -> Export Complete Case PDF.
3. **Admin Journey:** Login -> View Platform KPIs & Recharts Matter-Status Donut Chart -> Verify/Approve/Suspend Advocates -> Moderate (Hide/Restore) or Delete Reviews.

---

## 18. VTU Major Project Viva Preparation Cheat Sheet & Key Q&A

### Key Numbers to Remember Cold
- **19** Mongoose models, **21** route files, **18** controllers, **19** services, **12** AI prompt templates, **5** middleware files
- **41** frontend page JSX files (39 routed), **65** component JSX files, **5** layouts, **3** contexts
- **Encryption:** `AES-256-GCM` (random 16-byte IV + auth tag) + `SHA-256` integrity hash + `zip20` password-protected ZIP (`FIRST4_NAME + DDMMYYYY`)
- **AI Fallback Chain:** `gemini-3.5-flash` -> `gemini-2.5-flash` -> `gemini-2.5-pro` -> `gemini-1.5-flash` -> `gemini-1.5-pro`
- **Cron Schedule:** `0 * * * *` (hourly) checking a `[23h, 25h]` look-ahead window
- **Polling Intervals:** Chat & Contacts = `5s`; Notifications = `30s`
- **Calendar Rules:** No Sundays, no `01-01/01-26/08-15/10-02/12-25`, hours `09:00–18:59` only
- **Rate Limiter:** `2000` req / `15 min` per IP | **JWT Expiry:** `7 days` | **OTP Expiry:** `10 min` | **Upload Cap:** `50 MB` (`15 MB` for Court Order controller check)

### Likely Viva Questions & Strong Technical Answers

1. **Q: Why MERN stack instead of Django/Spring Boot?**
   - *A:* Unified JavaScript/JSON end-to-end across React 19, Express 5, and MongoDB; non-blocking async I/O handles concurrent AI API calls (`Promise.all` for 4 court order prompts), file streaming (`pdfkit`, `archiver`), and polling efficiently; flexible MongoDB schemas suit evolving legal data (embedded deadlines, dynamic `refPath` reminders, AI JSON objects).

2. **Q: Why did you choose AES-256-GCM instead of AES-256-CBC?**
   - *A:* GCM provides **Authenticated Encryption (AEAD)** — besides confidentiality via a 256-bit key and unique random 16-byte IV per file, it produces an `authTag` that detects ciphertext tampering during decryption, which we pair with a `SHA-256` plaintext digest verified on every download.

3. **Q: How does your precedent case matcher work without a vector database?**
   - *A:* `similarityService.js` implements pure-JS **TF-IDF + Cosine Similarity** over `legal_cases.json`: lowercase/punctuation-stripped tokens (`length > 2`), term frequency normalized by document length, IDF $\ln(N/df)$, and cosine angle dot-product score converted to a 0–100% match.

4. **Q: Why do you use 5-second HTTP polling instead of WebSockets/Socket.io?**
   - *A:* HTTP polling keeps the Express 5 REST backend stateless and deployment-simple (works behind standard proxies without sticky WebSocket sessions). Socket.io is planned in future scope for sub-second push messaging and typing indicators.

5. **Q: How do you handle Gemini API rate limits or downtime?**
   - *A:* `geminiService.js` wraps calls in `executeWithFallback()`, cycling through 5 Gemini models only on `429`/`503`/`quota`/`limit`/`overloaded` errors. If `GEMINI_API_KEY` is missing or all quotas are exhausted, it returns safe Demonstration Mode responses/JSON matching the frontend schema so the app never crashes.

6. **Q: How does `CourtOrder` AI processing stay fast?**
   - *A:* `courtOrderAIService.js` extracts text with `pdf-parse` v2, prepares base64 `inlineData` for Gemini Vision OCR (handling scanned PDFs), and fires all 4 structured JSON prompts **concurrently via `Promise.all()`** instead of sequentially, cutting latency ~4×.

7. **Q: Why are `express-mongo-sanitize` and `xss-clean` commented out in `app.js`?**
   - *A:* In **Express 5**, `req.query` became a read-only getter property. Those older Express 4 libraries attempt to reassign `req.query` directly and throw runtime `TypeError`s. Mitigations currently rely on Mongoose strict schemas, `express-validator`, `helmet`, and React's auto-escaping JSX (with Express 5-compatible sanitization planned next).

8. **Q: Why use Jitsi (`@jitsi/react-sdk`) instead of building raw WebRTC?**
   - *A:* Raw WebRTC requires signaling servers, STUN/TURN infrastructure, NAT traversal, and multi-party SFU scaling. Embedding Jitsi (`jitsi.riot.im`) gives encrypted browser video/audio rooms keyed by `LegalIndia_Case_${caseId}` reliably inside React.

9. **Q: How do you prevent fake reviews?**
   - *A:* `reviewController.createReview` verifies the citizen owns a **`Completed`** `Appointment` with that lawyer, and `Review.js` enforces a MongoDB **compound unique index** `{ citizenId: 1, appointmentId: 1 }`.

10. **Q: How does your `Reminder` engine avoid spamming duplicate alerts?**
    - *A:* `reminderEngine.js` runs hourly via `node-cron` (`0 * * * *`) on a `[23h, 25h]` window and checks the `Reminder` collection (`status: 'SENT'`, dynamic `refPath`) before sending; once dispatched, it logs a `SENT` record.

11. **Q: Explain how `notificationService` supports Telegram without a separate UI flow.**
    - *A:* Users enter their `telegramChatId` in Profile settings. Whenever `communicationService.sendEmail()` runs, it looks up the recipient by email and, if `telegramChatId` is present, automatically mirrors the alert via `axios.post` to the Telegram Bot API alongside SMTP email and Twilio WhatsApp.

12. **Q: Does Legal India replace lawyers?**
    - *A:* No — every AI prompt, the `CourtOrder.aiConfidenceNote` default, and the UI disclaimers strictly frame outputs as **educational legal information** and encourage consulting a verified advocate.
