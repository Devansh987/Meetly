"use client";

import { useState } from "react";
import { X, Calendar, Clock, Timer, Globe, Sparkles } from "lucide-react";
import { scheduleMeeting } from "@/lib/api";
import { toast } from "./Toast";

interface ScheduleModalProps {
  onClose: () => void;
  onScheduled: () => void;
}

const DURATIONS = [
  { label: "30 minutes", value: 30 },
  { label: "1 hour", value: 60 },
  { label: "1.5 hours", value: 90 },
  { label: "2 hours", value: 120 },
  { label: "3 hours", value: 180 },
];

const TIMEZONES = [
  { label: "(GMT+05:30) Asia/Kolkata", value: "Asia/Kolkata" },
  { label: "(GMT+00:00) UTC", value: "UTC" },
  { label: "(GMT-05:00) America/New_York", value: "America/New_York" },
  { label: "(GMT-08:00) America/Los_Angeles", value: "America/Los_Angeles" },
  { label: "(GMT+01:00) Europe/London", value: "Europe/London" },
];

export default function ScheduleModal({ onClose, onScheduled }: ScheduleModalProps) {
  const now = new Date();
  const defaultDate = new Date(now.getTime() + 60 * 60 * 1000); // +1 hour

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(defaultDate.toISOString().split("T")[0]);
  const [time, setTime] = useState(`${String(defaultDate.getHours()).padStart(2, "0")}:${String(defaultDate.getMinutes()).padStart(2, "0")}`);
  const [duration, setDuration] = useState(60);
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scheduledMeeting, setScheduledMeeting] = useState<{ meeting_id: string; invite_link: string } | null>(null);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Meeting topic is required";
    if (!date) errs.date = "Date is required";
    if (!time) errs.time = "Time is required";

    const scheduledAt = new Date(`${date}T${time}:00`);
    if (isNaN(scheduledAt.getTime())) {
      errs.date = "Invalid date or time";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
      const meeting = await scheduleMeeting({
        title: title.trim(),
        description: description.trim() || undefined,
        scheduled_at: scheduledAt,
        duration,
      });
      setScheduledMeeting({ meeting_id: meeting.meeting_id, invite_link: meeting.invite_link });
      toast.success("Meeting scheduled successfully!");
      onScheduled();
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule meeting");
    } finally {
      setLoading(false);
    }
  }

  function copyInviteLink() {
    if (scheduledMeeting) {
      navigator.clipboard.writeText(scheduledMeeting.invite_link);
      toast.success("Invite link copied!");
    }
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "var(--radius-md)",
                background: "var(--gradient-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Calendar size={18} color="white" />
            </div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Schedule Meeting</h2>
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Plan your upcoming meeting</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Success state */}
        {scheduledMeeting ? (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "rgba(34, 197, 94, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <Sparkles size={28} color="var(--green-400)" />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>Meeting Scheduled!</h3>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 20 }}>
              Your meeting has been created with ID:
            </p>
            <div
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-card)",
                borderRadius: "var(--radius-md)",
                padding: "14px 20px",
                marginBottom: 16,
                fontFamily: "monospace",
                fontSize: 20,
                fontWeight: 700,
                color: "var(--blue-400)",
                letterSpacing: "0.1em",
              }}
            >
              {scheduledMeeting.meeting_id}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button className="btn-ghost" onClick={copyInviteLink}>
                Copy Invite Link
              </button>
              <button className="btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Meeting Topic */}
            <div style={{ marginBottom: 16 }}>
              <label className="label">Meeting Topic *</label>
              <input
                className="input-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Frontend Team Sync"
              />
              {errors.title && <p style={{ color: "var(--red-400)", fontSize: 12, marginTop: 4 }}>{errors.title}</p>}
            </div>

            {/* Description */}
            <div style={{ marginBottom: 16 }}>
              <label className="label">Description (Optional)</label>
              <textarea
                className="input-field"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description..."
                rows={3}
                style={{ resize: "vertical", fontFamily: "inherit" }}
              />
            </div>

            {/* Date & Time row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <div>
                <label className="label" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Calendar size={12} /> Date *
                </label>
                <input
                  type="date"
                  className="input-field"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={{ colorScheme: "dark" }}
                />
                {errors.date && <p style={{ color: "var(--red-400)", fontSize: 12, marginTop: 4 }}>{errors.date}</p>}
              </div>
              <div>
                <label className="label" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Clock size={12} /> Time *
                </label>
                <input
                  type="time"
                  className="input-field"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  style={{ colorScheme: "dark" }}
                />
                {errors.time && <p style={{ color: "var(--red-400)", fontSize: 12, marginTop: 4 }}>{errors.time}</p>}
              </div>
            </div>

            {/* Duration & Timezone row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              <div>
                <label className="label" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Timer size={12} /> Duration
                </label>
                <select
                  className="input-field"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  style={{ appearance: "none", cursor: "pointer" }}
                >
                  {DURATIONS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Globe size={12} /> Timezone
                </label>
                <select
                  className="input-field"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  style={{ appearance: "none", cursor: "pointer" }}
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Auto-generate badge */}
            <div
              style={{
                background: "rgba(59, 130, 246, 0.08)",
                border: "1px solid rgba(59, 130, 246, 0.2)",
                borderRadius: "var(--radius-md)",
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 20,
                fontSize: 12,
                color: "var(--text-secondary)",
              }}
            >
              <Sparkles size={14} color="var(--blue-400)" />
              A unique meeting ID and invite link will be generated automatically.
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn-primary" disabled={loading} style={{ minWidth: 140 }}>
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                    <div className="spinner" style={{ width: 14, height: 14 }} />
                    Scheduling...
                  </span>
                ) : "Schedule Meeting"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
