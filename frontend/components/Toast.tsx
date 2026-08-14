"use client";

import { useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

// ─── Singleton state (module-level) ──────────────────────────────────────────
// We use a simple pub/sub pattern to avoid prop-drilling or Context complexity.

type Listener = (toasts: Toast[]) => void;
let toasts: Toast[] = [];
const listeners: Set<Listener> = new Set();

function notify() {
  listeners.forEach((l) => l([...toasts]));
}

export const toast = {
  success(message: string) {
    addToast(message, "success");
  },
  error(message: string) {
    addToast(message, "error");
  },
  info(message: string) {
    addToast(message, "info");
  },
};

function addToast(message: string, type: ToastType) {
  const id = Math.random().toString(36).slice(2);
  toasts = [...toasts, { id, message, type }];
  notify();
  setTimeout(() => removeToast(id), 4000);
}

function removeToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  notify();
}

// ─── ToastContainer Component ─────────────────────────────────────────────────

export function ToastContainer() {
  const [items, setItems] = useState<Toast[]>([]);

  // Subscribe to changes
  useState(() => {
    const listener: Listener = (updated) => setItems(updated);
    listeners.add(listener);
    return () => listeners.delete(listener);
  });

  if (typeof window === "undefined") return null;

  const icons = {
    success: <CheckCircle size={16} color="var(--green-400)" />,
    error: <XCircle size={16} color="var(--red-400)" />,
    info: <Info size={16} color="var(--blue-400)" />,
  };

  return createPortal(
    <div className="toast-container">
      {items.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {icons[t.type]}
          <span style={{ flex: 1, color: "var(--text-primary)" }}>{t.message}</span>
          <button
            onClick={() => removeToast(t.id)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: "2px" }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
}
