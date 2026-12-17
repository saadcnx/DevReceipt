(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function initFormController({ formEl, inputEl, submitBtn, chipEls, onSubmit }) {
    function setSubmitting(isLoading) {
      submitBtn.disabled = isLoading;
      submitBtn.textContent = isLoading ? "WAIT..." : "PRINT";
    }

    function highlightActiveChip(username) {
      const normalized = String(username || "").trim().toLowerCase();
      for (const chip of chipEls) {
        const matches = (chip.dataset.username || "").toLowerCase() === normalized;
        chip.classList.toggle("is-active", matches);
      }
    }

    function triggerPreset(chip) {
      const sample = chip.dataset.username || "";
      inputEl.value = sample;
      highlightActiveChip(sample);
      onSubmit(sample);
    }

    formEl.addEventListener("submit", (event) => {
      event.preventDefault();
      const username = inputEl.value.trim();
      highlightActiveChip(username);
      onSubmit(username);
    });

    for (const chip of chipEls) {
      chip.addEventListener("click", () => triggerPreset(chip));
    }

    document.addEventListener("keydown", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const targetChip = chipEls.find((chip) => chip.dataset.fkey === event.key);
      if (targetChip) {
        event.preventDefault();
        triggerPreset(targetChip);
      }
    });

    return { setSubmitting };
  }

  ns.ui = Object.assign(ns.ui || {}, { initFormController });
})(window);