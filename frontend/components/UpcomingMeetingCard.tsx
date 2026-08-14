"use client";

import { useRouter } from "next/navigation";
import { Calendar, Clock, Users, MoreVertical, Video, Copy, ExternalLink } from "lucide-react";
import { type MeetingListItem } from "@/lib/types";
import { formatMeetingTime, formatDuration, getInitials } from "@/lib/utils";
import { toast } from "./Toast";
import { joinMeeting } from "@/lib/api";

const MOCK_AVATARS = ["DT", "AS", "RS", "KV"];
const AVATAR_COLORS = ["var(--gradient-primary)", "linear-gradient(135deg, #059669 0%, #10b981 100%)", "linear-gradient(135deg, #dc2626 0%, #f87171 100%)", "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)"];

interface UpcomingMeetingCardProps {
  meeting: MeetingListItem;
}

export default function UpcomingMeetingCard({ meeting }: UpcomingMeetingCardProps) {
  const router = useRouter();

  async function handleJoin() {
    try {
      await joinMeeting(meeting.meeting_id, "Devansh Tomar");
      router.push(`/meeting/${meeting.meeting_id}?name=Devansh%20Tomar`);
    } catch {
      toast.error("Failed to join meeting");
    }
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(meeting.invite_link);
    toast.success("Invite link copied!");
  }

  return (
    <div
      className="card animate-fade-in"
      style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 20 }}
    >
      {/* Date block */}
      <div
        style={{
          minWidth: 56,
          textAlign: "center",
          background: "var(--bg-elevated)",
          borderRadius: "var(--radius-md)",
          padding: "10px 8px",
          border: "1px solid var(--border-card)",
        }}
      >
        {meeting.scheduled_at ? (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--blue-400)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              {new Date(meeting.scheduled_at).toLocaleDateString("en-IN", { month: "short" })}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text-primary)", lineHeight: 1 }}>
              {new Date(meeting.scheduled_at).getDate()}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>
              {new Date(meeting.scheduled_at).toLocaleDateString("en-IN", { weekday: "short" })}
            </div>
          </>
        ) : (
          <Video size={20} color="var(--blue-400)" />
        )}
      </div>

      {/* Main info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {meeting.title}
          </h3>
          <span className="badge badge-blue">Upcoming</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 12, color: "var(--text-muted)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <Clock size={12} />
            {formatMeetingTime(meeting.scheduled_at)} · {formatDuration(meeting.duration)}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <Video size={12} />
            Meeting ID: {meeting.meeting_id}
          </span>
        </div>
      </div>

      {/* Participant avatars */}
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex" }}>
          {MOCK_AVATARS.slice(0, 3).map((initials, i) => (
            <div
              key={i}
              className="avatar"
              style={{
                width: 28,
                height: 28,
                background: AVATAR_COLORS[i],
                color: "white",
                fontSize: 10,
                border: "2px solid var(--bg-card)",
                marginLeft: i > 0 ? -8 : 0,
                zIndex: 3 - i,
              }}
            >
              {initials}
            </div>
          ))}
        </div>
        {MOCK_AVATARS.length > 3 && (
          <div
            className="avatar"
            style={{
              width: 28,
              height: 28,
              background: "var(--bg-elevated)",
              border: "2px solid var(--bg-card)",
              color: "var(--text-muted)",
              fontSize: 10,
              marginLeft: -8,
            }}
          >
            +{MOCK_AVATARS.length - 3}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={handleJoin}
          className="btn-primary"
          style={{ padding: "8px 18px", fontSize: 13 }}
        >
          Join
        </button>
        <button
          onClick={handleCopyLink}
          style={{
            background: "none",
            border: "1px solid var(--border-card)",
            borderRadius: "var(--radius-md)",
            color: "var(--text-secondary)",
            cursor: "pointer",
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all var(--transition-fast)",
          }}
          title="Copy invite link"
        >
          <MoreVertical size={16} />
        </button>
      </div>
    </div>
  );
}
