# IncidentIQ
IncidentIQ is an AI-powered production incident investigation platform that combines Groq AI and Hindsight persistent memory to analyze incidents, recall historical root causes, and improve future troubleshooting.
# IncidentIQ – Persistent-Memory AI Agent for Production Incident Investigation

## Overview

IncidentIQ is an AI-powered incident investigation platform designed to help software engineering teams investigate production issues using historical incident knowledge.

Unlike a basic AI chatbot, IncidentIQ uses Hindsight persistent memory to retain confirmed incidents and recall relevant historical experiences during future investigations.

## Problem Statement

Software teams often face recurring production incidents. Engineers spend valuable time investigating problems that have already occurred because historical root causes and resolutions are scattered across documentation, logs, and team discussions.

## Our Solution

IncidentIQ combines:
- **Hindsight:** Persistent memory for retaining and recalling historical incidents.
- **Groq:** AI-powered incident investigation and reasoning.
- **FastAPI:** Backend API and incident management.
- **React + TypeScript:** Interactive investigation dashboard.
- **SQLite:** Local incident record storage.

## How It Works

1. An engineer submits an incident with its title, description, service, and severity.
2. IncidentIQ searches Hindsight for related historical incidents.
3. Groq analyses the current incident using the retrieved memories.
4. The dashboard presents investigation findings and possible root causes.
5. The engineer verifies the actual root cause and resolution.
6. Confirmed information is retained in Hindsight.
7. During future similar incidents, the agent recalls that information to improve its investigation.

## Architecture

Engineer → React Dashboard → FastAPI Backend → Hindsight Memory Retrieval → Groq Analysis → Investigation Results

Confirmed Resolution → FastAPI → Hindsight Persistent Memory

## Key Features

- AI-assisted incident investigation.
- Persistent historical incident memory.
- Context-aware analysis using previous resolutions.
- Engineer-confirmed root cause and resolution.
- Incident history dashboard.
- REST API documentation through Swagger UI.

## Technology Stack

Frontend: React, TypeScript, Vite, CSS

Backend: Python, FastAPI, Uvicorn

AI: Groq API (`openai/gpt-oss-120b`)

Memory: Hindsight

Database: SQLite

## Project Structure

```text
IncidentIQ/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── test_hindsight.py
│   └── test_groq.py
├── frontend/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/ramya2006sri/IncidentIQ
cd IncidentIQ
```

### 2. Backend setup

```bash
cd backend
python -m venv .venv
```

Windows:

```powershell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file in the backend folder:

```env
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BASE_URL=https://api.hindsight.ai
HINDSIGHT_BANK_ID=your_bank_id
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

Start backend:

```bash
uvicorn main:app --reload
```

Backend API: `http://127.0.0.1:8000`

Swagger documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, normally `http://localhost:5173`.

## Demonstration Workflow

1. Submit a sample production incident.
2. Review the AI-generated investigation.
3. Confirm its actual root cause and resolution.
4. Submit another similar incident using different wording.
5. Observe Hindsight recalling the previous confirmed incident.
6. Verify that Groq uses historical knowledge in its new analysis.

## Current Limitations

- Uses sample incidents rather than live production monitoring.
- Root causes and resolutions require engineer verification.
- Requires configured Hindsight and Groq API credentials.
- Current database is SQLite.

## Future Scope

- Integration with monitoring and alerting platforms.
- Support for additional incident-management tools.
- Team-based knowledge sharing.
- Advanced incident similarity and trend analysis.

## Security

API credentials must be stored in environment variables and must never be committed to the repository.
