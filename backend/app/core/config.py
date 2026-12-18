import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_env: str = "demo"
    database_url: str = "sqlite:///./weighsure.db"
    jwt_secret: str = "demo-only-change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    reports_dir: str = "../reports"
    class Config:
        env_file = ".env"

settings = Settings()
