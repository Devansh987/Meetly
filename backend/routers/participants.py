from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import Participant
from schemas import ParticipantOut

router = APIRouter(prefix="/api/participants", tags=["participants"])


@router.get("/{meeting_id}", response_model=List[ParticipantOut])
def get_participants(meeting_id: str, db: Session = Depends(get_db)):
    """Return all participants for a given meeting_id."""
    participants = (
        db.query(Participant)
        .filter(Participant.meeting_id == meeting_id)
        .order_by(Participant.joined_at)
        .all()
    )
    return participants
