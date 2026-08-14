"""
seed.py - Populates the database with realistic demo data.

Run: python seed.py

This script is idempotent: it checks for existing data before inserting,
so running it multiple times will not create duplicates.
"""

import sys
import io
from datetime import datetime, timedelta, timezone
from database import SessionLocal, engine, Base
from models import User, Meeting, Participant
from services.meeting_service import _generate_meeting_id

# Force UTF-8 output on Windows to avoid encoding issues
if sys.stdout.encoding != "utf-8":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Create default user
        user = db.query(User).filter(User.email == "devansh@example.com").first()
        if not user:
            user = User(name="Devansh Tomar", email="devansh@example.com")
            db.add(user)
            db.commit()
            db.refresh(user)
            print(f"Created user: {user.name}")
        else:
            print(f"User already exists: {user.name}")

        # Only seed meetings if none exist
        existing_count = db.query(Meeting).count()
        if existing_count > 0:
            print(f"Database already has {existing_count} meetings. Skipping seed.")
            return

        frontend_url = "http://localhost:3000"
        now = datetime.now(timezone.utc)

        def make_meeting(title, description, status, scheduled_at, duration, created_at_offset_days=0):
            mid = _generate_meeting_id(db)
            m = Meeting(
                meeting_id=mid,
                title=title,
                description=description,
                host_id=user.id,
                scheduled_at=scheduled_at,
                duration=duration,
                invite_link=f"{frontend_url}/meeting/{mid}",
                status=status,
                created_at=now - timedelta(days=created_at_offset_days),
            )
            db.add(m)
            db.flush()
            return m

        # Upcoming meetings
        m1 = make_meeting(
            title="Frontend Team Sync",
            description="Weekly frontend sync - discuss sprint progress and blockers.",
            status="scheduled",
            scheduled_at=now + timedelta(hours=2),
            duration=60,
        )
        m2 = make_meeting(
            title="DSA Interview Preparation",
            description="Practice dynamic programming and graph algorithms.",
            status="scheduled",
            scheduled_at=now + timedelta(days=1, hours=3),
            duration=90,
        )
        m3 = make_meeting(
            title="System Design Review",
            description="Review the architecture proposal for the new microservice.",
            status="scheduled",
            scheduled_at=now + timedelta(days=2, hours=5),
            duration=120,
        )
        m4 = make_meeting(
            title="Product Roadmap Discussion",
            description="Q3 planning and feature prioritization session.",
            status="scheduled",
            scheduled_at=now + timedelta(days=4),
            duration=60,
        )

        # Recent/past meetings
        m5 = make_meeting(
            title="Project Discussion",
            description="Kickoff discussion for the Zoom Clone project.",
            status="ended",
            scheduled_at=now - timedelta(days=1),
            duration=45,
            created_at_offset_days=1,
        )
        m6 = make_meeting(
            title="Client Call",
            description="Monthly update call with the client team.",
            status="ended",
            scheduled_at=now - timedelta(days=2),
            duration=30,
            created_at_offset_days=2,
        )
        m7 = make_meeting(
            title="Code Review Session",
            description="Review pull requests for the authentication module.",
            status="ended",
            scheduled_at=now - timedelta(days=3),
            duration=60,
            created_at_offset_days=3,
        )
        m8 = make_meeting(
            title="Onboarding - New Engineer",
            description="Walkthrough of the codebase and development workflow.",
            status="ended",
            scheduled_at=now - timedelta(days=5),
            duration=90,
            created_at_offset_days=5,
        )

        db.commit()

        # Add demo participants to past meetings
        demo_names = ["Ananya Singh", "Rohit Sharma", "Kritika Verma", "Devansh Tomar"]
        for meeting, names in [(m5, demo_names), (m6, demo_names[:2]), (m7, demo_names[:3])]:
            for name in names:
                p = Participant(
                    meeting_id=meeting.meeting_id,
                    user_name=name,
                    joined_at=meeting.scheduled_at,
                    left_at=meeting.scheduled_at + timedelta(minutes=meeting.duration),
                )
                db.add(p)

        db.commit()

        print(f"\nSeeded {db.query(Meeting).count()} meetings and {db.query(Participant).count()} participants.")
        print("Upcoming meetings:")
        for m in [m1, m2, m3, m4]:
            print(f"  {m.title} - {m.meeting_id}")
        print("Recent meetings:")
        for m in [m5, m6, m7, m8]:
            print(f"  {m.title} - {m.meeting_id}")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
