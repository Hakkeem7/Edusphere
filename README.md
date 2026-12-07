# EduSphere AI — Student Intelligence, Development, and Personalized Learning Platform

> **Tagline:** Every Student Has a Story. Every Potential Deserves to Be Discovered.

EduSphere AI is an educational technology (EdTech) platform designed to consolidate fragmented academic records, demonstrated skills, personal learning reflections, and goals into a unified, authenticated student intelligence profile.

An evidence-grounded AI assistant retrieves authoritative educational records, explains academic progress, identifies documented strengths, and recommends personalized learning activities with explainable formulas.

---

## 1. Information Provenance System

EduSphere AI enforces strict data provenance so users never confuse official facts with unverified claims:

- **VERIFIED FACT:** Supported by an authoritative school assessment, state competition, or faculty-certified portfolio artifact.
- **STUDENT-REPORTED:** Self-declared interests, exploratory activities, and learning reflections written by the student.
- **TEACHER-OBSERVED:** Recorded directly by an authorized faculty educator or advisor.
- **AI-GENERATED:** Tentative educational hypotheses and activity recommendations, transparently labeled with confidence scores and reasoning.

---

## 2. Platform Architecture & Modules

```
EduSphere AI
├── Public Landing Page (Hero with atmosphere effect, Problem/Solution, Workflow, Trust)
├── Authentication & RBAC (Student, Teacher, Parent, Admin)
├── Student Intelligence Profile (13-section structured portfolio)
├── Academic Records Management (Deterministic GPA, percentages, trends, and Chart.js)
├── Skills Portfolio (Faculty verification workflow, repository artifact links)
├── Daily Journal & Reflections (6 prompt categories, tags, private diary vault)
├── Recommendation Engine (Explainable 4-component weighted scoring formula)
├── AI Assistant & Voice Intelligence (Gemini 3.8 Flash, Search Grounding, Gemini 3.8 Flash TTS)
├── Data Ingestion & Export (CSV upload with validation preview, CSV export, JSON schema, PDF report)
├── Portable Profile Transfers (Inter-school record transfer protocol with security tokens)
└── Administrative Governance (Dual LLM provider switch: Gemini vs Ollama, audit logs, retention)
```

---

## 3. Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 with custom atmospheric sky tokens (`#F0F9FF`, `#0284C7`, `#38BDF8`, `#0C1B33`), Lucide Icons, Chart.js & React-Chartjs-2.
- **Backend:** Node.js Express server (`server.ts`) with mounted Vite middleware in development mode (`tsx server.ts`).
- **AI Models:**
  - `gemini-3.8-flash`: Multiturn chat grounded with real-time Google Search and server-side database tool authorization.
  - `gemini-3.8-flash-tts`: Text-to-Speech audio synthesis with prebuilt `Kore` voice persona.
- **Persistence:** Relational JSON database engine (`data/edusphere_db.json`) with bcrypt password hashing, foreign keys, transactions, and reset capabilities.
- **Document Generation:** Client & server-side `jsPDF` for formatted academic reports.

---

## 4. Demo Accounts (One-Click Login)

The app includes instant demo pills for testing all 4 user roles:

| Role | Email | Password | Context |
|---|---|---|---|
| **Student** | `alex.chen@edusphere.edu` | `student123` | Alex Chen (Grade 11, ID: `STU-2024-089`, GPA: 3.84) |
| **Teacher** | `sarah.jenkins@edusphere.edu` | `teacher123` | Sarah Jenkins, M.Ed. (AP Computer Science Faculty) |
| **Parent** | `david.chen@edusphere.edu` | `parent123` | David Chen (Authorized Parent of Alex Chen) |
| **Admin** | `dr.morrison@edusphere.edu` | `admin123` | Dr. Evelyn Morrison (Dean & Administrator) |

---

## 5. Local Setup & Startup Instructions

### Prerequisites
- Node.js (v18 or v20+)
- npm

### Installation
```bash
# Clone or navigate to the repository directory
cd edusphere-ai

# Install dependencies
npm install

# Start development server on port 3000
npm run dev
```

### Windows PowerShell
```powershell
npm install
npm run dev
```

The application will be accessible at: `http://localhost:3000`

---

## 6. Environment Configuration

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Key variables:
- `GEMINI_API_KEY`: Your Google Gen AI API key (auto-injected in AI Studio Build).
- `GEMINI_MODEL`: `gemini-3.8-flash`
- `LLM_PROVIDER`: `gemini` (default) or `ollama` (toggleable in Admin settings).
- `OLLAMA_BASE_URL`: `http://localhost:11434`
- `OLLAMA_MODEL`: `llama3:8b`
- `PORT`: `3000`

---

## 7. Key REST API Endpoints

- `GET /api/health` — System status, active provider, database health
- `POST /api/auth/login` — Account sign in returning JWT token
- `POST /api/auth/register` — Role-based user registration
- `GET /api/auth/me` — Authenticated session check
- `GET /api/students` — Role-filtered student list
- `GET /api/students/:id` — Full 13-section student profile
- `POST /api/academics` — Add official assessment score (Teacher/Admin only)
- `GET /api/academics/trends` — Deterministic academic averages and trends
- `GET /api/reflections` — Retrieve journal entries (respects student private vault)
- `POST /api/reflections` — Add reflection with 6 prompts and tags
- `PUT /api/skills/:id/verify` — Faculty certification of evidence artifact
- `GET /api/recommendations` — Scored opportunities with explainable formula
- `POST /api/chat` — Grounded AI Assistant with tool calls and Google Search
- `POST /api/tts` — Audio speech generation with `gemini-3.8-flash-tts`
- `POST /api/import/csv-preview` — Parse, validate, and preview CSV records
- `POST /api/import/csv-commit` — Commit valid CSV records to database
- `GET /api/export/csv` — Download records as CSV
- `GET /api/export/json` — Export portable schema v1.2.0
- `POST /api/transfers` — Initiate inter-institutional profile transfer
- `GET /api/audit` — Immutable event audit log (Admin only)
- `PUT /api/admin/institution` — Update LLM provider (Gemini / Ollama)
