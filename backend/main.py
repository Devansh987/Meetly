import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database import engine, Base
from routers import meetings, participants
from seed import seed

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create all tables and seed demo data on startup."""
    Base.metadata.create_all(bind=engine)
    seed()
    yield


app = FastAPI(
    title="Zoom Clone API",
    description="Backend API for the Zoom Clone video conferencing application.",
    version="1.0.0",
    lifespan=lifespan,
)

# Allow the Next.js dev server and any configured frontend URL
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(meetings.router)
app.include_router(participants.router)


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok"}


@app.get("/", tags=["root"])
def root():
    return {"message": "Zoom Clone API is running. Visit /docs for the API documentation."}
