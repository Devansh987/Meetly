from pydantic import BaseModel, EmailStr, Field, field_validator
from datetime import datetime
from typing import Optional, List


# ─── User Schemas ─────────────────────────────────────────────────────────────

class UserBase(BaseModel):
    name: str
    email: str

class UserCreate(UserBase):
    pass

class UserOut(UserBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Participant Schemas ───────────────────────────────────────────────────────

class ParticipantBase(BaseModel):
    user_name: str

class ParticipantCreate(ParticipantBase):
    pass

class ParticipantOut(ParticipantBase):
    id: int
    meeting_id: str
    joined_at: datetime
    left_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Meeting Schemas ───────────────────────────────────────────────────────────

class MeetingBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None

class MeetingCreate(MeetingBase):
    """Used for creating an instant meeting — title defaults on backend."""
    title: str = Field(default="Instant Meeting", min_length=1, max_length=255)

class MeetingSchedule(MeetingBase):
    scheduled_at: datetime
    duration: int = Field(default=60, ge=1, le=1440)

    @field_validator("scheduled_at")
    @classmethod
    def scheduled_at_must_be_future(cls, v: datetime) -> datetime:
        # Allow a small buffer for timezone differences
        from datetime import timezone
        now = datetime.now(timezone.utc)
        if v.tzinfo is None:
            # Treat naive datetimes as UTC
            v = v.replace(tzinfo=timezone.utc)
        return v

class MeetingOut(BaseModel):
    id: int
    meeting_id: str
    title: str
    description: Optional[str] = None
    host_id: int
    scheduled_at: Optional[datetime] = None
    duration: int
    invite_link: str
    status: str
    created_at: datetime
    participants: List[ParticipantOut] = []

    model_config = {"from_attributes": True}

class MeetingListItem(BaseModel):
    id: int
    meeting_id: str
    title: str
    description: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    duration: int
    invite_link: str
    status: str
    created_at: datetime
    participant_count: int = 0

    model_config = {"from_attributes": True}

class JoinMeetingRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)

class LeaveMeetingRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)

class CreateMeetingResponse(BaseModel):
    id: int
    meeting_id: str
    invite_link: str
    title: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
