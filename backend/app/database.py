from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

# If sqlite, enable check_same_thread exception fallback
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

try:
    engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
except Exception as e:
    # If psycopg2 Postgres driver fails or DB is missing, fallback cleanly to SQLite
    print(f"Database connection failed: {e}. Falling back to SQLite database.")
    fallback_url = "sqlite:///./quantum_logistics.db"
    engine = create_engine(fallback_url, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
