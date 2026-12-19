
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")

client = genai.Client(api_key=API_KEY)


async def analyze_email(email_content: str):

    prompt = f"""
    You are MailMind, an intelligent email assistant.

    Analyze the following email:

    {email_content}

    Provide:
    1. Email category: Work, Personal, Promotional, Interview, or Urgent.
    2. Priority: High, Medium, or Low.
    3. A short summary.
    4. Important action items.
    5. Whether a reply is required.

    Return the result in clear JSON format with these keys:
    category, priority, summary, action_items, reply_required.
    """

    response = await client.aio.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config={
            "response_mime_type": "application/json"
        }
    )

    return response.text
