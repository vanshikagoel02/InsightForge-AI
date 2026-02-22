"""
Upload Router — InsightForge AI
POST /api/upload — accepts CSV/XLSX, runs EDA, stores DataFrame, returns summary + dataset_id.
"""

import os
import tempfile

import pandas as pd
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from app.services.eda_engine import analyze_dataset
from app.services import dataset_store

router = APIRouter()

# ── Constants ─────────────────────────────────────────────────────────────────
ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}
MAX_FILE_SIZE_MB   = 20
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024


# ── Helper ────────────────────────────────────────────────────────────────────

def _get_extension(filename: str) -> str:
    return os.path.splitext(filename or "")[1].lower()


def _load_df(path: str, ext: str) -> pd.DataFrame:
    """Load a DataFrame from file path using the correct reader."""
    if ext == ".csv":
        return pd.read_csv(path)
    return pd.read_excel(path)


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post("/", summary="Upload a CSV or XLSX dataset and receive an EDA summary + dataset_id")
async def upload_dataset(file: UploadFile = File(...)):
    # 1. Validate file extension
    ext = _get_extension(file.filename)
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail={
                "error": (
                    f"Unsupported file type '{ext or '(none)'}'. "
                    "Please upload a .csv or .xlsx file."
                )
            },
        )

    # 2. Read content & validate size
    content = await file.read()
    if len(content) == 0:
        raise HTTPException(
            status_code=400,
            detail={"error": "The uploaded file is empty. Please upload a non-empty dataset."},
        )
    if len(content) > MAX_FILE_SIZE_BYTES:
        size_mb = round(len(content) / (1024 * 1024), 2)
        raise HTTPException(
            status_code=400,
            detail={
                "error": (
                    f"File size ({size_mb} MB) exceeds the {MAX_FILE_SIZE_MB} MB limit. "
                    "Please upload a smaller file."
                )
            },
        )

    # 3. Write to temp file with correct extension so pandas reads correctly
    tmp_path: str | None = None
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(content)
            tmp_path = tmp.name

        # 4. EDA analysis
        result = analyze_dataset(tmp_path)

        # 5. Store DataFrame in memory for /api/train-model (no re-upload needed)
        df = _load_df(tmp_path, ext)
        dataset_id = dataset_store.save(df)
        result["dataset_id"] = dataset_id

        return JSONResponse(content=result)

    except ValueError as exc:
        raise HTTPException(status_code=400, detail={"error": str(exc)}) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={"error": f"An unexpected error occurred while processing the file: {exc}"},
        ) from exc

    finally:
        # 6. Always clean up the temp file
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
