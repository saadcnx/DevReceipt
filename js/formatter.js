export function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

export function formatCurrency(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatDateShort(isoDate) {
  if (!isoDate) return "NEVER";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "UNKNOWN";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit"
  });
}

export function daysSince(isoDate) {
  if (!isoDate) return null;
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return null;
  const diffMs = Date.now() - date.getTime();
  return Math.max(0, Math.floor(diffMs / 86400000));
}

export function yearsSince(isoDate) {
  const days = daysSince(isoDate);
  if (days === null) return 0;
  return Number((days / 365.25).toFixed(1));
}

export function generateReceiptId(username) {
  const stamp = Date.now().toString(36).slice(-5).toUpperCase();
  const prefix = username.slice(0, 3).toUpperCase().padEnd(3, "X");
  return `DR-${prefix}-${stamp}`;
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
