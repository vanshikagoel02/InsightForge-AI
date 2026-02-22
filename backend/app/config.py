import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    BACKEND_PORT: int = int(os.getenv("BACKEND_PORT", 8000))
    FRONTEND_PORT: int = int(os.getenv("FRONTEND_PORT", 5173))
    APP_NAME: str = "InsightForge AI"
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"


settings = Settings()
