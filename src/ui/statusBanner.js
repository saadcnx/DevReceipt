import { clearEl, createEl } from "../utils/dom.js";

export function showLoading(bannerEl, username) {
  clearEl(bannerEl);
  bannerEl.className = "lcd-display is-info";
  bannerEl.append(
    createEl("span", {
      text: `AUDITING @${username.toUpperCase()}...`
    })
  );
}

export function showNotice(bannerEl, message) {
  clearEl(bannerEl);
  bannerEl.className = "lcd-display is-info";
  bannerEl.append(createEl("span", { text: message.toUpperCase() }));
}

export function showError(bannerEl, message, onDemoClick = null) {
  clearEl(bannerEl);
  bannerEl.className = "lcd-display is-error";
  bannerEl.append(createEl("span", { text: `ERR // ${message}` }));

  if (typeof onDemoClick === "function") {
    const demoBtn = createEl("button", {
      className: "status-demo-btn",
      text: "LOAD DEMO",
      attrs: { type: "button" }
    });
    demoBtn.addEventListener("click", onDemoClick);
    bannerEl.append(demoBtn);
  }
}

export function clearStatus(bannerEl) {
  clearEl(bannerEl);
  bannerEl.className = "lcd-display";
  bannerEl.append(createEl("span", { text: "OK // RECEIPT PRINTED" }));
}