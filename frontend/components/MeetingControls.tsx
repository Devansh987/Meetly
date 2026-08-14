"use client";

import {
  Mic, MicOff, Video, VideoOff, MonitorUp, Users, MessageSquare,
  Smile, MoreHorizontal, PhoneOff, Hand, Record
} from "lucide-react";

interface MeetingControlsProps {
  isMuted: boolean;
  isVideoOff: boolean;
  showParticipants: boolean;
  showChat: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onToggleParticipants: () => void;
  onToggleChat: () => void;
  onLeave: () => void;
  participantCount: number;
}

interface ControlButtonProps {
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  label: string;
  isActive?: boolean;
  isDanger?: boolean;
  onClick: () => void;
  badge?: number;
}

function ControlButton({ icon, activeIcon, label, isActive, isDanger, onClick, badge }: ControlButtonProps) {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative" }}
    >
      <button
        onClick={onClick}
        title={label}
        style={{
          background: isDanger
            ? "var(--red-500)"
            : isActive
            ? "rgba(59, 130, 246, 0.2)"
            : "rgba(255,255,255,0.06)",
          border: isActive && !isDanger
            ? "1px solid rgba(59,130,246,0.4)"
            : "1px solid rgba(255,255,255,0.1)",
          borderRadius: "var(--radius-md)",
          color: isDanger ? "white" : isActive ? "var(--blue-400)" : "var(--text-primary)",
          cursor: "pointer",
          width: 48,
          height: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all var(--transition-fast)",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          if (!isDanger) {
            (e.currentTarget as HTMLButtonElement).style.background = isActive
              ? "rgba(59, 130, 246, 0.3)"
              : "rgba(255,255,255,0.12)";
          } else {
            (e.currentTarget as HTMLButtonElement).style.background = "var(--red-400)";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = isDanger
            ? "var(--red-500)"
            : isActive
            ? "rgba(59, 130, 246, 0.2)"
            : "rgba(255,255,255,0.06)";
        }}
      >
        {isActive && activeIcon ? activeIcon : icon}
        {badge !== undefined && badge > 0 && (
          <span
            style={{
              position: "absolute",
              top: -6,
              right: -6,
              background: "var(--blue-500)",
              color: "white",
              fontSize: 10,
              fontWeight: 700,
              width: 18,
              height: 18,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {badge}
          </span>
        )}
      </button>
      <span style={{ fontSize: 11, color: "var(--text-muted)", whiteSpace: "nowrap" }}>{label}</span>
    </div>
  );
}

export default function MeetingControls({
  isMuted,
  isVideoOff,
  showParticipants,
  showChat,
  onToggleMute,
  onToggleVideo,
  onToggleParticipants,
  onToggleChat,
  onLeave,
  participantCount,
}: MeetingControlsProps) {
  return (
    <div
      style={{
        height: 88,
        background: "rgba(8, 13, 26, 0.95)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: "0 24px",
        flexShrink: 0,
        overflowX: "auto",
      }}
    >
      {/* Mute */}
      <ControlButton
        icon={<Mic size={20} />}
        activeIcon={<MicOff size={20} />}
        label={isMuted ? "Unmute" : "Mute"}
        isActive={isMuted}
        onClick={onToggleMute}
      />

      {/* Video */}
      <ControlButton
        icon={<Video size={20} />}
        activeIcon={<VideoOff size={20} />}
        label={isVideoOff ? "Start Video" : "Stop Video"}
        isActive={isVideoOff}
        onClick={onToggleVideo}
      />

      <div style={{ width: 1, height: 36, background: "rgba(255,255,255,0.08)", margin: "0 4px" }} />

      {/* Share Screen */}
      <ControlButton
        icon={<MonitorUp size={20} />}
        label="Share Screen"
        onClick={() => {}}
      />

      {/* Reactions */}
      <ControlButton
        icon={<Smile size={20} />}
        label="Reactions"
        onClick={() => {}}
      />

      <div style={{ width: 1, height: 36, background: "rgba(255,255,255,0.08)", margin: "0 4px" }} />

      {/* Participants */}
      <ControlButton
        icon={<Users size={20} />}
        label="Participants"
        isActive={showParticipants}
        onClick={onToggleParticipants}
        badge={participantCount}
      />

      {/* Chat */}
      <ControlButton
        icon={<MessageSquare size={20} />}
        label="Chat"
        isActive={showChat}
        onClick={onToggleChat}
      />

      {/* More */}
      <ControlButton
        icon={<MoreHorizontal size={20} />}
        label="More"
        onClick={() => {}}
      />

      <div style={{ width: 1, height: 36, background: "rgba(255,255,255,0.08)", margin: "0 4px" }} />

      {/* Leave */}
      <ControlButton
        icon={<PhoneOff size={20} />}
        label="Leave"
        isDanger
        onClick={onLeave}
      />
    </div>
  );
}
