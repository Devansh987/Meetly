"use client";

import { useRouter } from "next/navigation";
import { Video, Clock, ChevronRight } from "lucide-react";
import { type MeetingListItem } from "@/lib/types";
import { timeAgo, formatDuration } from "@/lib/utils";

interface RecentMeetingItemProps {
  meeting: MeetingListItem;
}

export default function RecentMeetingItem({ meeting }: RecentMeetingItemProps) {
  const router = useRouter();

  const statusBadge = {
    ended: { label: "Ended", className: "badge-red" },
    active: { label: "Active", className: "badge-green" },
    scheduled: { label: "Scheduled", className: "badge-blue" },
  }[meeting.status] ?? { label: meeting.status, className: "badge-blue" };

  return (
    <div
      onClick={() => router.push(`/meeting/${meeting.meeting_id}?name=Devansh%20Tomar`)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 20px",
        borderRadius: "var(--radius-md)",
        cursor: "pointer",
        transition: "background var(--transition-fast)",
        borderBottom: "1px solid var(--border-subtle)",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = "var(--bg-card-hover)")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = "transparent")}
    >
      {/* Icon */}
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "var(--radius-md)",
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-card)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Video size={18} color="var(--blue-400)" />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", marginBottom: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {meeting.title}
        </div>
        <div style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", gap: 12, alignItems: "center" }}>
          <span>{timeAgo(meeting.created_at)}</span>
          <span>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={11} />
            {formatDuration(meeting.duration)}
          </span>
          <span>·</span>
          <span>ID: {meeting.meeting_id}</span>
        </div>
      </div>

      {/* Status */}
      <span className={`badge ${statusBadge.className}`}>{statusBadge.label}</span>

      <ChevronRight size={16} color="var(--text-muted)" />
    </div>
  );
}
