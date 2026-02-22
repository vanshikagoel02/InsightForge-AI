from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def get_model():
    """ML model training & evaluation. (Stub — Phase 1)"""
    return {"message": "Model endpoint coming soon."}
