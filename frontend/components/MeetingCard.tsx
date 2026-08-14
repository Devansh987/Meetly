"use client";

// MeetingCard is a generic card used in grid/list layouts.
// The dashboard uses UpcomingMeetingCard and RecentMeetingItem for specialized views.

import { Video, Clock } from "lucide-react";
import { type MeetingListItem } from "@/lib/types";
import { formatMeetingTime, formatDuration } from "@/lib/utils";

interface MeetingCardProps {
  meeting: MeetingListItem;
  onClick?: () => void;
}

export default function MeetingCard({ meeting, onClick }: MeetingCardProps) {
  return (
    <div
      className="card"
      onClick={onClick}
      style={{
        padding: "20px",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "var(--radius-md)",
            background: "var(--gradient-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Video size={18} color="white" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {meeting.title}
          </h3>
          <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "monospace" }}>
            {meeting.meeting_id}
          </span>
        </div>
      </div>
      <div style={{ fontSize: 12, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 6 }}>
        <Clock size={12} />
        {formatMeetingTime(meeting.scheduled_at)} · {formatDuration(meeting.duration)}
      </div>
    </div>
  );
}
