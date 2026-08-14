import type {
  CreateMeetingResponse,
  Meeting,
  MeetingListItem,
  Participant,
  ScheduleMeetingPayload,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    // Try to extract a human-readable error from the FastAPI response
    let detail = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {}
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// ─── Meeting API ──────────────────────────────────────────────────────────────

/** Create an instant meeting and return its meeting_id and invite_link. */
export async function createMeeting(): Promise<CreateMeetingResponse> {
  return request<CreateMeetingResponse>("/api/meetings", { method: "POST" });
}

/** Fetch a meeting by its meeting_id (e.g. "847-392-156"). */
export async function getMeeting(meetingId: string): Promise<Meeting> {
  return request<Meeting>(`/api/meetings/${meetingId}`);
}

/** Schedule a future meeting. */
export async function scheduleMeeting(payload: ScheduleMeetingPayload): Promise<Meeting> {
  return request<Meeting>("/api/meetings/schedule", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** Return all upcoming (scheduled) meetings. */
export async function getUpcomingMeetings(): Promise<MeetingListItem[]> {
  return request<MeetingListItem[]>("/api/meetings/upcoming");
}

/** Return recent (active/ended) meetings. */
export async function getRecentMeetings(): Promise<MeetingListItem[]> {
  return request<MeetingListItem[]>("/api/meetings/recent");
}

// ─── Participant API ──────────────────────────────────────────────────────────

/** Record a participant joining a meeting. */
export async function joinMeeting(meetingId: string, name: string): Promise<Participant> {
  return request<Participant>(`/api/meetings/${meetingId}/join`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

/** Record a participant leaving a meeting. */
export async function leaveMeeting(meetingId: string, name: string): Promise<Participant> {
  return request<Participant>(`/api/meetings/${meetingId}/leave`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}
