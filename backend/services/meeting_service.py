import random
import string
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from models import Meeting, Participant, User
from schemas import MeetingCreate, MeetingSchedule, JoinMeetingRequest


FRONTEND_URL = "http://localhost:3000"


def _generate_meeting_id(db: Session) -> str:
    """Generate a unique 9-digit meeting ID formatted as XXX-XXX-XXX."""
    while True:
        digits = [str(random.randint(0, 9)) for _ in range(9)]
        meeting_id = f"{''.join(digits[:3])}-{''.join(digits[3:6])}-{''.join(digits[6:])}"
        # Ensure uniqueness
        existing = db.query(Meeting).filter(Meeting.meeting_id == meeting_id).first()
        if not existing:
            return meeting_id


def create_instant_meeting(db: Session, host_id: int, title: str = "Instant Meeting") -> Meeting:
    """Create an instant meeting and return the ORM object."""
    meeting_id = _generate_meeting_id(db)
    import os
    frontend_url = os.getenv("FRONTEND_URL", FRONTEND_URL)
    invite_link = f"{frontend_url}/meeting/{meeting_id}"

    meeting = Meeting(
        meeting_id=meeting_id,
        title=title,
        host_id=host_id,
        invite_link=invite_link,
        status="active",
        duration=60,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)
    return meeting


def schedule_meeting(db: Session, payload: MeetingSchedule, host_id: int) -> Meeting:
    """Schedule a future meeting."""
    meeting_id = _generate_meeting_id(db)
    import os
    frontend_url = os.getenv("FRONTEND_URL", FRONTEND_URL)
    invite_link = f"{frontend_url}/meeting/{meeting_id}"

    meeting = Meeting(
        meeting_id=meeting_id,
        title=payload.title,
        description=payload.description,
        host_id=host_id,
        scheduled_at=payload.scheduled_at,
        duration=payload.duration,
        invite_link=invite_link,
        status="scheduled",
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)
    return meeting


def get_meeting_by_meeting_id(db: Session, meeting_id: str) -> Optional[Meeting]:
    """Fetch a meeting by its human-readable meeting_id (e.g. '847-392-156')."""
    return db.query(Meeting).filter(Meeting.meeting_id == meeting_id).first()


def get_upcoming_meetings(db: Session, limit: int = 20) -> List[Meeting]:
    """Return meetings with status='scheduled' ordered by scheduled_at asc."""
    now = datetime.now(timezone.utc)
    return (
        db.query(Meeting)
        .filter(Meeting.status == "scheduled")
        .order_by(asc(Meeting.scheduled_at))
        .limit(limit)
        .all()
    )


def get_recent_meetings(db: Session, limit: int = 20) -> List[Meeting]:
    """Return recently created/ended meetings ordered by created_at desc."""
    return (
        db.query(Meeting)
        .filter(Meeting.status.in_(["active", "ended"]))
        .order_by(desc(Meeting.created_at))
        .limit(limit)
        .all()
    )


def join_meeting(db: Session, meeting_id: str, user_name: str) -> Participant:
    """Record a participant joining a meeting."""
    participant = Participant(
        meeting_id=meeting_id,
        user_name=user_name,
        joined_at=datetime.now(timezone.utc),
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    return participant


def leave_meeting(db: Session, meeting_id: str, user_name: str) -> Optional[Participant]:
    """Update the most recent participant record's left_at timestamp."""
    participant = (
        db.query(Participant)
        .filter(
            Participant.meeting_id == meeting_id,
            Participant.user_name == user_name,
            Participant.left_at.is_(None),
        )
        .order_by(desc(Participant.joined_at))
        .first()
    )
    if participant:
        participant.left_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(participant)
    return participant


def get_or_create_default_user(db: Session) -> User:
    """Return the default Devansh Tomar user, creating if necessary."""
    user = db.query(User).filter(User.email == "devansh@example.com").first()
    if not user:
        user = User(name="Devansh Tomar", email="devansh@example.com")
        db.add(user)
        db.commit()
        db.refresh(user)
    return user
