import json

from fastapi import (
    FastAPI,
    HTTPException,
    Request
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, Field
from app.services.gmail_service import fetch_recent_emails

from app.services.email_ai import analyze_email
from app.services.gmail_service import (
    create_google_flow,
    save_credentials,
    fetch_recent_emails,
    fetch_sent_emails
)

# OAuth state storage for local single-process development
OAUTH_STATES = {}


# Email analysis request schema
class EmailAnalysisRequest(BaseModel):
    email_content: str = Field(
        min_length=1,
        description="Email content to analyze"
    )


# FastAPI application
app = FastAPI(
    title="Smart Email Intelligence Agent",
    description="AI-powered email intelligence system",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home endpoint
@app.get("/")
async def home():
    return {
        "message": "Smart Email Intelligence Agent is running!",
        "status": "success"
    }


# Health check
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "application": "Smart Email Intelligence Agent"
    }


# Dashboard statistics
@app.get("/api/dashboard/stats")
async def dashboard_stats():
    return {
        "total_emails": 128,
        "high_priority": 12,
        "pending_replies": 8,
        "processed": 108
    }


# Sample emails endpoint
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


# Gemini email analysis
@app.post("/api/emails/analyze")
async def analyze_email_endpoint(request: EmailAnalysisRequest):
    try:
        result = await analyze_email(request.email_content)
        return json.loads(result)

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="Gemini returned an invalid JSON response."
        )

    except Exception as e:
        print("GEMINI ERROR:", repr(e))
        raise HTTPException(
            status_code=500,
            detail="Unable to analyze email. Please check the AI service."
        )


# Google OAuth login
@app.get("/api/auth/google/login")
async def google_login():
    try:
        flow = create_google_flow()

        authorization_url, state = flow.authorization_url(
            access_type="offline",
            include_granted_scopes="true",
            prompt="consent"
        )

        OAUTH_STATES[state] = flow.code_verifier

        return RedirectResponse(authorization_url)

    except Exception as e:
        print("GOOGLE LOGIN ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to start Google authentication."
        )

# Google OAuth callback
@app.get("/api/auth/google/callback")
async def google_callback(request: Request):
    try:
        state = request.query_params.get("state")

        if not state or state not in OAUTH_STATES:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired OAuth state."
            )

        code_verifier = OAUTH_STATES.pop(state)

        flow = create_google_flow(state=state)

        # Restore PKCE verifier from the login request
        flow.code_verifier = code_verifier

        flow.fetch_token(
            authorization_response=str(request.url)
        )

        credentials = flow.credentials

        save_credentials(credentials)

        return {
            "status": "success",
            "message": "Gmail connected successfully!",
            "email_connected": True
        }

    except HTTPException:
        raise

    except Exception as e:
        print("GOOGLE CALLBACK ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Google authentication failed."
        )

@app.get("/api/emails/gmail")
async def get_gmail_emails(limit: int = 20):

    try:
        if limit < 1 or limit > 50:
            raise HTTPException(
                status_code=400,
                detail="Limit must be between 1 and 50."
            )

        emails = fetch_recent_emails(max_results=limit)

        return {
            "status": "success",
            "total": len(emails),
            "emails": emails
        }

    except HTTPException:
        raise

    except Exception as e:
        print("GMAIL FETCH ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch Gmail messages."
        )        

@app.get("/api/emails/sent")
def get_sent_emails(limit: int = 20):
    if limit < 1 or limit > 50:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 50."
        )

    try:
        emails = fetch_sent_emails(max_results=limit)

        return {
            "status": "success",
            "total": len(emails),
            "emails": emails
        }

    except ValueError as error:
        raise HTTPException(
            status_code=401,
            detail=str(error)
        )

    except Exception as error:
        print("Sent emails fetch error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch sent emails."
        )        