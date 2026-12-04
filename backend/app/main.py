from contextlib import asynccontextmanager
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import SessionLocal, init_db
from app.routers.api import router as api_router
from app.services.ingestion import run_ingestion_pipeline
from app.services.seed_data import seed_initial_data

settings = get_settings()
scheduler = AsyncIOScheduler()


async def scheduled_ingest_job():
    db = SessionLocal()
    try:
        await run_ingestion_pipeline(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()

    if settings.enable_scheduler:
        scheduler.add_job(
            scheduled_ingest_job,
            "interval",
            minutes=settings.ingest_interval_minutes,
            id="orbit_ingest_job",
            replace_existing=True,
        )
        scheduler.start()
    yield
    if scheduler.running:
        scheduler.shutdown(wait=False)


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="ORBIT — Personal AI Intelligence & Learning Platform API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
