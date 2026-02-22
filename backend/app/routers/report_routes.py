"""
Report Routes — InsightForge AI
GET /api/generate-report — retrieves stored dataset + ML results, generates PDF.
"""

from __future__ import annotations

import io

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from app.services import dataset_store, ml_results_store
from app.services.report_engine import generate_report

router = APIRouter()


@router.get("/generate-report", summary="Generate and download a PDF analytics report")
async def generate_report_endpoint(
    dataset_id: str = Query(..., description="UUID returned by /api/upload"),
    filename:   str = Query("dataset", description="Original file name for display"),
):
    """
    Retrieve the stored DataFrame and latest ML result (if any),
    build a PDF report, and stream it back as an attachment.
    """
    # 1. Retrieve dataset
    df = dataset_store.get(dataset_id)
    if df is None:
        raise HTTPException(
            status_code=404,
            detail={
                "error": (
                    "Dataset not found in memory. "
                    "Please re-upload your file from the Dashboard, then retry."
                )
            },
        )

    # 2. Retrieve EDA result — rebuild a minimal EDA dict from the DataFrame
    #    (full EDA is already in the frontend context; we need it for the report)
    try:
        import tempfile, os
        from app.services.eda_engine import analyze_dataset

        # Write to a temp CSV to reuse the existing EDA engine
        with tempfile.NamedTemporaryFile(suffix=".csv", delete=False) as tmp:
            df.to_csv(tmp.name, index=False)
            tmp_path = tmp.name

        try:
            eda = analyze_dataset(tmp_path)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={"error": f"Failed to build EDA for report: {exc}"},
        ) from exc

    # 3. Retrieve latest ML result (optional — None is fine)
    ml_result = ml_results_store.get(dataset_id)

    # 4. Generate PDF
    try:
        pdf_bytes = generate_report(eda=eda, filename=filename, ml_result=ml_result)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail={"error": f"PDF generation failed: {exc}"},
        ) from exc

    # 5. Stream back as attachment
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="InsightForge_Report.pdf"',
        },
    )
