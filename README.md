# InsightForge AI 🔮

> **AI-Powered Data Analytics & Insights Platform**  
> Upload your data, get automated EDA, ML-powered predictions, and AI-generated business insights — all in one place.

---

## 📌 Project Overview

InsightForge AI is a full-stack intelligent analytics platform that allows users to:
- Upload structured datasets (CSV, Excel)
- Run automated Exploratory Data Analysis (EDA)
- Train and evaluate ML models
- Generate AI-powered business insights
- Export professional PDF reports

This is **Phase 1** — the scaffold and environment setup. Business logic will be added in subsequent phases.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS, React Router, Axios |
| Backend | FastAPI, Uvicorn, Python 3.10+ |
| AI/ML | OpenAI API, scikit-learn, pandas, numpy |
| DevOps | Docker, Docker Compose |

---

## 📁 Folder Structure

```
InsightForge-AI/
│
├── docs/                        # PRD and Design Documents
│
├── frontend/                    # React Vite Frontend
│   ├── public/
│   └── src/
│       ├── assets/              # Images, SVGs
│       ├── components/
│       │   ├── layout/          # Sidebar, Navbar
│       │   ├── charts/          # Chart components
│       │   └── ui/              # Buttons, Cards, Modals
│       ├── pages/               # Route-level page components
│       ├── services/            # Axios API service calls
│       ├── store/               # State management
│       ├── hooks/               # Custom React hooks
│       └── utils/               # Helper functions
│
├── backend/                     # FastAPI Backend
│   └── app/
│       ├── main.py              # App entry point + CORS
│       ├── config.py            # Environment configuration
│       ├── routers/             # Modular API routers
│       ├── services/            # Business logic engines
│       ├── schemas/             # Pydantic schemas
│       └── utils/               # Helper utilities
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.10+
- pip
- (Optional) Docker & Docker Compose

---

### 1. Clone & Configure

```bash
git clone <repo-url>
cd InsightForge-AI

# Copy environment variables
cp .env.example .env
# Fill in your OPENAI_API_KEY in .env
```

---

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

### 3. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend runs at: **http://localhost:8000**  
API Docs (Swagger): **http://localhost:8000/docs**

---

### 4. Docker Setup (Optional)

```bash
# From root directory
docker-compose up --build
```

---

## 🔌 API Endpoints (Phase 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| POST | `/upload/` | File upload (stub) |
| GET | `/eda/` | EDA results (stub) |
| GET | `/model/` | ML model (stub) |
| GET | `/insights/` | AI insights (stub) |
| GET | `/reports/` | Report export (stub) |

---

## 🚀 Run Instructions Summary

```bash
# Frontend
cd frontend && npm run dev

# Backend
cd backend && uvicorn app.main:app --reload
```

---

## 📄 License

MIT License — InsightForge AI © 2026
