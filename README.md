# HireFlow — Full-Stack Internship & Hiring Platform

**HireFlow** is a production-ready MERN stack Applicant Tracking System (ATS) and internship portal built with role-based workspaces for **Candidates**, **Recruiters**, and **Platform Admins**. It combines real-time skill matching, cloud PDF resume hosting, a visual 4-stage hiring pipeline, interview scheduling, CSV candidate exports, and automated email alerts.



> Live Demo: `https://your-hireflow-app.vercel.app` *(Update after Vercel deployment)*  
> **Backend API Health:** `https://your-hireflow-api.onrender.com/api/health` *(Update after Render deployment)*  
> *Note: Hosted on Render's free tier—initial requests after 15 minutes of inactivity may take 30–50 seconds to wake up.*

---

## Instant Demo Access (1-Click Login)

The Login page includes **1-Click Demo Access** buttons so reviewers can explore all three role-based workspaces immediately, or sign in manually using the credentials below:

| Role | Account Name | Email | Password | Highlights to Try |
| :--- | :--- | :--- | :--- | :--- |
| **Candidate** | Alex Rivera | `candidate@hireflow.com` | `Demo@1234` | Live Skill Match %, Slide-Over Job Drawer, Saved Jobs, 1-Click Apply, 4-Stage Pipeline Stepper |
| **Recruiter** | Priya Sharma (Amazon) | `recruiter@amazon.com` | `Demo@1234` | Post Jobs, Review Resumes, Schedule Interviews + Brevo Emails, Export Applicants CSV, Analytics |
| **Super Admin** | Jordan Lee | `admin@hireflow.com` | `Demo@1234` | Platform Charts, Company Verification Toggle, Global Applicants Directory & Resume PDFs |

*Tip: Register a fresh **Candidate** account with your own email address to test receiving live HTML interview & status notification emails directly in your inbox.*

---

## Engineering Highlights

* **Cross-Domain HttpOnly JWT Authentication:** Uses `httpOnly`, `secure`, and `sameSite: "none"` cookies in production with Express `trust proxy` enabled for seamless cross-origin sessions between Vercel and Render.
* **Three-Tier Role-Based Access Control (RBAC):** Dedicated backend middleware (`authMiddleware`, `roleMiddleware`) and frontend route guards (`ProtectedRoute`, `RoleRoute`) isolate Candidate, Recruiter, and Admin capabilities.
* **Live Skill Match Scoring:** Automatically compares a candidate's profile skills against each role's required stack to compute match percentages, progress bars, and matched-skill tags inside job cards and the slide-over detail drawer.
* **Cloud Resume Hosting & 1-Click Apply:** Uploads PDF resumes directly to **Cloudinary**; candidates can save a default resume on their profile and apply to roles in one click without re-uploading.
* **Non-Blocking Transactional Emails via Brevo REST API:** Sends styled HTML emails with meeting links, scheduled timestamps, and recruiter notes over HTTPS (port 443)—avoiding outbound SMTP port blocks on cloud free tiers while ensuring database updates never fail if email delivery is unavailable.
* **Zero-Dependency Client CSV Export:** Recruiters can export applicant pipelines (contact info, skills, status, interview details, and Cloudinary resume URLs) to `.csv` directly in the browser.

---

## Role-Based Features

### Candidate Workspace
* **Modern Job Discovery:** Dark hero banner, debounced keyword search, work-mode filters (`All`, `Remote`, `Hybrid`, `Onsite`), trending skill chips, and pagination.
* **Slide-Over Role Details Drawer:** Inspect full job descriptions, employer details, verified badges, and matched vs. missing skills without leaving the page.
* **Saved Jobs & Profile Hub:** Bookmark roles for later, maintain skills, GitHub/LinkedIn links, and a reusable default PDF resume.
* **Application Pipeline Tracker:** 4-stage visual stepper (`Applied` → `In Review` → `Interview` → `Accepted` / `Not Selected`), interview meeting buttons, and recruiter feedback cards.

### Recruiter Workspace
* **Company & Job Management:** Register company profiles (subject to Admin verification) and publish/manage open roles with custom skill tags and compensation details.
* **Applicant Review & Interview Scheduling:** View candidate resumes and profiles, update hiring stages, attach Google Meet/Zoom links + date/time, and leave personalized feedback that triggers live email notifications.
* **Analytics & CSV Export:** Track application distribution per role and export applicant shortlists to CSV in one click.

