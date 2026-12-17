import { clearEl, createEl, toggleHidden } from "../utils/dom.js";

export function showLoading(bannerEl, username) {
  clearEl(bannerEl);
  bannerEl.className = "status-banner is-info";
  bannerEl.append(
    createEl("span", {
      text: `Auditing @${username}'s questionable commit history...`
    })
  );
  toggleHidden(bannerEl, false);
}

export function showNotice(bannerEl, message) {
  clearEl(bannerEl);
  bannerEl.className = "status-banner is-info";
  bannerEl.append(createEl("span", { text: message }));
  toggleHidden(bannerEl, false);
}

export function showError(bannerEl, message, onDemoClick = null) {
  clearEl(bannerEl);
  bannerEl.className = "status-banner is-error";
  bannerEl.append(createEl("span", { text: message }));

  if (typeof onDemoClick === "function") {
    const demoBtn = createEl("button", {
      className: "status-demo-btn",
      text: "Load Demo Receipt",
      attrs: { type: "button" }
    });
    demoBtn.addEventListener("click", onDemoClick);
    bannerEl.append(demoBtn);
  }

  toggleHidden(bannerEl, false);
}

export function clearStatus(bannerEl) {
  clearEl(bannerEl);
  toggleHidden(bannerEl, true);
}