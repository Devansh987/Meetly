"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Circle, Copy, X, Send, Mic, MicOff, Crown, Video as VideoIcon, VideoOff
} from "lucide-react";
import { leaveMeeting } from "@/lib/api";
import { type Meeting, type LocalParticipant, type ChatMessage } from "@/lib/types";
import { formatElapsed, getInitials } from "@/lib/utils";
import { toast } from "./Toast";
import MeetingControls from "./MeetingControls";
import ParticipantTile from "./ParticipantTile";

// Demo participants (non-local) to make the room feel populated
const DEMO_PARTICIPANTS: Omit<LocalParticipant, "id">[] = [
  { name: "Ananya Singh", isMuted: false, isVideoOff: false, isLocal: false },
  { name: "Rohit Sharma", isMuted: true, isVideoOff: false, isLocal: false },
  { name: "Kritika", isMuted: true, isVideoOff: true, isLocal: false },
];

const DEMO_MESSAGES: ChatMessage[] = [
  { id: "1", sender: "Ananya Singh", message: "Are we starting?", timestamp: new Date(Date.now() - 120000), isLocal: false },
  { id: "2", sender: "Devansh Tomar", message: "Yes, give me 2 minutes.", timestamp: new Date(Date.now() - 60000), isLocal: true },
  { id: "3", sender: "Rohit Sharma", message: "Sounds good! Ready on my end.", timestamp: new Date(Date.now() - 30000), isLocal: false },
];

interface MeetingRoomProps {
  meeting: Meeting;
  participantName: string;
}

