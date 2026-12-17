(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function showLoading(bannerEl, username) {
    const { clearEl, createEl } = ns.utils;
    clearEl(bannerEl);
    bannerEl.className = "lcd-display is-info";
    bannerEl.append(
      createEl("span", {
        text: `AUDITING @${username.toUpperCase()}...`
      })
    );
  }

  function showNotice(bannerEl, message) {
    const { clearEl, createEl } = ns.utils;
    clearEl(bannerEl);
    bannerEl.className = "lcd-display is-info";
    bannerEl.append(createEl("span", { text: message.toUpperCase() }));
  }

  function showError(bannerEl, message, onDemoClick = null) {
    const { clearEl, createEl } = ns.utils;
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

  function clearStatus(bannerEl) {
    const { clearEl, createEl } = ns.utils;
    clearEl(bannerEl);
    bannerEl.className = "lcd-display";
    bannerEl.append(createEl("span", { text: "OK // RECEIPT PRINTED" }));
  }

  ns.ui = Object.assign(ns.ui || {}, { showLoading, showNotice, showError, clearStatus });
})(window);