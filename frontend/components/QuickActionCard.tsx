"use client";

import { type LucideIcon, ArrowRight } from "lucide-react";

interface QuickActionCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  gradient: string;
  iconBg: string;
  onClick: () => void;
  loading?: boolean;
}

export default function QuickActionCard({
  title,
  subtitle,
  icon: Icon,
  gradient,
  iconBg,
  onClick,
  loading = false,
}: QuickActionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{
        background: gradient,
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "var(--radius-xl)",
        padding: "24px 20px",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.7 : 1,
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        transition: "all var(--transition-base)",
        position: "relative",
        overflow: "hidden",
        flex: 1,
        minWidth: 160,
      }}
      onMouseEnter={(e) => {
        if (!loading) {
          (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
          (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 40px rgba(0,0,0,0.4)";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
      }}
    >
      {/* Subtle shimmer overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%)",
          pointerEvents: "none",
        }}
      />

      {/* Icon */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: "var(--radius-md)",
          background: iconBg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(10px)",
        }}
      >
        {loading ? (
          <div className="spinner" style={{ width: 18, height: 18, borderTopColor: "white" }} />
        ) : (
          <Icon size={22} color="white" />
        )}
      </div>

      {/* Text */}
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "white", marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", lineHeight: 1.4 }}>{subtitle}</div>
      </div>

      {/* Arrow */}
      <div style={{ marginTop: "auto" }}>
        <ArrowRight size={16} color="rgba(255,255,255,0.5)" />
      </div>
    </button>
  );
}
