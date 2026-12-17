export function hashString(input) {
  let hash = 2166136261;
  const str = String(input || "");
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function pickFrom(items, seed = 0) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const index = Math.abs(seed) % items.length;
  return items[index];
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function roundCents(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}