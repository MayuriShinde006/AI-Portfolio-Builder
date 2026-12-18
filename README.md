# AI Portfolio Builder — Honors Project (v1.0)

> **"Turn your GitHub, LinkedIn, and resume into a professional portfolio — powered by AI."**

A production-style, modern AI SaaS web application that automatically synthesizes developer profiles, repositories, and career experience into high-conversion, ATS-optimized developer portfolios using Google Gemini AI.

---

## 🚀 Key Highlights & Visual Architecture

- **SaaS Aesthetics**: Dark navy/indigo hero section with glowing accents, subtle grid textures, rounded cards, ambient multi-layer shadows, and clean typography (`Plus Jakarta Sans` & `Inter`).
- **Interactive Visual Mockup**: Browser window preview featuring verified skills, auto-extracted GitHub project cards with star counts, and floating badges (AI Score: 98/100, Repos Synced, Resume Parsed).
- **Core Workflow (4-Step Progression)**:
  1. `01 Connect` — GitHub, LinkedIn, and PDF resume upload.
  2. `02 Analyze` — Intelligent profile, repository, and competency extraction.
  3. `03 Generate` — Real-time AI synthesis of project highlights and career summaries.
  4. `04 Publish` — Shareable live link and downloadable clean source code.
- **6 Core Feature Capabilities**:
  - GitHub Analysis
  - AI Profile Analysis
  - Resume Analysis
  - AI Portfolio Generation
  - Portfolio Score (ATS & Recruiter Alignment)
  - Career Suggestions & Gap Analysis
- **Production React Architecture**:
  - Fully responsive with mobile drawer navigation.
  - Client-side routing with React Router DOM:
    - `/` — Premium Landing Page
    - `/create` — Multi-step Portfolio Creation Wizard
    - `/dashboard` — SaaS Management Dashboard with analytics and AI recommendations
    - `/portfolio` — Live Interactive Portfolio Preview with theme switcher (Midnight Navy / Minimalist Light)
- **Scalable Python Flask Backend**:
  - Modular blueprint structure (`/api`, `/api/auth`, `/api/portfolio`, `/api/analysis`).
  - Decoupled services (`ai_service.py` for Gemini, `github_service.py`, `resume_service.py`).
  - MySQL connection utility (`db.py`) and schema models (`User`, `Portfolio`).

---

## 📁 Project Structure

```text
ai-portfolio-builder/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.jsx          # Reusable multi-variant button
│   │   │   │   └── Container.jsx       # Standard responsive container
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx          # Sticky glassmorphism header & mobile drawer
│   │   │   │   └── Footer.jsx          # Multi-column footer with social links
│   │   │   ├── landing/
│   │   │   │   ├── Hero.jsx            # Dark navy hero with Gemini badge & demo modal
│   │   │   │   ├── PortfolioMockup.jsx # Browser window mockup with floating cards
│   │   │   │   ├── HowItWorks.jsx      # 4-step horizontal connected progression
│   │   │   │   ├── FeatureCard.jsx     # Reusable feature card with hover micro-interaction
│   │   │   │   ├── Features.jsx        # 6-card capability showcase
│   │   │   │   └── CTA.jsx             # High-conversion call to action
│   │   │   ├── Button.jsx              # Direct export
│   │   │   ├── Container.jsx           # Direct export
│   │   │   ├── Navbar.jsx              # Direct export
│   │   │   ├── Hero.jsx                # Direct export
│   │   │   ├── HowItWorks.jsx          # Direct export
│   │   │   ├── FeatureCard.jsx         # Direct export
│   │   │   ├── Features.jsx            # Direct export
│   │   │   ├── CTA.jsx                 # Direct export
│   │   │   └── Footer.jsx              # Direct export
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx         # Landing page view
│   │   │   ├── CreatePortfolioPage.jsx # Multi-step creation wizard
│   │   │   ├── DashboardPage.jsx       # User dashboard view
│   │   │   └── PortfolioPreviewPage.jsx# Live interactive portfolio preview
│   │   ├── services/
│   │   │   └── api.js                  # Frontend API client
│   │   ├── App.jsx                     # Router routes definition
│   │   ├── main.jsx                    # Application entry
│   │   └── index.css                   # Tailwind directives & custom utilities
│   ├── index.html                      # HTML template with Google Fonts
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── app.py                          # Flask application factory
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── api.py                      # Health check & status
│   │   ├── auth.py                     # Auth endpoint stubs
│   │   ├── portfolio.py                # Generation & retrieval
│   │   └── analysis.py                 # GitHub & resume analysis
│   ├── services/
│   │   ├── __init__.py
│   │   ├── ai_service.py               # Gemini Generative AI integration stub
│   │   ├── github_service.py           # GitHub REST API extractor stub
│   │   └── resume_service.py           # Resume parsing service stub
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py                     # User data model
│   │   └── portfolio.py                # Portfolio data model
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── db.py                       # MySQL connection helper
│   │   └── response.py                 # Standard JSON response formatters
│   ├── requirements.txt
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## 🛠️ Quickstart Guide

### 1. Prerequisites
- **Node.js** (v18 or newer) & **npm**
- **Python** (v3.10 or newer)
- **MySQL** (for future database persistence)

---

### 2. Running the Frontend

Navigate to the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

The frontend application will start on:
👉 **`http://localhost:3000`**

To test a production build:
```bash
npm run build
npm run preview
```

---

### 3. Setting Up the Backend (Ready for Phase 2 Integration)

Navigate to the `backend` folder:

```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```

The backend server will run on:
👉 **`http://localhost:5000`**

Health check endpoint:
👉 **`http://localhost:5000/api/health`**

---

## 🔒 Environment Configuration

Copy the sample configuration in `backend/.env.example` to `backend/.env`:

```ini
FLASK_APP=app.py
FLASK_ENV=development
PORT=5000
DEBUG=True
SECRET_KEY=your_secure_secret_key

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# GitHub Integration
GITHUB_TOKEN=your_github_personal_token

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ai_portfolio_builder
```

---

## 🧭 Page Routes Overview

| Route | Purpose | Features |
|---|---|---|
| `/` | **Landing Page** | Dark navy hero, Gemini badge, portfolio mockup, How It Works (4 steps), Features (6 cards), CTA, Footer. |
| `/create` | **Portfolio Wizard** | 3-step creation wizard (Connect Profiles, Select Theme, AI Synthesis simulation). |
| `/dashboard` | **Dashboard** | Profile analytics, AI score (98/100), active deployment preview, career gap suggestions. |
| `/portfolio` | **Live Portfolio** | Live interactive portfolio with theme switcher (Dark/Light), projects, experience, contact CTA. |

---

## 📜 Honors Project Engineering Notes
- Designed following clean architecture principles with strict decoupling of presentation, routing, data access, and third-party AI orchestrators.
- Prepared for zero-friction integration with Google Gemini 1.5 Pro/Flash, GitHub REST API v3, PyPDF2 resume parsing, and MySQL persistence.
