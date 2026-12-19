from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Smart Email Intelligence Agent",
    description="AI-powered email intelligence system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def home():
    return {
        "message": "Smart Email Intelligence Agent is running!",
        "status": "success"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Smart Email Intelligence Agent"
    }


@app.get("/api/dashboard/stats")
async def dashboard_stats():
    return {
        "total_emails": 128,
        "high_priority": 12,
        "pending_replies": 8,
        "processed": 108
    }

@app.get("/api/emails")
async def get_emails():
    return [
        {
            "id": 1,
            "sender": "Sarah Johnson",
            "subject": "Interview Schedule – AI Engineer",
            "preview": "We are pleased to invite you for the next round...",
            "category": "Interview",
            "priority": "High",
            "time": "10:30 AM",
            "status": "Unread"
        },
        {
            "id": 2,
            "sender": "Project Team",
            "subject": "Sprint Review Meeting",
            "preview": "Please review the updated sprint tasks...",
            "category": "Work",
            "priority": "Medium",
            "time": "Yesterday",
            "status": "Read"
        },
        {
            "id": 3,
            "sender": "Google Cloud",
            "subject": "Your Monthly Cloud Report",
            "preview": "Here is your monthly usage summary...",
            "category": "Promotional",
            "priority": "Low",
            "time": "Yesterday",
            "status": "Read"
        }
    ]
