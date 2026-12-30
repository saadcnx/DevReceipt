export function formatNumber(value) {
  return value.toLocaleString("en-US");
}

export function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

export function plural(count, word) {
  return `${formatNumber(count)} ${word}${count === 1 ? "" : "s"}`;
}

export function formatDate(date) {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatTime(epochSeconds) {
  return new Date(Number(epochSeconds) * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}