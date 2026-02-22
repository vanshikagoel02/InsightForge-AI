from fastapi import APIRouter

router = APIRouter()


@router.get("/")
async def get_reports():
    """Generate and export reports. (Stub — Phase 1)"""
    return {"message": "Reports endpoint coming soon."}
