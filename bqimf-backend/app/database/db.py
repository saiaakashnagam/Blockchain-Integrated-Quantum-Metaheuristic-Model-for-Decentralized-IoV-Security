import os
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base

# Load from environment or default to local sqlite for prototype
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./bqimf.db")

engine = create_async_engine(
    DATABASE_URL, 
    echo=False, 
    future=True,
    **({"connect_args": {"check_same_thread": False}} if "sqlite" in DATABASE_URL else {})
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine, 
    expire_on_commit=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
