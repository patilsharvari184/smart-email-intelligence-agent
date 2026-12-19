
from fastapi import FastAPI

app = FastAPI(
    title="Smart Email Intelligence Agent",
    description="An AI-powered email intelligence and automation system",
    version="1.0.0"
)


@app.get("/")
async def home():
    return {
        "message": "Welcome to Smart Email Intelligence Agent!",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Smart Email Intelligence Agent"
    }
