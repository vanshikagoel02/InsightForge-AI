from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def get_insights():
    """AI-powered business insights. (Stub — Phase 1)"""
    return {"message": "Insights endpoint coming soon."}
