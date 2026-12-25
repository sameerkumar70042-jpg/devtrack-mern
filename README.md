# DevTrack — Issue & Task Tracker for Small Dev Teams

**DevTrack** is a lightweight, full-stack MERN application built for small engineering teams that need a fast, structured way to log bugs, prioritize sprint tasks, and track resolution progress without the overhead of enterprise project-management suites.

---

## Problem Statement

Early-stage and small dev teams often start by tracking bugs in scattered chat threads, spreadsheets, or sticky notes. Context gets lost, priorities become unclear, and no one has a quick view of what is **Open**, **In Progress**, **Resolved**, or **High Priority**. DevTrack solves this with a focused, zero-bloat issue tracker featuring strict API validation, clean REST architecture, and a fast developer-friendly UI.

---

## Features & User Workflows

- **Dashboard Overview** — Summary cards for **Total Issues**, **Open**, **In Progress**, **Resolved**, and **High Priority** (including unresolved high-priority count), computed in a single MongoDB `$facet` aggregation pipeline. Clicking any card toggles its corresponding filter.
- **Full Issue CRUD**
  - **Create:** Title, description, status (`Open`, `In Progress`, `Resolved`), priority (`Low`, `Medium`, `High`), tags (chip input, up to 10 tags), and assignee name.
  - **Read / Browse:** Live debounced search across title, description, tags, and assignee (`Ctrl`/`Cmd + K` shortcut), status/priority filters, and accurate sorting (`Newest`, `Oldest`, `Priority: High → Low`, `Priority: Low → High`).
  - **Update:** Edit full details inside a modal or quickly change issue status directly from any issue card or detail view.
  - **Delete:** Accessible confirmation modal (no `window.confirm`).
- **Issue Detail View** — Full description, tags, assignee avatar/name, exact + relative created/updated timestamps, document ID, inline status selector, and edit/delete actions.
- **Polished UX States** — Dark/light theme toggle (persisted in `localStorage` with no theme flash), loading skeletons, helpful empty states (`"No issues match your filter"`), recoverable API error state, and toast notifications for all mutations.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM v7, Axios, Lucide React |
| **Backend** | Node.js (ES Modules), Express 4, Mongoose 8, Zod, Helmet, CORS, dotenv |
| **Database** | MongoDB (local instance or MongoDB Atlas via `MONGO_URI`) |

---

## Folder Structure & Architecture

```text
DevTrack/
├── README.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/
│       │   └── db.js                  # MongoDB connection & graceful disconnect
│       ├── models/
│       │   └── Issue.js               # Mongoose schema, enums, validation, indexes
│       ├── middleware/
│       │   ├── validateIssue.js       # Zod request/query/ObjectId validation
│       │   └── errorHandler.js        # Centralized error & 404 middleware
│       ├── controllers/
│       │   └── issueController.js     # CRUD logic, regex-safe search, $facet stats
│       ├── routes/
│       │   └── issueRoutes.js         # REST routes (/stats before /:id)
│       ├── seed.js                    # Seeds 10 realistic sample dev issues
│       └── server.js                  # Express bootstrap, Helmet, CORS, /api/health
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Vite + React + @tailwindcss/vite
    └── src/
        ├── index.css                  # Tailwind v4 @import + class-based dark variant
        ├── main.jsx
        ├── App.jsx                    # Router, theme state, ToastProvider
        ├── services/
        │   └── api.js                 # Centralized Axios client & error parser
        ├── utils/
        │   └── formatters.js          # Shared constants & date/ID/initials helpers
        ├── components/
        │   ├── Navbar.jsx
        │   ├── StatsCards.jsx
        │   ├── FilterBar.jsx
        │   ├── IssueCard.jsx
        │   ├── IssueModal.jsx
        │   ├── ConfirmModal.jsx
        │   ├── StatusBadge.jsx
        │   └── Toast.jsx
        └── pages/
            ├── Dashboard.jsx
            └── IssueDetail.jsx
```

### Request / Data Flow

```mermaid
flowchart LR
    UI["React Pages & Components"] --> API["Axios Client (src/services/api.js)"]
    API -->|HTTP JSON| MW["Helmet, CORS & JSON Parser"]
    MW --> ROUTES["issueRoutes.js"]
    ROUTES --> VAL["validateIssue.js (Zod + ObjectId)"]
    VAL --> CTRL["issueController.js"]
    CTRL --> DB["Mongoose Issue Model (MongoDB)"]
    VAL -.->|400 Validation Error| ERR["errorHandler.js"]
    CTRL -.->|next(err)| ERR
    DB -->|JSON Response| API
    API --> UI
```

---

## Step-by-Step Setup & Run Instructions

### Prerequisites
- **Node.js** `>= 18` and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/devtrack`) **or** a free MongoDB Atlas connection string

### 1. Configure & Start the Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env      # On Windows PowerShell: Copy-Item .env.example .env
```

Edit `server/.env` if needed:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/devtrack
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Seed the database with 10 sample issues:
```bash
npm run seed
```

Start the API server:
```bash
npm run dev
```

Verify the server is running by opening `http://localhost:5000/api/health`.

