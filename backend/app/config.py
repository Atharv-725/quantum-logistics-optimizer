import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./quantum_logistics.db"
    SECRET_KEY: str = "b2c5896aef7b0d2d38e2d45c50f8c3395b28d6c770c8f58d0421da6ff57da702"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    PROJECT_NAME: str = "Quantum Logistics Optimizer API"

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
        env_file_encoding = "utf-8"

settings = Settings()
