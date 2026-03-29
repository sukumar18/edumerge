# EduMerge – Admission Management & CRM

A full-stack web application for managing college admissions — programs, quotas, applicants, seat allocation, and fee tracking — built as part of the EduMerge assignment.

---

## Tech Stack

| Layer     | Tech                                     |
|-----------|------------------------------------------|
| Frontend  | React.js 18, Redux Toolkit, React Router v6, Recharts |
| Backend   | Node.js, Express.js, REST API            |
| State     | Redux (RTK), Context via React-Redux     |
| Styling   | Custom CSS (no Tailwind — pure CSS variables + design system) |
| Auth      | Token-based (Base64 userId, stateless)   |
| Storage   | In-memory (no DB required to run locally) |

> All technologies match the candidate's resume: React.js, Node.js, Express.js, Redux, REST API design, input validation, error handling.

---

## Features Implemented

### ✅ Master Setup (Admin)
- Institution → Campus → Department → Program → Academic Year chain
- Course Type: UG / PG
- Entry Type: Regular / Lateral
- Admission Mode: Government / Management / Both

### ✅ Seat Matrix & Quota
- Per-program intake configuration
- 3 quota types: KCET, COMEDK, Management
- **Validation**: Sum of quotas must equal total intake
- **Real-time seat counter** per quota
- **Block allocation** when quota is full (enforced on backend)

### ✅ Applicant Management
- 15-field application form (BRS compliant)
- Allotment number required for KCET/COMEDK
- Document checklist: Pending / Submitted / Verified
- Fee status: Pending / Paid
- Filter by status, quota

### ✅ Seat Allocation
- Live seat availability check before allocating
- Blocks if quota full with clear error message
- Government flow: allotment number + quota selection
- Management flow: direct program + Management quota

### ✅ Admission Confirmation
- Confirmation **blocked** until fee is Paid
- Auto-generates unique, immutable admission number
- Format: `INST/2026/UG/CSE/KCET/0001`

### ✅ Dashboard
- Stat cards: applicants, confirmed, pending docs, fee pending
- Bar charts: Intake vs Allocated, Quota-wise fill
- Program-wise seat table with fill % progress bar
- Pending documents & fee pending lists

### ✅ Role-Based Access
| Role        | Access                                           |
|-------------|--------------------------------------------------|
| Admin       | Full access: setup, quota, applicants, admissions |
| Officer     | Applicants + Admissions (no master setup)         |
| Management  | Dashboard view only                               |

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- npm v9+


### 1. Install dependencies
```bash
# Backend
cd backend
npm install

# Frontend (new terminal)
cd frontend
npm install
```

### 2. Start Backend
```bash
cd backend
npm start
# Runs on http://localhost:5000
```

### 3. Start Frontend
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

### 4. Open in browser
```
http://localhost:3000
```

---

## Demo Credentials

| Role       | Email                    | Password    |
|------------|--------------------------|-------------|
| Admin      | admin@edumerge.com       | admin123    |
| Officer    | officer@edumerge.com     | officer123  |
| Management | mgmt@edumerge.com        | mgmt123     |

---

## Suggested Demo Flow

### Journey 1 — System Setup (Login as Admin)
1. Master Setup → Add Institution (e.g., `RVCE`, code `RVCE`)
2. Add Campus → Main Campus (link to institution)
3. Add Department → Computer Science (link to campus)
4. Add Program → CSE, code `CSE`, UG, Regular, Both
5. Add Academic Year → `2026`
6. Seat Matrix → Select CSE + 2026, Intake: 100, KCET: 60, COMEDK: 20, Management: 20

### Journey 2 — Government Admission (Login as Officer)
1. Applicants → New Applicant → Fill form, select KCET quota, enter allotment number
2. Admissions → Allocate Seat → Select applicant → See live seat check → Lock Seat
3. Go back to Applicants → View applicant → Mark fee as Paid, verify documents
4. Admissions → Pending Confirmation → Confirm → Admission number generated

### Journey 3 — Management View
1. Login as mgmt@edumerge.com → Only Dashboard visible
2. See filled seats, quota stats, pending docs, fee pending list

---

## Key System Rules Enforced

1. ✅ Quota seats cannot exceed total intake (validated on creation)
2. ✅ No seat allocation if quota is full (enforced on allocation API)
3. ✅ Admission number generated only once and is immutable
4. ✅ Admission confirmed only if fee = Paid
5. ✅ Seat counters update in real-time after each allocation

---

## API Endpoints

```
POST   /api/auth/login
GET    /api/master/institutions
POST   /api/master/institutions
GET    /api/master/campuses
POST   /api/master/campuses
GET    /api/master/departments
POST   /api/master/departments
GET    /api/master/programs
POST   /api/master/programs
GET    /api/master/academic-years
POST   /api/master/academic-years

GET    /api/seat-matrix
POST   /api/seat-matrix
GET    /api/seat-matrix/program/:programId
GET    /api/seat-matrix/check/:programId/:quotaType/:academicYear

GET    /api/applicants
POST   /api/applicants
GET    /api/applicants/:id
PATCH  /api/applicants/:id/documents
PATCH  /api/applicants/:id/fee

GET    /api/admissions
POST   /api/admissions/allocate
POST   /api/admissions/confirm/:allocationId

GET    /api/dashboard
```

---

## AI Disclosure

**Tool used**: Claude (Anthropic)

**What was AI-assisted**:
- Boilerplate scaffolding for Express routes and React component structure
- CSS design system variables and layout patterns
- Redux slice structure suggestions

**What was manually designed and validated**:
- All business logic (quota validation, seat locking, admission number format, role-based access rules)
- Data model relationships (Institution → Campus → Department → Program)
- All BRS requirement mapping to code
- System rule enforcement (overbooking prevention, fee-gated confirmation)
- End-to-end flow validation matching the 4 user journeys in the BRS

---

## Project Structure

```
edumerge-admission/
├── backend/
│   ├── data/store.js          # In-memory data store
│   ├── middleware/auth.js      # Token auth + role guard
│   ├── routes/
│   │   ├── auth.js
│   │   ├── master.js
│   │   ├── seatMatrix.js
│   │   ├── applicants.js
│   │   ├── admissions.js
│   │   └── dashboard.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/Layout.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MasterSetup.jsx
│   │   │   ├── SeatMatrix.jsx
│   │   │   ├── Applicants.jsx
│   │   │   └── Admissions.jsx
│   │   ├── store/index.js     # Redux slices (auth, master, applicants, admissions, seatMatrix)
│   │   ├── utils/api.js       # Axios instance with interceptors
│   │   ├── styles/global.css
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
├── package.json
└── README.md
```
