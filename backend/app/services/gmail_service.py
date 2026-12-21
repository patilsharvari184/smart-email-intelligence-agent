
import os
import json
import base64
import re

from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from datetime import datetime, timezone
from email.header import decode_header
from email.utils import getaddresses

from dotenv import load_dotenv
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build


load_dotenv()

# Local development only
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")

SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly"
]

TOKEN_FILE = Path(__file__).resolve().parents[2] / "token.json"


# --------------------------------------------------
# HTML EMAIL PARSER
# --------------------------------------------------

class EmailHTMLParser(HTMLParser):
    """Convert HTML email content into readable text."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.text_parts = []
        self.skip_tags = {"script", "style", "head"}
        self.skip_depth = 0

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()

        if tag in self.skip_tags:
            self.skip_depth += 1
            return

        if self.skip_depth:
            return

        if tag in ("p", "div", "br", "tr", "li", "h1", "h2", "h3"):
            self.text_parts.append("\n")

    def handle_endtag(self, tag):
        tag = tag.lower()

        if tag in self.skip_tags:
            self.skip_depth = max(0, self.skip_depth - 1)
            return

        if self.skip_depth:
            return

        if tag in ("p", "div", "tr", "li", "h1", "h2", "h3"):
            self.text_parts.append("\n")

    def handle_data(self, data):
        if not self.skip_depth:
            self.text_parts.append(data)

    def get_text(self):
        text = unescape("".join(self.text_parts))

        text = text.replace("\xa0", " ")
        text = re.sub(r"[ \t]+", " ", text)
        text = re.sub(r" *\n *", "\n", text)
        text = re.sub(r"\n{3,}", "\n\n", text)

        return text.strip()


# --------------------------------------------------
# EMAIL HEADER HELPERS
# --------------------------------------------------

def decode_header_value(value):
    """Decode encoded email headers into readable text."""

    if not value:
        return ""

    try:
        decoded_parts = decode_header(value)
        result = []

        for content, encoding in decoded_parts:
            if isinstance(content, bytes):
                result.append(
                    content.decode(encoding or "utf-8", errors="replace")
                )
            else:
                result.append(content)

        return "".join(result).strip()

    except Exception:
        return str(value).strip()


def format_email_addresses(value):
    """Normalize recipient headers without duplicate formatting."""

    if not value:
        return ""

    try:
        addresses = getaddresses([value])
        formatted = []

        seen = set()

        for name, address in addresses:
            name = decode_header_value(name).strip()
            address = address.strip()

            if not address:
                continue

            key = address.lower()

            if key in seen:
                continue

            seen.add(key)

            if name and name.lower() != address.lower():
                formatted.append(f"{name} <{address}>")
            else:
                formatted.append(address)

        return ", ".join(formatted)

    except Exception:
        return decode_header_value(value)


def get_header_map(payload):
    """Create a normalized email header dictionary."""

    headers = payload.get("headers", [])

    return {
        header["name"].lower(): decode_header_value(header["value"])
        for header in headers
        if header.get("name")
    }


# --------------------------------------------------
# GOOGLE OAUTH
# --------------------------------------------------

def create_google_flow(state=None):

    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        raise ValueError("Google OAuth credentials are missing.")

    if not GOOGLE_REDIRECT_URI:
        raise ValueError("Google redirect URI is missing.")

    client_config = {
        "web": {
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [GOOGLE_REDIRECT_URI]
        }
    }

    return Flow.from_client_config(
        client_config,
        scopes=SCOPES,
        redirect_uri=GOOGLE_REDIRECT_URI,
        state=state
    )


def save_credentials(credentials):

    TOKEN_FILE.write_text(
        credentials.to_json(),
        encoding="utf-8"
    )


def get_credentials():

    if not TOKEN_FILE.exists():
        return None

    data = json.loads(
        TOKEN_FILE.read_text(encoding="utf-8")
    )

    credentials = Credentials.from_authorized_user_info(
        data,
        SCOPES
    )

    if credentials.expired and credentials.refresh_token:
        credentials.refresh(Request())
        save_credentials(credentials)

    if not credentials.valid:
        return None

    return credentials


def get_gmail_service():

    credentials = get_credentials()

    if credentials is None:
        raise ValueError(
            "Gmail is not connected. Please authenticate first."
        )

    return build(
        "gmail",
        "v1",
        credentials=credentials,
        cache_discovery=False
    )


# --------------------------------------------------
# EMAIL BODY EXTRACTION
# --------------------------------------------------

def decode_email_body(data):

    if not data:
        return ""

    try:
        decoded_bytes = base64.urlsafe_b64decode(
            data + "=" * (-len(data) % 4)
        )

        return decoded_bytes.decode(
            "utf-8",
            errors="replace"
        )

    except (ValueError, TypeError):
        return ""


def extract_email_body(payload):
    """
    Extract readable email content.

    Prefers text/plain.
    Falls back to text/html when plain text is unavailable.
    Supports nested multipart messages.
    Skips attachment content.
    """

    plain_text = []
    html_text = []

    def process_parts(part):

        mime_type = part.get("mimeType", "").lower()
        body = part.get("body", {})

        filename = part.get("filename", "")
        attachment_id = body.get("attachmentId")
        body_data = body.get("data")

        # Do not treat attachments as message content.
        if filename or attachment_id:
            return

        if body_data:
            content = decode_email_body(body_data)

            if mime_type == "text/plain" and content.strip():
                plain_text.append(content)

            elif mime_type == "text/html" and content.strip():
                html_text.append(content)

        # Process nested multipart messages.
        for child in part.get("parts", []):
            process_parts(child)

    process_parts(payload)

    # Prefer plain text.
    if plain_text:
        return "\n\n".join(plain_text).strip()

    # Fall back to HTML.
    if html_text:
        parser = EmailHTMLParser()

        parser.feed("\n".join(html_text))
        parser.close()

        return parser.get_text()

    return ""


# --------------------------------------------------
# EMAIL METADATA
# --------------------------------------------------

def build_email_data(details):
    """Convert a Gmail API message into a consistent email object."""

    payload = details.get("payload", {})
    headers = get_header_map(payload)

    internal_date = details.get("internalDate")
    received_at = None

    if internal_date:
        try:
            received_at = datetime.fromtimestamp(
                int(internal_date) / 1000,
                tz=timezone.utc
            ).isoformat()
        except (ValueError, TypeError, OSError):
            received_at = None

    body = extract_email_body(payload)

    return {
        "id": details.get("id"),
        "thread_id": details.get("threadId"),

        "sender": format_email_addresses(
            headers.get("from", "Unknown")
        ),

        "to": format_email_addresses(
            headers.get("to", "")
        ),

        "cc": format_email_addresses(
            headers.get("cc", "")
        ),

        "bcc": format_email_addresses(
            headers.get("bcc", "")
        ),

        "subject": headers.get("subject") or "(No subject)",

        "date": headers.get("date", ""),
        "received_at": received_at,

        "snippet": details.get("snippet", ""),
        "body": body,

        "is_unread": "UNREAD" in details.get("labelIds", [])
    }


# --------------------------------------------------
# FETCH INBOX EMAILS
# --------------------------------------------------

def fetch_recent_emails(max_results=20):

    service = get_gmail_service()

    response = service.users().messages().list(
        userId="me",
        maxResults=max_results,
        labelIds=["INBOX"]
    ).execute()

    messages = response.get("messages", [])
    emails = []

    for message in messages:

        details = service.users().messages().get(
            userId="me",
            id=message["id"],
            format="full"
        ).execute()

        emails.append(build_email_data(details))

    return emails


# --------------------------------------------------
# FETCH SENT EMAILS
# --------------------------------------------------

def fetch_sent_emails(max_results=20):

    service = get_gmail_service()

    response = service.users().messages().list(
        userId="me",
        maxResults=max_results,
        labelIds=["SENT"]
    ).execute()

    messages = response.get("messages", [])
    emails = []

    for message in messages:

        details = service.users().messages().get(
            userId="me",
            id=message["id"],
            format="full"
        ).execute()

        emails.append(build_email_data(details))

    return emails
