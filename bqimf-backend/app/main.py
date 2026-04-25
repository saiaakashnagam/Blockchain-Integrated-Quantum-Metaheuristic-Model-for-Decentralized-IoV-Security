from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
import os
from contextlib import asynccontextmanager

from app.database.init_db import init_db
from app.routers import auth, dataset, preprocess, trust, privacy, access, blockchain, metrics, export, user, analytics

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database
    await init_db()
    yield

app = FastAPI(
    title="BQIMF IoV Security Framework",
    description="Blockchain-Based Quantum-Inspired Metaheuristic Framework Backend",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
allowed_origins_env = os.getenv("ALLOWED_ORIGINS", "*")
origins = allowed_origins_env.split(",") if allowed_origins_env != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers for standard error envelope could be added here
# e.g., using app.add_exception_handler

# Register all Module Routers
base_prefix = "/api"

app.include_router(auth.router, prefix=base_prefix)
app.include_router(user.router, prefix=base_prefix)
app.include_router(dataset.router, prefix=base_prefix)
app.include_router(preprocess.router, prefix=base_prefix)
app.include_router(trust.router, prefix=base_prefix)
app.include_router(privacy.router, prefix=base_prefix)
app.include_router(access.router, prefix=base_prefix)
app.include_router(blockchain.router, prefix=base_prefix)
app.include_router(metrics.router, prefix=base_prefix)
app.include_router(export.router, prefix=base_prefix)
app.include_router(analytics.router, prefix=base_prefix)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "framework": "BQIMF Active"}