export default function MeetingRoom({ meeting, participantName }: MeetingRoomProps) {
  const router = useRouter();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Local media state
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  // UI state
  const [showParticipants, setShowParticipants] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(DEMO_MESSAGES);
  const [isRecording, setIsRecording] = useState(false);

  // Participants (local + demo)
  const [participants] = useState<LocalParticipant[]>([
    { id: "local", name: participantName, isMuted: false, isVideoOff: false, isLocal: true },
    ...DEMO_PARTICIPANTS.map((p, i) => ({ ...p, id: `demo-${i}` })),
  ]);

  // ── Media setup ────────────────────────────────────────────────────────────
  useEffect(() => {
    async function startMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err: any) {
        // Gracefully degrade — meeting still works without camera
        const msg = err.name === "NotAllowedError"
          ? "Camera access was denied. You can continue with your camera disabled."
          : "Could not access camera/microphone. Continuing without media.";
        setMediaError(msg);
        setIsVideoOff(true);
        setIsMuted(true);
      }
    }
    startMedia();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // ── Elapsed timer ──────────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  // ── Control handlers ───────────────────────────────────────────────────────
  const handleToggleMute = useCallback(() => {
    if (streamRef.current) {
      const audioTracks = streamRef.current.getAudioTracks();
      audioTracks.forEach((t) => (t.enabled = isMuted));
    }
    setIsMuted((prev) => !prev);
  }, [isMuted]);

  const handleToggleVideo = useCallback(() => {
    if (streamRef.current) {
      const videoTracks = streamRef.current.getVideoTracks();
      videoTracks.forEach((t) => (t.enabled = isVideoOff));
    }
    setIsVideoOff((prev) => !prev);
  }, [isVideoOff]);

  const handleLeave = useCallback(async () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    try {
      await leaveMeeting(meeting.meeting_id, participantName);
    } catch {}
    toast.info("You left the meeting");
    router.push("/");
  }, [meeting.meeting_id, participantName, router]);

  function handleCopyInvite() {
    navigator.clipboard.writeText(meeting.invite_link);
    toast.success("Invite link copied!");
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        sender: participantName,
        message: chatInput.trim(),
        timestamp: new Date(),
        isLocal: true,
      },
    ]);
    setChatInput("");
  }

  // ── Grid layout for participant tiles ──────────────────────────────────────
  const mainParticipants = participants.slice(0, 4);
  const sidebarOpen = showParticipants || showChat;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "var(--bg-primary)",
        overflow: "hidden",
      }}
    >
      {/* ── Top bar ──────────────────────────────────────────────────────────── */}
      <div
        style={{
          height: 56,
          background: "rgba(8, 13, 26, 0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 16,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className="status-dot" />
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
            Meeting ID: {meeting.meeting_id}
          </span>
          <button
            onClick={handleCopyInvite}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
              padding: 4,
              display: "flex",
              alignItems: "center",
            }}
            title="Copy invite link"
          >
            <Copy size={13} />
          </button>
        </div>

        {/* Recording indicator */}
        <button
          onClick={() => setIsRecording((r) => !r)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: isRecording ? "rgba(239, 68, 68, 0.15)" : "rgba(255,255,255,0.06)",
            border: isRecording ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(255,255,255,0.1)",
            borderRadius: "var(--radius-md)",
            padding: "5px 12px",
            cursor: "pointer",
            color: isRecording ? "var(--red-400)" : "var(--text-muted)",
            fontSize: 12,
            fontWeight: 600,
            transition: "all var(--transition-fast)",
          }}
        >
          <Circle
            size={8}
            fill={isRecording ? "var(--red-400)" : "transparent"}
            color={isRecording ? "var(--red-400)" : "var(--text-muted)"}
            style={{ animation: isRecording ? "pulse-glow 1.5s ease infinite" : "none" }}
          />
          {isRecording ? "Recording" : "Record"}
        </button>

        <span style={{ marginLeft: "auto", fontSize: 15, fontWeight: 700, color: "var(--text-primary)", fontVariantNumeric: "tabular-nums" }}>
          {formatElapsed(elapsed)}
        </span>

        <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: 8 }}>
          {meeting.title}
        </span>
      </div>

      {/* ── Media error banner ────────────────────────────────────────────────── */}
      {mediaError && (
        <div
          style={{
            background: "rgba(234, 179, 8, 0.1)",
            border: "1px solid rgba(234, 179, 8, 0.2)",
            padding: "10px 20px",
            fontSize: 13,
            color: "var(--yellow-400)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <span>{mediaError}</span>
          <button onClick={() => setMediaError(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--yellow-400)" }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Main area ─────────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Video grid */}
        <div style={{ flex: 1, padding: 16, display: "flex", flexDirection: "column", gap: 12, overflow: "hidden" }}>
          {/* Primary grid */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: participants.length <= 2 ? "1fr 1fr" : "repeat(2, 1fr)",
              gridTemplateRows: participants.length <= 2 ? "1fr" : "repeat(2, 1fr)",
              gap: 12,
              overflow: "hidden",
            }}
          >
            {mainParticipants.map((p, i) => (
              <ParticipantTile
                key={p.id}
                participant={p}
                index={i}
                videoRef={p.isLocal ? localVideoRef : undefined}
                isHost={i === 0}
              />
            ))}
          </div>
        </div>

        {/* ── Participants sidebar ─────────────────────────────────────────────── */}
        {showParticipants && (
          <div
            style={{
              width: 280,
              background: "var(--bg-secondary)",
              borderLeft: "1px solid var(--border-subtle)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              animation: "slideInRight 250ms ease both",
            }}
          >
            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
                Participants ({participants.length})
              </h3>
              <button
                onClick={() => setShowParticipants(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Host controls */}
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-subtle)" }}>
              <button
                className="btn-ghost"
                style={{ width: "100%", fontSize: 12, padding: "8px" }}
                onClick={() => toast.info("Mute All activated")}
              >
                Mute All
              </button>
            </div>

            {/* Participant list */}
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
              {participants.map((p, i) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 16px",
                    transition: "background var(--transition-fast)",
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = "var(--bg-card-hover)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = "transparent")}
                >
                  <div
                    className="avatar"
                    style={{
                      width: 36,
                      height: 36,
                      background: ["var(--gradient-primary)", "linear-gradient(135deg, #059669 0%, #10b981 100%)", "linear-gradient(135deg, #dc2626 0%, #f87171 100%)", "linear-gradient(135deg, #d97706 0%, #fbbf24 100%)"][i % 4],
                      color: "white",
                      fontSize: 12,
                    }}
                  >
                    {getInitials(p.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {p.name}{p.isLocal && " (You)"}
                    </div>
                    {i === 0 && (
                      <div style={{ fontSize: 11, color: "var(--yellow-400)", display: "flex", alignItems: "center", gap: 3 }}>
                        <Crown size={10} /> Host
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {p.isMuted ? <MicOff size={14} color="var(--red-400)" /> : <Mic size={14} color="var(--green-400)" />}
                    {p.isVideoOff ? <VideoOff size={14} color="var(--red-400)" /> : <VideoIcon size={14} color="var(--green-400)" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Chat sidebar ─────────────────────────────────────────────────────── */}
        {showChat && !showParticipants && (
          <div
            style={{
              width: 300,
              background: "var(--bg-secondary)",
              borderLeft: "1px solid var(--border-subtle)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              animation: "slideInRight 250ms ease both",
            }}
          >
            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>Meeting Chat</h3>
              <button
                onClick={() => setShowChat(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 16 }}>
              {chatMessages.map((msg) => (
                <div key={msg.id} style={{ display: "flex", flexDirection: "column", alignItems: msg.isLocal ? "flex-end" : "flex-start" }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
                    {msg.isLocal ? "You" : msg.sender}
                  </span>
                  <div
                    style={{
                      background: msg.isLocal ? "var(--gradient-primary)" : "var(--bg-elevated)",
                      border: msg.isLocal ? "none" : "1px solid var(--border-card)",
                      borderRadius: msg.isLocal ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                      padding: "10px 14px",
                      maxWidth: "85%",
                      fontSize: 13,
                      color: "white",
                      lineHeight: 1.5,
                    }}
                  >
                    {msg.message}
                  </div>
                  <span style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 3 }}>
                    {msg.timestamp.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSendChat} style={{ padding: "12px 16px", borderTop: "1px solid var(--border-subtle)", display: "flex", gap: 8 }}>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type a message..."
                className="input-field"
                style={{ flex: 1, padding: "9px 12px" }}
              />
              <button type="submit" className="btn-primary" style={{ padding: "9px 14px", flexShrink: 0 }}>
                <Send size={14} />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ── Controls bar ─────────────────────────────────────────────────────── */}
      <MeetingControls
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        showParticipants={showParticipants}
        showChat={showChat}
        onToggleMute={handleToggleMute}
        onToggleVideo={handleToggleVideo}
        onToggleParticipants={() => { setShowParticipants((p) => !p); setShowChat(false); }}
        onToggleChat={() => { setShowChat((c) => !c); setShowParticipants(false); }}
        onLeave={handleLeave}
        participantCount={participants.length}
      />
    </div>
  );
}
