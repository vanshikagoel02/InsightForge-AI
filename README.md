# InsightForge AI 🔮

> **AI-Powered Data Analytics & Insights Platform**
> Upload your dataset, get automated EDA, train ML models, and download a professional PDF report — all in one place.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%20+%20Vite-61DAFB?logo=react)](https://vitejs.dev/)
[![scikit-learn](https://img.shields.io/badge/ML-scikit--learn-F7931E?logo=scikitlearn)](https://scikit-learn.org/)
[![Docker](https://img.shields.io/badge/DevOps-Docker-2496ED?logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 📌 Project Overview

**InsightForge AI** is a full-stack intelligent analytics platform that enables any user — from data scientists to business analysts — to:

- 📁 **Upload** CSV / XLSX datasets (up to 20 MB)
- 📊 **Explore** automated Exploratory Data Analysis (EDA) with interactive charts
- 🤖 **Train** AutoML models for classification and regression
- 📄 **Download** branded, multi-section PDF reports
- 🔮 **AI Insights** page (placeholder for future LLM-powered analysis)

The project is fully implemented end-to-end: backend engines + REST API + React SPA with a sidebar layout.

---

## 🛠️ Tech Stack

| Layer       | Technology                                              |
|-------------|--------------------------------------------------------|
| **Frontend**  | React 18 (Vite), Tailwind CSS, React Router v6, Axios |
| **Backend**   | FastAPI 0.129, Uvicorn, Python 3.10+                  |
| **ML / EDA**  | scikit-learn 1.8, pandas 3.0, numpy 2.4, SHAP 0.50   |
| **PDF**       | fpdf2 2.8                                              |
| **DevOps**    | Docker, Docker Compose                                 |

---

## � Key Features

### 📊 Automated EDA (Exploratory Data Analysis)
- Column-type detection (numeric, categorical, datetime)
- Missing value analysis — total count, percentage, per-column breakdown
- Descriptive statistics: mean, median, std, min, max
- Top-5 category counts for categorical columns
- **Interactive charts**: correlation heatmap, histograms, bar charts
- Performance-capped: distributions sampled at 5,000 rows max

### 🤖 AutoML Engine
- Automatic problem-type detection (classification vs. regression)
- Trains **two candidate models** and selects the best:
  - *Classification*: Logistic Regression, Random Forest Classifier
  - *Regression*: Linear Regression, Random Forest Regressor
- Full sklearn preprocessing pipeline (imputation + scaling + OHE)
- Returns: best model name, metrics, all-model comparison, top-15 feature importances
- Classification metrics: Accuracy, Confusion Matrix, Classification Report
- Regression metrics: R², RMSE, MAE
- Training capped at 10,000 rows for performance safety

### 📄 PDF Report Generation
- Branded, multi-page A4 PDF via `fpdf2`
- Sections: Dataset Overview · Column Summary · Numeric Statistics · ML Results
- ML section auto-included if model training was performed
- One-click download from the Reports page (streamed as attachment)

### 🖥️ Frontend SPA
| Page | Description |
|------|-------------|
| **Landing** (`/`) | Hero page with feature overview |
| **Dashboard** (`/dashboard`) | Upload widget + EDA charts (drag & drop) |
| **Upload** (`/upload`) | Dedicated file upload experience |
| **ML Models** (`/models`) | Target column selector, training trigger, results visualisation |
| **Reports** (`/reports`) | One-click PDF download with report preview |
| **AI Insights** (`/insights`) | Placeholder for future LLM-powered insights |

---

## 📁 Folder Structure

```
InsightForge-AI/
│
├── docs/                        # PRD and Design Documents
│
├── frontend/                    # React Vite Frontend
│   └── src/
│       ├── components/
│       │   ├── layout/          # Sidebar navigation
│       │   ├── charts/          # CorrelationHeatmap, HistogramChart, BarChart
│       │   └── ui/              # Reusable UI components
│       ├── context/             # DatasetContext (global state)
│       ├── pages/               # Landing, Dashboard, Upload, MLModels,
│       │                        #   Reports, AIInsights
│       ├── services/            # Axios API wrappers
│       ├── hooks/               # Custom React hooks
│       └── utils/               # Helper functions
│
├── backend/                     # FastAPI Backend
│   └── app/
│       ├── main.py              # App entry point + CORS
│       ├── config.py            # Environment configuration
│       ├── routers/
│       │   ├── upload.py        # POST /api/upload
│       │   ├── ml_routes.py     # POST /api/train-model
│       │   └── report_routes.py # GET  /api/generate-report
│       └── services/
│           ├── eda_engine.py    # Full EDA analysis logic
│           ├── ml_engine.py     # AutoML training pipeline
│           ├── report_engine.py # fpdf2 PDF builder
│           ├── dataset_store.py # In-memory DataFrame store
│           └── ml_results_store.py # In-memory ML results store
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
git clone https://github.com/vanshikagoel02/InsightForge-AI.git
cd InsightForge-AI

# Copy environment variables
cp .env.example .env
# (Optional) Add OPENAI_API_KEY to .env for future AI Insights feature
```

---

### 2. Backend Setup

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
API Docs (Swagger UI): **http://localhost:8000/docs**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

### 4. Docker Setup (Optional)

```bash
# From the root directory — builds and starts both services
docker-compose up --build
```

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:5173  |
| Backend  | http://localhost:8000  |

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description                                              |
|--------|---------------------------|----------------------------------------------------------|
| `GET`  | `/`                       | Health check                                            |
| `POST` | `/api/upload`             | Upload CSV/XLSX → run EDA, return summary + `dataset_id` |
| `POST` | `/api/train-model`        | Train AutoML on stored dataset, return metrics          |
| `GET`  | `/api/generate-report`    | Generate & stream PDF report (EDA + optional ML)        |

### Request / Response Examples

**POST `/api/upload`**
```json
// Response
{
  "dataset_id": "uuid-...",
  "dataset_overview": { "rows": 1000, "columns": 10, "file_size_mb": 0.12 },
  "column_types": { "numeric": [...], "categorical": [...], "datetime": [...] },
  "missing_values": { "total_missing": 5, "missing_percentage": 0.05, "per_column": {} },
  "numeric_summary": { "Age": { "mean": 35.2, "std": 10.1, ... } },
  "categorical_summary": { "Gender": { "unique_count": 2, "top_5_values": {...} } },
  "visualization_data": { "correlation_matrix": {}, "numeric_distributions": {}, ... }
}
```

**POST `/api/train-model`**
```json
// Request
{ "dataset_id": "uuid-...", "target_column": "Survived" }

// Response
{
  "problem_type": "classification",
  "best_model": "RandomForestClassifier",
  "metrics": { "accuracy": 0.83, "confusion_matrix": [...], "classification_report": {...} },
  "all_model_metrics": { "LogisticRegression": {...}, "RandomForestClassifier": {...} },
  "feature_importance": { "Age": 0.28, "Fare": 0.19, ... }
}
```

**GET `/api/generate-report?dataset_id=uuid-...&filename=titanic.csv`**
→ Streams `InsightForge_Report.pdf` as a binary attachment.

---

## 🚀 Quick Start

```bash
# Terminal 1 — Backend
cd backend && venv\Scripts\activate && uvicorn app.main:app --reload

# Terminal 2 — Frontend
cd frontend && npm run dev
```

1. Open **http://localhost:5173**
2. Go to **Dashboard** → upload a CSV or XLSX file
3. View EDA charts (correlation heatmap, histograms, bar charts)
4. Go to **ML Models** → select a target column → click **Train**
5. Go to **Reports** → click **Download Report** to get the PDF

---

## 🧩 Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                   React SPA (Vite)                      │
│  Landing │ Dashboard │ Upload │ ML Models │ Reports     │
│              DatasetContext (global state)               │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP (Axios / fetch)
┌───────────────────────▼─────────────────────────────────┐
│                  FastAPI Backend                         │
│  /api/upload ──► EDA Engine ──► dataset_store           │
│  /api/train-model ──► ML Engine ──► ml_results_store    │
│  /api/generate-report ──► Report Engine ──► PDF bytes   │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Dependencies Highlights

| Package        | Purpose                              |
|----------------|--------------------------------------|
| `fastapi`      | REST API framework                   |
| `uvicorn`      | ASGI server                          |
| `pandas`       | Data ingestion & manipulation        |
| `numpy`        | Numeric operations                   |
| `scikit-learn` | ML preprocessing, models & metrics  |
| `fpdf2`        | PDF generation                       |
| `shap`         | (Installed) Feature explanation      |
| `python-multipart` | File upload support             |
| `pydantic`     | Request/response validation          |

---

## 🗺️ Roadmap

- [x] Phase 1 — Project scaffold, environment setup, routing
- [x] Phase 2 — EDA Engine (missing values, stats, correlation, distributions)
- [x] Phase 3 — AutoML Engine (classification + regression, feature importance)
- [x] Phase 4 — PDF Report Generation (fpdf2, multi-section branded PDF)
- [ ] Phase 5 — AI Insights (LLM-generated narrative from EDA + ML output)
- [ ] Phase 6 — Persistent storage & user sessions

---

## 📄 License

MIT License — InsightForge AI © 2026  

Built by - Vanshika Goel  
Let's Connect on LinkedIn
