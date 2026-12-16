import { CONFIG } from "./config.js";

let timerId = null;

export function showToast(toastEl, message) {
  if (!toastEl) {
    return;
  }
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");

  if (timerId) {
    clearTimeout(timerId);
  }
  timerId = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, CONFIG.TOAST_DURATION_MS);
}
