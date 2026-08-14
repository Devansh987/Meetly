"use client";

import { getInitials } from "@/lib/utils";
import { Mic, MicOff, Video, VideoOff, Crown } from "lucide-react";
import { type LocalParticipant } from "@/lib/types";

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
  "linear-gradient(135deg, #059669 0%, #10b981 100%)",
  "linear-gradient(135deg, #dc2626 0%, #f87171 100%)",
  "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)",
  "linear-gradient(135deg, #0891b2 0%, #22d3ee 100%)",
];

interface ParticipantTileProps {
  participant: LocalParticipant;
  index: number;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
  isHost?: boolean;
}

export default function ParticipantTile({ participant, index, videoRef, isHost }: ParticipantTileProps) {
  const gradient = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
  const initials = getInitials(participant.name);

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        background: "#0a0f1e",
        border: "1px solid var(--border-card)",
        aspectRatio: "16/9",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "border-color var(--transition-fast)",
      }}
    >
      {/* Video element (only for local participant) */}
      {participant.isLocal && videoRef && !participant.isVideoOff ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }}
        />
      ) : (
        /* Avatar when video off */
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            fontWeight: 700,
            color: "white",
          }}
        >
          {initials}
        </div>
      )}

      {/* Name + status bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
          padding: "24px 12px 10px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {isHost && <Crown size={12} color="var(--yellow-400)" />}
          <span style={{ fontSize: 13, fontWeight: 600, color: "white" }}>
            {participant.name}
            {participant.isLocal && " (You)"}
          </span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {participant.isMuted ? (
            <MicOff size={14} color="var(--red-400)" />
          ) : (
            <Mic size={14} color="var(--green-400)" />
          )}
          {participant.isVideoOff ? (
            <VideoOff size={14} color="var(--red-400)" />
          ) : (
            <Video size={14} color="var(--green-400)" />
          )}
        </div>
      </div>
    </div>
  );
}
