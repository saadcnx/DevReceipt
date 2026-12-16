import { CONFIG } from "./config.js";

export function formatMoney(amount) {
  return `${CONFIG.CURRENCY_SYMBOL}${Number(amount).toFixed(2)}`;
}

export function sanitizeFilename(username) {
  return `devreceipt-${username.replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase()}.png`;
}
