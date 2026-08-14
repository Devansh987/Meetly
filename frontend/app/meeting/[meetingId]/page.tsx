"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { getMeeting } from "@/lib/api";
import { type Meeting } from "@/lib/types";
import MeetingRoom from "@/components/MeetingRoom";
import { ToastContainer } from "@/components/Toast";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function MeetingPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const meetingId = params.meetingId as string;
  const participantName = searchParams.get("name") || "Devansh Tomar";

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getMeeting(meetingId);
        setMeeting(data);
      } catch (err: any) {
        setError(err.message || "Meeting not found");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [meetingId]);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "var(--bg-primary)",
          gap: 16,
        }}
      >
        <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        <p style={{ fontSize: 15, color: "var(--text-secondary)" }}>Connecting to meeting...</p>
        <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Meeting ID: {meetingId}</p>
      </div>
    );
  }

  if (error || !meeting) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          background: "var(--bg-primary)",
          gap: 16,
          padding: 24,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "rgba(239, 68, 68, 0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AlertCircle size={28} color="var(--red-400)" />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--text-primary)" }}>Meeting Not Found</h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", maxWidth: 400 }}>
          {error || `The meeting "${meetingId}" does not exist. It may have ended or the ID is incorrect.`}
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <Link href="/join">
            <button className="btn-primary" style={{ padding: "10px 24px" }}>Join Another Meeting</button>
          </Link>
          <Link href="/">
            <button className="btn-ghost" style={{ padding: "10px 24px" }}>Go to Dashboard</button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <MeetingRoom meeting={meeting} participantName={participantName} />
      <ToastContainer />
    </>
  );
}
