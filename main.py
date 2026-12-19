
import os
import sqlite3
from datetime import datetime

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from hindsight_client import Hindsight

load_dotenv()

# API configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY")
HINDSIGHT_BASE_URL = os.getenv("HINDSIGHT_BASE_URL")
BANK_ID = os.getenv("HINDSIGHT_BANK_ID")

if not all([GROQ_API_KEY, HINDSIGHT_API_KEY, HINDSIGHT_BASE_URL, BANK_ID]):
    raise ValueError("Check your API keys and configuration in .env")

app = FastAPI(title="IncidentIQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# AI clients
groq_client = Groq(api_key=GROQ_API_KEY)

memory_client = Hindsight(
    base_url=HINDSIGHT_BASE_URL,
    api_key=HINDSIGHT_API_KEY
)

# Local incident history database
def get_db():
    connection = sqlite3.connect("incidents.db")
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_db()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS incidents (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            service TEXT,
            severity TEXT,
            analysis TEXT,
            root_cause TEXT,
            resolution TEXT,
            created_at TEXT
        )
    """)

    connection.commit()
    connection.close()


initialize_database()


# Request models
class IncidentRequest(BaseModel):
    title: str
    description: str
    service: str = "Unknown"
    severity: str = "Medium"


class ResolutionRequest(BaseModel):
    incident_id: int
    root_cause: str
    resolution: str


# Health check
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "application": "IncidentIQ"}


# Analyze an incident using Hindsight + Groq
@app.post("/api/incidents/analyze")
def analyze_incident(incident: IncidentRequest):

    # 1. Search historical incident memories
    recalled = memory_client.recall(
        bank_id=BANK_ID,
        query=(
            f"Find previous incidents related to: "
            f"{incident.title}. {incident.description}. "
            f"Service: {incident.service}"
        ),
        budget="mid"
    )

    historical_memories = [
        item.text for item in recalled.results
    ]

    memory_context = (
        "\n".join(historical_memories)
        if historical_memories
        else "No relevant historical incidents were found."
    )

    # 2. Ask Groq to investigate using recalled memories
    prompt = f"""
You are IncidentIQ, an intelligent production incident investigator.

Analyze the current incident using the historical memories.

CURRENT INCIDENT:
Title: {incident.title}
Description: {incident.description}
Service: {incident.service}
Severity: {incident.severity}

HISTORICAL INCIDENT MEMORIES:
{memory_context}

Provide your response with these sections:

1. Possible Root Cause
2. Evidence from Historical Incidents
3. Recommended Investigation Steps
4. Suggested Resolution
5. Prevention Measures

Important:
- Clearly distinguish confirmed facts from hypotheses.
- Do not claim historical incidents prove the current root cause.
- If there is insufficient information, say so.
- Never claim that you have automatically fixed the production system.
"""

    response = groq_client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": "You are IncidentIQ, a careful production incident investigator."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.3
    )

    analysis = response.choices[0].message.content

    # 3. Save incident in local database
    connection = get_db()

    cursor = connection.execute("""
        INSERT INTO incidents
        (title, description, service, severity, analysis, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        incident.title,
        incident.description,
        incident.service,
        incident.severity,
        analysis,
        datetime.now().isoformat()
    ))

    incident_id = cursor.lastrowid
    connection.commit()
    connection.close()

    return {
        "incident_id": incident_id,
        "analysis": analysis,
        "historical_memories": historical_memories,
        "memory_count": len(historical_memories)
    }


# Confirm resolution and retain it in Hindsight
@app.post("/api/incidents/resolve")
def resolve_incident(data: ResolutionRequest):

    connection = get_db()

    incident = connection.execute(
        "SELECT * FROM incidents WHERE id = ?",
        (data.incident_id,)
    ).fetchone()

    if incident is None:
        connection.close()
        return {"error": "Incident not found"}

    # Save confirmed root cause and resolution
    connection.execute("""
        UPDATE incidents
        SET root_cause = ?, resolution = ?
        WHERE id = ?
    """, (
        data.root_cause,
        data.resolution,
        data.incident_id
    ))

    connection.commit()
    connection.close()

    # Retain confirmed knowledge in Hindsight
    memory_content = f"""
CONFIRMED PRODUCTION INCIDENT:
Title: {incident['title']}
Description: {incident['description']}
Service: {incident['service']}
Severity: {incident['severity']}

CONFIRMED ROOT CAUSE:
{data.root_cause}

CONFIRMED RESOLUTION:
{data.resolution}

Date: {datetime.now().date()}
"""

    memory_client.retain(
        bank_id=BANK_ID,
        content=memory_content,
        context="IncidentIQ confirmed production incident and resolution"
    )

    return {
        "message": "Resolution saved and confirmed incident retained in Hindsight.",
        "incident_id": data.incident_id
    }


# Get previous incidents
@app.get("/api/incidents")
def get_incidents():

    connection = get_db()

    rows = connection.execute(
        "SELECT * FROM incidents ORDER BY id DESC"
    ).fetchall()

    incidents = [dict(row) for row in rows]

    connection.close()

    return {"incidents": incidents}


@app.on_event("shutdown")
def shutdown_event():
    memory_client.close()