### Super Admin Workspace
* **Platform Overview Dashboard:** High-level KPIs and interactive Recharts visualizations tracking users, companies, jobs, and application status breakdowns.
* **Employer Verification Gate:** Approve or revoke company verification status to control which employers appear as verified on the job board.
* **Global Applicants Directory:** Audit all platform applications with direct access to submitted PDF resumes.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Axios, Lucide Icons, Recharts, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), Bcryptjs, Multer, Cookie-Parser, CORS |
| **Database** | MongoDB Atlas |
| **Media & Email** | Cloudinary (PDF Resume Storage), Brevo v3 REST API (Automated HTML Emails) |
| **Deployment** | Vercel (Frontend SPA with `vercel.json` rewrites), Render (Backend Node Web Service) |

---

## Project Structure

```text
Hireflow/
├── client/                         # React + Vite + Tailwind Frontend
│   ├── src/
│   │   ├── api/axios.js            # Axios instance withCredentials + VITE_API_URL
│   │   ├── components/             # Navbar, Footer, ApplyModal, ProtectedRoute, RoleRoute
│   │   ├── context/AuthContext.jsx # Global auth state & session hydration
│   │   ├── pages/                  # Candidate, Recruiter, Admin, Login & Register pages
│   │   ├── utils/uiHelpers.js      # Role routing & badge styles
│   │   ├── App.jsx                 # Routes & Toaster configuration
│   │   └── index.css               # Typography tokens & drawer animations
│   ├── vercel.json                 # SPA catch-all rewrite for React Router
│   └── .env.example
├── server/                         # Node.js + Express + MongoDB Backend
│   ├── config/                     # MongoDB & Cloudinary initialization
│   ├── controllers/                # Auth, User, Company, Job, Application, Analytics, Admin
│   ├── middleware/                 # JWT auth, RBAC role guard, Multer PDF upload, Error handler
│   ├── models/                     # User, Company, Job, Application Mongoose schemas
│   ├── routes/                     # Modular REST API routes
│   ├── utils/                      # generateToken, cloudinaryUpload, sendEmail (Brevo), seedDemo
│   ├── server.js                   # Express app, trust proxy, CORS & route mounting
│   └── .env.example
└── .gitignore
```

---

## Core API Endpoints

| Module | Method & Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register`, `/login`, `/logout` | Public | Cookie-based JWT auth (`HttpOnly`) |
| **Auth** | `GET /api/auth/me` | Authenticated | Hydrate active user session |
| **Profile** | `GET/PUT /api/users/profile`, `POST /api/users/saved-jobs/:id` | Candidate | Update skills, default resume & saved jobs |
| **Companies** | `POST/GET /api/companies` | Recruiter | Create & manage recruiter companies |
| **Jobs** | `GET /api/jobs`, `POST /api/jobs` | Public / Recruiter | Search, filter, paginate & post jobs |
| **Applications** | `POST /api/applications`, `GET /api/applications/my` | Candidate | Apply with uploaded or default PDF resume |
| **Pipeline** | `GET /api/applications/job/:id`, `PATCH /api/applications/:id/status` | Recruiter | Review applicants, schedule interviews & send emails |
| **Analytics** | `GET /api/analytics/recruiter` | Recruiter | Job & pipeline status metrics |
| **Admin** | `GET /api/admin/overview`, `PATCH /api/admin/companies/:id/verify` | Admin | Platform charts, company approvals & global applicants |

---

## Running Locally

### 1. Clone the Repository
```bash
git clone [https://github.com/saanvi221/hireflow.git](https://github.com/saanvi221/hireflow.git)
cd hireflow
```

### 2. Configure Backend (`server/.env`)
```bash
cd server
npm install
```
Create `server/.env` using `server/.env.example`:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

BREVO_API_KEY=xkeysib-your-brevo-api-key
BREVO_SENDER_EMAIL=your_verified_sender_email@gmail.com
BREVO_SENDER_NAME=HireFlow
```

*(Optional)* Seed the 3 demo accounts and sample verified jobs:
```bash
node utils/seedDemo.js
```

Start the backend server:
```bash
node server.js
```

### 3. Configure Frontend (`client/.env`)
In a second terminal:
```bash
cd client
npm install
```
Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---



## Author

**Saanvi Mishra**  
GitHub: [@saanvi221](https://github.com/saanvi221)

---

## License

This project is open-source and available under the [MIT License](LICENSE).
