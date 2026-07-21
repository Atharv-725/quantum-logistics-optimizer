import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.config import settings
from app.database import engine, Base
from app.routers import auth, optimization, simulation, analytics, reports

# Setup basic logging to stdout
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("quantum_logistics")

# Auto-create SQLite database tables on startup
logger.info("Initializing database schemas...")
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialized successfully.")
except Exception as e:
    logger.error(f"Database table initialization failed: {e}")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API framework executing VRP/TSP route solves and Qiskit simulations.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Set up CORS policies
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Router Registries
app.include_router(auth.router)
app.include_router(optimization.router)
app.include_router(simulation.router)
app.include_router(analytics.router)
app.include_router(reports.router)

# General logger middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"Incoming request: {request.method} {request.url.path}")
    response = await call_next(request)
    logger.info(f"Completed request: status {response.status_code}")
    return response

# Custom HTTP error mapping exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global error handler caught: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal quantum state anomaly occurred. Please try again."}
    )

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "docs": "/docs"
    }
