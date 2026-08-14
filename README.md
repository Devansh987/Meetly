# Zoom Clone

A full-stack, premium video conferencing web application built as an SDE assignment.

## Overview

Zoom Clone is a modern, dark-mode video conferencing application inspired by Zoom and Google Meet. It supports instant meetings, scheduled meetings, joining by ID or invite URL, real camera/microphone access via the browser's WebRTC APIs, and a polished participant UI.

Authentication is intentionally omitted as per the assignment specification — the application runs with a pre-configured default user (Devansh Tomar / devansh@example.com).

---

## Features

- ✅ **Dashboard** — Greeting, quick action cards, upcoming and recent meetings
- ✅ **Instant Meeting** — One-click meeting creation with unique ID
- ✅ **Join Meeting** — Join by meeting ID or paste an invite URL
- ✅ **Schedule Meeting** — Full scheduling modal with date/time/duration/timezone
- ✅ **Meeting Room** — Full-screen dark room with camera + microphone
- ✅ **Camera Toggle** — Enable/disable camera with avatar fallback
- ✅ **Mic Toggle** — Mute/unmute microphone
- ✅ **Participants Panel** — Participant list with host controls (Mute All)
- ✅ **Chat Panel** — In-meeting chat with local state
- ✅ **Invite Links** — Copy invite link from dashboard and meeting room
- ✅ **Toast Notifications** — Non-blocking feedback for all actions
- ✅ **Loading + Error States** — Every API call is handled gracefully
- ✅ **Responsive Design** — Works on desktop, tablet, and mobile
- ✅ **Seed Data** — Database pre-populated with realistic demo meetings

---

## Tech Stack

| Layer        | Technology                            |
|-------------|----------------------------------------|
| Frontend     | Next.js 14 (App Router), TypeScript   |
| Styling      | Tailwind CSS + custom CSS variables   |
| Icons        | Lucide React                          |
| Backend      | FastAPI (Python)                      |
| ORM          | SQLAlchemy                            |
| Validation   | Pydantic v2                           |
| Database     | SQLite                                |
| Media        | Browser WebRTC (getUserMedia)         |

---

## Architecture

```
zoom-clone/
├── frontend/               # Next.js App Router application
│   ├── app/
│   │   ├── page.tsx              # Dashboard
│   │   ├── join/page.tsx         # Join meeting
│   │   ├── schedule/page.tsx     # Schedule meeting
│   │   └── meeting/[meetingId]/  # Meeting room
│   ├── components/               # Reusable UI components
│   └── lib/                      # API client, types, utils
│
└── backend/                # FastAPI application
    ├── main.py                   # App entry point, CORS, lifespan
    ├── database.py               # SQLAlchemy engine + session
    ├── models.py                 # ORM models
    ├── schemas.py                # Pydantic schemas
    ├── routers/                  # Route handlers (thin)
    │   ├── meetings.py
    │   └── participants.py
    ├── services/                 # Business logic
    │   └── meeting_service.py
    └── seed.py                   # Demo data seeder
```

**Backend request flow:**
```
HTTP Request → Router → Service → SQLAlchemy ORM → SQLite
```

---

## Database Schema

```sql
users
  id           INTEGER PRIMARY KEY
  name         VARCHAR(255)
  email        VARCHAR(255) UNIQUE
  created_at   DATETIME

meetings
  id           INTEGER PRIMARY KEY
  meeting_id   VARCHAR(20) UNIQUE          -- e.g. "847-392-156"
  title        VARCHAR(255)
  description  TEXT
  host_id      INTEGER REFERENCES users(id)
  scheduled_at DATETIME
  duration     INTEGER                     -- minutes
  invite_link  VARCHAR(500)
  status       VARCHAR(50)                 -- active | scheduled | ended
  created_at   DATETIME

participants
  id           INTEGER PRIMARY KEY
  meeting_id   VARCHAR(20) REFERENCES meetings(meeting_id)
  user_name    VARCHAR(255)
  joined_at    DATETIME
  left_at      DATETIME
```

Indexes on: `meetings.meeting_id`, `meetings.scheduled_at`, `participants.meeting_id`

---

## API Documentation

| Method | Endpoint                          | Description                    |
|--------|-----------------------------------|--------------------------------|
| GET    | /health                           | Health check                   |
| POST   | /api/meetings                     | Create instant meeting         |
| POST   | /api/meetings/schedule            | Schedule future meeting        |
| GET    | /api/meetings/upcoming            | Get upcoming meetings          |
| GET    | /api/meetings/recent              | Get recent meetings            |
| GET    | /api/meetings/{meeting_id}        | Get meeting by ID              |
| POST   | /api/meetings/{meeting_id}/join   | Join meeting (create record)   |
| POST   | /api/meetings/{meeting_id}/leave  | Leave meeting (update record)  |
| GET    | /api/participants/{meeting_id}    | Get participants for meeting   |

Full interactive docs available at: http://localhost:8000/docs

---

## Local Setup

### Prerequisites

- Node.js 18+
- Python 3.10+
- pip

### 1. Clone the repository

```bash
git clone <repo-url>
cd zoom-clone
```

---

## Environment Variables

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Backend (`backend/.env`)

```env
DATABASE_URL=sqlite:///./zoom_clone.db
FRONTEND_URL=http://localhost:3000
APP_HOST=0.0.0.0
APP_PORT=8000
```

---

## Running Backend

```bash
cd backend

# Create a virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server (auto-seeds the database on first run)
uvicorn main:app --reload --port 8000
```

The backend will automatically:
1. Create all database tables
2. Seed demo data (idempotent — safe to run multiple times)
3. Start serving the API at http://localhost:8000

---

## Running Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The frontend will be available at http://localhost:3000

---

## Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build

# Deploy via Vercel CLI
npx vercel --prod
```

Set environment variables in Vercel dashboard:
```
NEXT_PUBLIC_API_URL=https://your-backend.render.com
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### Backend → Render

1. Create a new **Web Service** on Render
2. Connect your repository
3. Set **Root Directory** to `backend`
4. Set **Build Command**: `pip install -r requirements.txt`
5. Set **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variable: `FRONTEND_URL=https://your-app.vercel.app`

---

## Assumptions

1. **No authentication** — per assignment specification, a default logged-in user (Devansh Tomar) is assumed
2. **Local WebRTC only** — peer-to-peer video is not implemented; each user sees their own camera. Demo participants are UI-only (no actual streams from other users)
3. **SQLite** — chosen for simplicity; the SQLAlchemy ORM makes switching to PostgreSQL straightforward
4. **Chat is local state** — messages are not persisted or broadcast; this is a UI demo
5. **Meeting IDs** are 9 digits formatted as XXX-XXX-XXX, generated server-side

---

## Future Improvements

- [ ] WebRTC peer-to-peer video (SFU/MCU via mediasoup or LiveKit)
- [ ] Real-time signaling via WebSockets
- [ ] Persistent chat with WebSocket broadcasting
- [ ] Authentication (NextAuth.js + JWT)
- [ ] Screen sharing (getDisplayMedia)
- [ ] Recording (MediaRecorder API)
- [ ] Meeting invite email sending
- [ ] PostgreSQL for production
- [ ] Docker Compose for local development
