"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Video, UserPlus, Calendar, ChevronRight, Sparkles, TrendingUp } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNavbar from "@/components/TopNavbar";
import QuickActionCard from "@/components/QuickActionCard";
import UpcomingMeetingCard from "@/components/UpcomingMeetingCard";
import RecentMeetingItem from "@/components/RecentMeetingItem";
import ScheduleModal from "@/components/ScheduleModal";
import { ToastContainer, toast } from "@/components/Toast";
import { createMeeting, getUpcomingMeetings, getRecentMeetings, joinMeeting } from "@/lib/api";
import { type MeetingListItem } from "@/lib/types";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [upcomingMeetings, setUpcomingMeetings] = useState<MeetingListItem[]>([]);
  const [recentMeetings, setRecentMeetings] = useState<MeetingListItem[]>([]);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMeetings = useCallback(async () => {
    try {
      const [upcoming, recent] = await Promise.all([
        getUpcomingMeetings(),
        getRecentMeetings(),
      ]);
      setUpcomingMeetings(upcoming);
      setRecentMeetings(recent);
    } catch (err: any) {
      setError("Unable to connect to server. Make sure the backend is running.");
    } finally {
      setLoadingMeetings(false);
    }
  }, []);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  async function handleNewMeeting() {
    setCreating(true);
    try {
      const meeting = await createMeeting();
      toast.success("Meeting created!");
      await joinMeeting(meeting.meeting_id, "Devansh Tomar");
      router.push(`/meeting/${meeting.meeting_id}?name=Devansh%20Tomar`);
    } catch (err: any) {
      toast.error(err.message || "Failed to create meeting");
      setCreating(false);
    }
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopNavbar />
        <main style={{ flex: 1, padding: "32px 36px", overflowY: "auto" }}>
          {/* Header */}
          <div style={{ marginBottom: 32, animation: "fadeIn 400ms ease both" }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary)", marginBottom: 6 }}>
              {getGreeting()}, Devansh 👋
            </h1>
            <p style={{ fontSize: 15, color: "var(--text-secondary)" }}>
              Ready to connect and collaborate
            </p>
          </div>

          {/* Server error */}
          {error && (
            <div
              style={{
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                borderRadius: "var(--radius-md)",
                padding: "14px 20px",
                color: "var(--red-400)",
                fontSize: 13,
                marginBottom: 24,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {/* Quick actions */}
          <div style={{ display: "flex", gap: 16, marginBottom: 40, flexWrap: "wrap" }}>
            <QuickActionCard
              title="New Meeting"
              subtitle="Start an instant meeting"
              icon={Video}
              gradient="linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%)"
              iconBg="rgba(255,255,255,0.15)"
              onClick={handleNewMeeting}
              loading={creating}
            />
            <QuickActionCard
              title="Join Meeting"
              subtitle="Join with meeting ID"
              icon={UserPlus}
              gradient="linear-gradient(135deg, #059669 0%, #0d9488 100%)"
              iconBg="rgba(255,255,255,0.15)"
              onClick={() => router.push("/join")}
            />
            <QuickActionCard
              title="Schedule Meeting"
              subtitle="Plan your meeting"
              icon={Calendar}
              gradient="linear-gradient(135deg, #7c3aed 0%, #db2777 100%)"
              iconBg="rgba(255,255,255,0.15)"
              onClick={() => setShowScheduleModal(true)}
            />
          </div>

          {/* Upcoming Meetings */}
          <section style={{ marginBottom: 36 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                <TrendingUp size={18} color="var(--blue-400)" />
                Upcoming Meetings
              </h2>
              <button
                style={{ background: "none", border: "none", color: "var(--blue-400)", fontSize: 13, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}
              >
                View all <ChevronRight size={14} />
              </button>
            </div>

            {loadingMeetings ? (
              <LoadingCard label="Loading upcoming meetings..." />
            ) : upcomingMeetings.length === 0 ? (
              <EmptyState
                icon={<Calendar size={28} color="var(--text-muted)" />}
                title="No upcoming meetings"
                subtitle="Schedule a meeting to see it here"
                action={<button className="btn-primary" style={{ marginTop: 12, padding: "8px 18px", fontSize: 13 }} onClick={() => setShowScheduleModal(true)}>Schedule Meeting</button>}
              />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {upcomingMeetings.map((m) => (
                  <UpcomingMeetingCard key={m.id} meeting={m} />
                ))}
              </div>
            )}
          </section>

          {/* Recent Meetings */}
          <section>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                <Sparkles size={18} color="var(--purple-400)" />
                Recent Meetings
              </h2>
              <button
                style={{ background: "none", border: "none", color: "var(--blue-400)", fontSize: 13, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}
              >
                View all <ChevronRight size={14} />
              </button>
            </div>

            {loadingMeetings ? (
              <LoadingCard label="Loading recent meetings..." />
            ) : recentMeetings.length === 0 ? (
              <EmptyState
                icon={<Video size={28} color="var(--text-muted)" />}
                title="No recent meetings"
                subtitle="Your past meetings will appear here"
              />
            ) : (
              <div className="card" style={{ padding: "8px 0" }}>
                {recentMeetings.map((m) => (
                  <RecentMeetingItem key={m.id} meeting={m} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {showScheduleModal && (
        <ScheduleModal
          onClose={() => setShowScheduleModal(false)}
          onScheduled={() => {
            setShowScheduleModal(false);
            fetchMeetings();
          }}
        />
      )}

      <ToastContainer />
    </div>
  );
}

function LoadingCard({ label }: { label: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "20px",
        background: "var(--bg-card)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-card)",
        color: "var(--text-secondary)",
        fontSize: 14,
      }}
    >
      <div className="spinner" />
      {label}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 20px",
        background: "var(--bg-card)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border-card)",
        textAlign: "center",
      }}
    >
      <div style={{ marginBottom: 12, opacity: 0.5 }}>{icon}</div>
      <h3 style={{ fontSize: 15, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>{title}</h3>
      <p style={{ fontSize: 13, color: "var(--text-muted)" }}>{subtitle}</p>
      {action}
    </div>
  );
}
