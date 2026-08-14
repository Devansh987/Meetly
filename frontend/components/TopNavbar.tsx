"use client";

import { Bell, Search, Settings, HelpCircle, ChevronDown } from "lucide-react";

interface TopNavbarProps {
  title?: string;
}

export default function TopNavbar({ title }: TopNavbarProps) {
  return (
    <header
      style={{
        height: 64,
        background: "rgba(8, 13, 26, 0.9)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border-subtle)",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 16,
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Page title on mobile */}
      {title && (
        <h1 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginRight: "auto", display: "none" }}>
          {title}
        </h1>
      )}

      {/* Search */}
      <div
        style={{
          flex: 1,
          maxWidth: 400,
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "var(--bg-elevated)",
          border: "1px solid var(--border-card)",
          borderRadius: "var(--radius-md)",
          padding: "9px 14px",
          cursor: "text",
          transition: "border-color var(--transition-fast)",
        }}
        onFocus={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--blue-500)")}
        onBlur={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--border-card)")}
      >
        <Search size={15} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search meetings, contacts..."
          style={{
            background: "none",
            border: "none",
            outline: "none",
            color: "var(--text-primary)",
            fontSize: 13,
            width: "100%",
            fontFamily: "inherit",
          }}
        />
        <kbd
          style={{
            fontSize: 11,
            color: "var(--text-muted)",
            background: "var(--bg-card)",
            border: "1px solid var(--border-card)",
            borderRadius: 4,
            padding: "2px 6px",
            fontFamily: "inherit",
          }}
        >
          ⌘K
        </kbd>
      </div>

      {/* Right actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: "auto" }}>
        <IconButton icon={<Bell size={18} />} />
        <IconButton icon={<HelpCircle size={18} />} />
        <IconButton icon={<Settings size={18} />} />

        {/* User avatar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 10px",
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            transition: "background var(--transition-fast)",
            marginLeft: 4,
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
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>Devansh</span>
          <ChevronDown size={14} color="var(--text-muted)" />
        </div>
      </div>
    </header>
  );
}

function IconButton({ icon }: { icon: React.ReactNode }) {
  return (
    <button
      style={{
        background: "none",
        border: "none",
        color: "var(--text-secondary)",
        cursor: "pointer",
        width: 36,
        height: 36,
        borderRadius: "var(--radius-md)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all var(--transition-fast)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-card-hover)";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "none";
        (e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)";
      }}
    >
      {icon}
    </button>
  );
}
