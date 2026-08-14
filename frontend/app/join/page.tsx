"use client";

import { Video } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNavbar from "@/components/TopNavbar";
import JoinMeetingForm from "@/components/JoinMeetingForm";
import { ToastContainer } from "@/components/Toast";

export default function JoinPage() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-primary)" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopNavbar />
        <main
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <div style={{ width: "100%", maxWidth: 460, animation: "fadeIn 400ms ease both" }}>
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #059669 0%, #0d9488 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  boxShadow: "0 0 32px rgba(5, 150, 105, 0.3)",
                }}
              >
                <Video size={28} color="white" />
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 }}>
                Join Meeting
              </h1>
              <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                Enter a meeting ID to join a meeting
              </p>
            </div>

            {/* Form */}
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border-card)",
                borderRadius: "var(--radius-xl)",
                padding: "32px",
              }}
            >
              <JoinMeetingForm />
            </div>

            {/* Info */}
            <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 20 }}>
              By joining, you agree to our{" "}
              <span style={{ color: "var(--blue-400)", cursor: "pointer" }}>Terms of Service</span>
              {" "}and{" "}
              <span style={{ color: "var(--blue-400)", cursor: "pointer" }}>Privacy Policy</span>
            </p>
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
