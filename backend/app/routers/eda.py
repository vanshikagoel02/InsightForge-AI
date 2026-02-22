from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def get_eda():
    """Run Exploratory Data Analysis. (Stub — Phase 1)"""
    return {"message": "EDA endpoint coming soon."}
