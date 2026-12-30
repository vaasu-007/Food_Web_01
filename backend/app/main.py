from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routes import (
    auth,
    admin,
    inventory,
    predictions,
    recommendations,
    donations,
    analytics,
    notifications,
)

app = FastAPI(
    title=settings.APP_NAME,
    description="Smart Food. Less Waste. More Sharing. — FoodWeb REST API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(inventory.router)
app.include_router(predictions.router)
app.include_router(recommendations.router)
app.include_router(donations.router)
app.include_router(analytics.router)
app.include_router(notifications.router)


@app.get("/", tags=["System"])
def root():
    return {
        "application": settings.APP_NAME,
        "tagline": "Smart Food. Less Waste. More Sharing.",
        "docs": "/docs",
    }


@app.get("/health", tags=["System"])
def health_check():
    return {
        "status": "healthy",
        "environment": settings.APP_ENV,
    }
