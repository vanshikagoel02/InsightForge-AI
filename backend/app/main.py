from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import upload, eda, model, insights, reports, ml_routes, report_routes

app = FastAPI(
    title="InsightForge AI API",
    description="Backend API for InsightForge AI — the intelligent data analytics platform.",
    version="0.1.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(upload.router,        prefix="/api",      tags=["Upload"])
app.include_router(ml_routes.router,     prefix="/api",      tags=["ML"])
app.include_router(report_routes.router, prefix="/api",      tags=["Reports"])
app.include_router(eda.router,           prefix="/eda",      tags=["EDA"])
app.include_router(model.router,         prefix="/model",    tags=["Model"])
app.include_router(insights.router,      prefix="/insights", tags=["Insights"])
app.include_router(reports.router,       prefix="/reports",  tags=["Reports-Legacy"])


# ── Health Check ──────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {"status": "InsightForge Backend Running"}