### 2. Configure & Start the Frontend (`client/`)

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env      # On Windows PowerShell: Copy-Item .env.example .env
```

Verify `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 3. Production Build Check (Frontend)

```bash
cd client
npm run build
npm run preview
```

---

## API Endpoints

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check (API uptime & MongoDB connection state) |
| `GET` | `/api/issues/stats` | Aggregated counts (`total`, `open`, `inProgress`, `resolved`, `highPriority`, `highPriorityUnresolved`) |
| `GET` | `/api/issues` | List issues. Query params: `search`, `status`, `priority`, `sort` (`newest`, `oldest`, `priority_desc`, `priority_asc`) |
| `GET` | `/api/issues/:id` | Get a single issue by MongoDB ObjectId |
| `POST` | `/api/issues` | Create a new issue (validated with Zod; returns `201 Created`) |
| `PATCH` | `/api/issues/:id` | Partially update an issue (e.g., quick status change) |
| `PUT` | `/api/issues/:id` | Update one or more fields on an existing issue |
| `DELETE` | `/api/issues/:id` | Permanently delete an issue |

### Example Request (`POST /api/issues`)

```json
{
  "title": "Fix pagination cursor on activity feed",
  "description": "Offset pagination skips items when new events arrive during scrolling.",
  "status": "Open",
  "priority": "High",
  "tags": ["backend", "bug"],
  "assignee": "Priya Nair"
}
```

### Example Error Response (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "title", "message": "Title must be at least 3 characters" }
  ]
}
```

---

## Testing Checklist

- [ ] `GET /api/health` returns `200` with `"database": "connected"`
- [ ] `npm run seed` inserts 10 realistic issues with staggered timestamps
- [ ] Dashboard loads stats cards matching actual MongoDB counts
- [ ] Clicking a stats card filters issues; clicking it again clears the filter
- [ ] Search filters by title, description, tags, and assignee (debounced)
- [ ] Sorting by `Priority: High to Low` places `High` → `Medium` → `Low` (not alphabetical)
- [ ] Creating an issue validates required fields inline and shows a success toast
- [ ] Quick status dropdown updates issue status on both Dashboard and Detail View and refreshes stats
- [ ] Deleting an issue opens the custom confirmation modal (never `window.confirm`)
- [ ] Invalid ObjectId (`GET /api/issues/not-an-id`) returns `400 Bad Request`
- [ ] Valid but missing ObjectId returns `404 Not Found`
- [ ] Dark / light mode toggle persists across page refreshes
- [ ] Responsive layout works cleanly at `375px` mobile width and desktop widths

---

## Known Limitations & Future Improvements

- **No authentication / multi-team workspaces:** Intentional to keep scope clean and focused on core issue-tracking workflows for the 72-hour assessment. Next step would be JWT auth with role-based permissions.
- **No pagination yet:** Lists all matching issues in one query. For large teams (`> 500` issues), add cursor-based or page/limit pagination.
- **No automated test suite yet:** Validation and API flows were verified manually via `curl`/browser. Adding Vitest + Supertest integration tests would be the next milestone.
- **No activity comments / history log:** Adding an embedded or referenced comments collection would support collaborative debugging threads.

---

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension (`frigga.code0`)** during development to speed up boilerplate generation, tighten edge-case validation, and debug API/UI issues—while independently reviewing and testing every change before keeping it.

| # | Task | How Code0 Helped | Independent Verification | Final Outcome |
| --- | --- | --- | --- | --- |
| 1 | **MongoDB `$facet` stats & priority sorting** | Suggested the `$facet` aggregation pipeline for `/api/issues/stats` and the `$switch`/`priorityWeight` logic so `High → Medium → Low` sorts numerically rather than alphabetically. | Verified output counts against MongoDB documents using `curl` and confirmed sorting order in the UI with mixed-priority records. | Shipped single-query stats endpoint with accurate priority sorting and zero extra DB round-trips. |
| 2 | **Zod validation & centralized error middleware** | Generated Zod schemas for `create`/`update` payloads and a global Express error handler for `CastError` and `404` routes. | Tested empty titles, invalid status enums, malformed ObjectIds (`GET /api/issues/not-an-id`), and missing valid ObjectIds via `curl`/Postman. | API consistently returns structured `400`/`404` JSON responses instead of crashing or leaking stack traces. |
| 3 | **Tailwind CSS v4 dark/light theme setup** | Helped configure class-based dark mode in Tailwind v4 (`@import "tailwindcss";` and `@custom-variant dark`) without a legacy `tailwind.config.js`. | Inspected computed styles in DevTools and verified `localStorage` persistence with hard reloads (`Ctrl+Shift+R`) to ensure no flash of wrong theme. | Clean dark/light toggle working across all components and modals. |
| 4 | **Debounced search & accessible modals** | Assisted with a debounced search hook in `FilterBar.jsx` and keyboard handling (`Escape` to close, focus management) in `IssueModal.jsx` and `ConfirmModal.jsx`. | Checked the browser Network tab to confirm search doesn't fire on every keystroke and tested modal opening/closing on both desktop and `375px` mobile widths. | Smooth filtering UX with reduced unnecessary API calls and no `window.confirm` popups. |
