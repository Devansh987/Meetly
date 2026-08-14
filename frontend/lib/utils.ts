/** Return initials from a full name, e.g. "Devansh Tomar" → "DT" */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Format a datetime string for display, e.g. "Today · 03:00 PM" */
export function formatMeetingTime(dateStr: string | null): string {
  if (!dateStr) return "Instant meeting";
  const date = new Date(dateStr);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear();

  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (isToday) return `Today · ${timeStr}`;
  if (isTomorrow) return `Tomorrow · ${timeStr}`;
  return `${date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · ${timeStr}`;
}

/** Format a duration in minutes, e.g. 90 → "1h 30min" */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

/** Return a relative time string for recent meetings, e.g. "2 days ago" */
export function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "yesterday";
  return `${diffDays} days ago`;
}

/** Extract meeting ID from a URL like "https://example.com/meeting/847-392-156" */
export function extractMeetingIdFromUrl(input: string): string {
  const match = input.match(/\/meeting\/([0-9]{3}-[0-9]{3}-[0-9]{3})/);
  if (match) return match[1];
  return input.trim();
}

/** Validate that a meeting ID matches the XXX-XXX-XXX pattern */
export function isValidMeetingId(id: string): boolean {
  return /^\d{3}-\d{3}-\d{3}$/.test(id.trim());
}

/** Format elapsed seconds as MM:SS or HH:MM:SS */
export function formatElapsed(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
  }
  return [m, s].map((v) => String(v).padStart(2, "0")).join(":");
}
