// TypeScript interfaces mirroring the FastAPI Pydantic schemas

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface Participant {
  id: number;
  meeting_id: string;
  user_name: string;
  joined_at: string;
  left_at: string | null;
}

export interface Meeting {
  id: number;
  meeting_id: string;
  title: string;
  description: string | null;
  host_id: number;
  scheduled_at: string | null;
  duration: number;
  invite_link: string;
  status: "active" | "scheduled" | "ended";
  created_at: string;
  participants: Participant[];
}

export interface MeetingListItem {
  id: number;
  meeting_id: string;
  title: string;
  description: string | null;
  scheduled_at: string | null;
  duration: number;
  invite_link: string;
  status: "active" | "scheduled" | "ended";
  created_at: string;
  participant_count: number;
}

export interface CreateMeetingResponse {
  id: number;
  meeting_id: string;
  invite_link: string;
  title: string;
  status: string;
  created_at: string;
}

export interface ScheduleMeetingPayload {
  title: string;
  description?: string;
  scheduled_at: string;
  duration: number;
}

export interface JoinMeetingPayload {
  name: string;
}

export interface LeaveMeetingPayload {
  name: string;
}

// Local UI types (not from API)
export interface LocalParticipant {
  id: string;
  name: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isLocal: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  timestamp: Date;
  isLocal: boolean;
}
