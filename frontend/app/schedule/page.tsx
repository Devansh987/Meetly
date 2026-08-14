"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopNavbar from "@/components/TopNavbar";
import ScheduleModal from "@/components/ScheduleModal";
import { ToastContainer } from "@/components/Toast";
import { useRouter } from "next/navigation";

export default function SchedulePage() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(true);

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
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #7c3aed 0%, #db2777 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                boxShadow: "0 0 32px rgba(124, 58, 237, 0.3)",
              }}
            >
              <Calendar size={28} color="white" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 }}>
              Schedule a Meeting
            </h1>
            <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 24 }}>
              Plan and organize your upcoming meetings
            </p>
            <button
              className="btn-primary"
              style={{ padding: "12px 28px", fontSize: 15 }}
              onClick={() => setShowModal(true)}
            >
              Schedule Meeting
            </button>
          </div>
        </main>
      </div>

      {showModal && (
        <ScheduleModal
          onClose={() => { setShowModal(false); router.push("/"); }}
          onScheduled={() => { setShowModal(false); router.push("/"); }}
        />
      )}

      <ToastContainer />
    </div>
  );
}
