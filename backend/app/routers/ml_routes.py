"""
ML Routes — InsightForge AI
POST /api/train-model — train the best model on a previously uploaded dataset.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.services import dataset_store, ml_results_store
from app.services.ml_engine import train_model

router = APIRouter()


# ── Request schema ────────────────────────────────────────────────────────────

class TrainRequest(BaseModel):
    dataset_id:    str
    target_column: str


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post("/train-model", summary="Train the best AutoML model on an uploaded dataset")
async def train_model_endpoint(body: TrainRequest):
    """
    Retrieve the in-memory DataFrame for *dataset_id*, run AutoML training
    on the selected *target_column*, and return structured results.
    """
    # 1. Retrieve DataFrame from in-memory store
    df = dataset_store.get(body.dataset_id)
    if df is None:
        raise HTTPException(
            status_code=404,
            detail={
                "error": (
                    "Dataset not found. "
                    "Please re-upload your dataset — the server may have restarted."
                )
            },
        )

    # 2. Run AutoML
    try:
        result = train_model(df, body.target_column)
        # Persist result so the report engine can include ML metrics
        ml_results_store.save(body.dataset_id, result)
        return JSONResponse(content=result)

    except ValueError as exc:
        raise HTTPException(status_code=400, detail={"error": str(exc)}) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={"error": f"An unexpected error occurred during training: {exc}"},
        ) from exc
