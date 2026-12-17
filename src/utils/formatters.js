import { CURRENCY_SYMBOL } from "../config/constants.js";

export function formatCurrency(amount) {
  const numeric = Number(amount) || 0;
  const absFormatted = Math.abs(numeric).toFixed(2);
  return numeric < 0
    ? `-${CURRENCY_SYMBOL}${absFormatted}`
    : `${CURRENCY_SYMBOL}${absFormatted}`;
}

export function formatReceiptDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const dateStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const timeStr = `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return { dateStr, timeStr };
}

export function formatCompactNumber(value) {
  const num = Number(value) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return String(num);
}

export function truncateText(text, maxLength = 34) {
  if (!text) return "";
  const str = String(text).trim();
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

export function padLine(left, right, width = 40) {
  const leftStr = String(left);
  const rightStr = String(right);
  const spaces = Math.max(1, width - leftStr.length - rightStr.length);
  return `${leftStr}${" ".repeat(spaces)}${rightStr}`;
}