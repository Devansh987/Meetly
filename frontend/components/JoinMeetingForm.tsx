"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, ArrowRight, CheckCircle, AlertCircle } from "lucide-react";
import { getMeeting, joinMeeting } from "@/lib/api";
import { extractMeetingIdFromUrl, isValidMeetingId } from "@/lib/utils";
import { toast } from "./Toast";

export default function JoinMeetingForm() {
  const router = useRouter();
  const [meetingInput, setMeetingInput] = useState("");
  const [name, setName] = useState("Devansh Tomar");
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState("");
  const [meetingValid, setMeetingValid] = useState<boolean | null>(null);

  const meetingId = extractMeetingIdFromUrl(meetingInput);

  async function validateMeeting(id: string) {
    if (!isValidMeetingId(id)) return;
    setValidating(true);
    setError("");
    try {
      await getMeeting(id);
      setMeetingValid(true);
    } catch {
      setMeetingValid(false);
      setError(`Meeting "${id}" not found. Please check the ID.`);
    } finally {
      setValidating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!meetingInput.trim()) {
      setError("Please enter a meeting ID or invite link");
      return;
    }
    if (!isValidMeetingId(meetingId)) {
      setError("Invalid meeting ID format. Expected: XXX-XXX-XXX");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }

    setLoading(true);
    try {
      // Verify meeting exists before joining
      await getMeeting(meetingId);
      await joinMeeting(meetingId, name.trim());
      toast.success("Joining meeting...");
      router.push(`/meeting/${meetingId}?name=${encodeURIComponent(name.trim())}`);
    } catch (err: any) {
      setError(err.message || "Failed to join meeting");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Meeting ID field */}
      <div>
        <label className="label">Meeting ID</label>
        <div style={{ position: "relative" }}>
          <input
            className="input-field"
            value={meetingInput}
            onChange={(e) => {
              setMeetingInput(e.target.value);
              setMeetingValid(null);
              setError("");
            }}
            onBlur={() => validateMeeting(meetingId)}
            placeholder="847-392-156"
            style={{
              paddingRight: 44,
              borderColor: meetingValid === true
                ? "var(--green-500)"
                : meetingValid === false
                ? "var(--red-500)"
                : undefined,
            }}
          />
          <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)" }}>
            {validating && <div className="spinner" style={{ width: 16, height: 16 }} />}
            {!validating && meetingValid === true && <CheckCircle size={16} color="var(--green-400)" />}
            {!validating && meetingValid === false && <AlertCircle size={16} color="var(--red-400)" />}
          </div>
        </div>
      </div>

      {/* Name field */}
      <div>
        <label className="label">Your Name</label>
        <input
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Devansh Tomar"
        />
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            borderRadius: "var(--radius-md)",
            fontSize: 13,
            color: "var(--red-400)",
          }}
        >
          <AlertCircle size={14} />
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        className="btn-primary"
        disabled={loading}
        style={{ width: "100%", padding: "13px", fontSize: 15 }}
      >
        {loading ? (
          <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <div className="spinner" style={{ width: 16, height: 16 }} />
            Joining...
          </span>
        ) : (
          <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            Join Meeting
            <ArrowRight size={16} />
          </span>
        )}
      </button>

      {/* Divider */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div className="divider" style={{ flex: 1, margin: 0 }} />
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>or</span>
        <div className="divider" style={{ flex: 1, margin: 0 }} />
      </div>

      {/* Paste invite link */}
      <button
        type="button"
        style={{
          background: "none",
          border: "none",
          color: "var(--blue-400)",
          cursor: "pointer",
          fontSize: 13,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          fontWeight: 500,
          transition: "opacity var(--transition-fast)",
        }}
        onClick={() => {
          navigator.clipboard.readText().then((text) => {
            setMeetingInput(text);
            const id = extractMeetingIdFromUrl(text);
            if (isValidMeetingId(id)) validateMeeting(id);
          }).catch(() => {
            toast.info("Paste your invite link in the meeting ID field");
          });
        }}
      >
        <Link2 size={14} />
        Paste invite link to join
      </button>
    </form>
  );
}
