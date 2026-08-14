from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from schemas import (
    MeetingCreate, MeetingSchedule, MeetingOut, MeetingListItem,
    CreateMeetingResponse, JoinMeetingRequest, LeaveMeetingRequest, ParticipantOut
)
from services import meeting_service

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


def _get_default_user(db: Session):
    """Helper: always returns the default logged-in user."""
    return meeting_service.get_or_create_default_user(db)


@router.post("", response_model=CreateMeetingResponse, status_code=status.HTTP_201_CREATED)
def create_instant_meeting(db: Session = Depends(get_db)):
    """Create a new instant meeting and return the meeting details including invite link."""
    host = _get_default_user(db)
    meeting = meeting_service.create_instant_meeting(db, host_id=host.id)
    return meeting


@router.post("/schedule", response_model=MeetingOut, status_code=status.HTTP_201_CREATED)
def schedule_meeting(payload: MeetingSchedule, db: Session = Depends(get_db)):
    """Schedule a future meeting with a title, time, and duration."""
    host = _get_default_user(db)
    meeting = meeting_service.schedule_meeting(db, payload=payload, host_id=host.id)
    return meeting


@router.get("/upcoming", response_model=List[MeetingListItem])
def get_upcoming_meetings(db: Session = Depends(get_db)):
    """Return all upcoming (scheduled) meetings ordered by time ascending."""
    meetings = meeting_service.get_upcoming_meetings(db)
    result = []
    for m in meetings:
        item = MeetingListItem(
            id=m.id,
            meeting_id=m.meeting_id,
            title=m.title,
            description=m.description,
            scheduled_at=m.scheduled_at,
            duration=m.duration,
            invite_link=m.invite_link,
            status=m.status,
            created_at=m.created_at,
            participant_count=len(m.participants),
        )
        result.append(item)
    return result


@router.get("/recent", response_model=List[MeetingListItem])
def get_recent_meetings(db: Session = Depends(get_db)):
    """Return recently created meetings ordered by created_at descending."""
    meetings = meeting_service.get_recent_meetings(db)
    result = []
    for m in meetings:
        item = MeetingListItem(
            id=m.id,
            meeting_id=m.meeting_id,
            title=m.title,
            description=m.description,
            scheduled_at=m.scheduled_at,
            duration=m.duration,
            invite_link=m.invite_link,
            status=m.status,
            created_at=m.created_at,
            participant_count=len(m.participants),
        )
        result.append(item)
    return result


@router.get("/{meeting_id}", response_model=MeetingOut)
def get_meeting(meeting_id: str, db: Session = Depends(get_db)):
    """Fetch a meeting by its meeting_id. Returns 404 if not found."""
    meeting = meeting_service.get_meeting_by_meeting_id(db, meeting_id)
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meeting '{meeting_id}' not found. Please check the ID and try again."
        )
    return meeting


@router.post("/{meeting_id}/join", response_model=ParticipantOut, status_code=status.HTTP_201_CREATED)
def join_meeting(meeting_id: str, payload: JoinMeetingRequest, db: Session = Depends(get_db)):
    """Record a participant joining a meeting. Creates a participant record."""
    meeting = meeting_service.get_meeting_by_meeting_id(db, meeting_id)
    if not meeting:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Meeting '{meeting_id}' not found."
        )
    participant = meeting_service.join_meeting(db, meeting_id=meeting_id, user_name=payload.name)
    return participant


@router.post("/{meeting_id}/leave", response_model=ParticipantOut)
def leave_meeting(meeting_id: str, payload: LeaveMeetingRequest, db: Session = Depends(get_db)):
    """Record a participant leaving — updates their left_at timestamp."""
    participant = meeting_service.leave_meeting(db, meeting_id=meeting_id, user_name=payload.name)
    if not participant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active participant record not found."
        )
    return participant
