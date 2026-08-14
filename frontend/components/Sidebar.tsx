"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Home,
  Video,
  UserPlus,
  Calendar,
  Users,
  Settings,
  Zap,
  LogOut,
  ChevronRight,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Meetings", href: "/meetings", icon: Video },
  { label: "Join", href: "/join", icon: UserPlus },
  { label: "Schedule", href: "/schedule", icon: Calendar },
  { label: "Contacts", href: "/contacts", icon: Users },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar" style={{ height: "100vh" }}>
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--gradient-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "var(--shadow-glow-blue)",
            }}
          >
            <Video size={18} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "var(--text-primary)" }}>Zoom Clone</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Video Conferencing</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "12px 12px", overflowY: "auto" }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "8px 8px 4px" }}>
          Menu
        </div>
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  marginBottom: 2,
                  cursor: "pointer",
                  transition: "all var(--transition-fast)",
                  background: isActive ? "rgba(59, 130, 246, 0.12)" : "transparent",
                  color: isActive ? "var(--blue-400)" : "var(--text-secondary)",
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 14,
                  borderLeft: isActive ? "2px solid var(--blue-500)" : "2px solid transparent",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLDivElement).style.background = "var(--bg-card-hover)";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--text-primary)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    (e.currentTarget as HTMLDivElement).style.background = "transparent";
                    (e.currentTarget as HTMLDivElement).style.color = "var(--text-secondary)";
                  }
                }}
              >
                <Icon size={17} />
                <span style={{ flex: 1 }}>{label}</span>
                {isActive && <ChevronRight size={14} style={{ opacity: 0.6 }} />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div style={{ padding: "12px", borderTop: "1px solid var(--border-subtle)" }}>
        {/* Upgrade card */}
        <div
          style={{
            background: "linear-gradient(135deg, rgba(37, 99, 235, 0.15) 0%, rgba(124, 58, 237, 0.15) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.2)",
            borderRadius: "var(--radius-md)",
            padding: "14px",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Zap size={14} color="var(--yellow-400)" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>Upgrade to Pro</span>
          </div>
          <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 10 }}>
            Unlock unlimited meetings and premium features
          </p>
          <button
            style={{
              width: "100%",
              background: "var(--gradient-primary)",
              border: "none",
              borderRadius: "var(--radius-sm)",
              color: "white",
              fontSize: 12,
              fontWeight: 600,
              padding: "8px",
              cursor: "pointer",
            }}
          >
            Upgrade Now
          </button>
        </div>

        {/* User profile */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            transition: "background var(--transition-fast)",
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = "var(--bg-card-hover)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = "transparent")}
        >
          <div
            className="avatar"
            style={{
              width: 32,
              height: 32,
              background: "var(--gradient-primary)",
              color: "white",
              fontSize: 12,
            }}
          >
            DT
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Devansh Tomar
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              devansh@example.com
            </div>
          </div>
          <ChevronRight size={14} color="var(--text-muted)" />
        </div>
      </div>
    </aside>
  );
}
