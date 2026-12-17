(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function bootstrap() {
    const { qs, toggleHidden } = ns.utils;
    const { fetchDeveloperData } = ns.api;
    const { getDemoProfile } = ns.data;
    const { generateReceiptModel } = ns.receipt;
    const { initFormController, renderReceipt, clearStatus, showError, showLoading, showNotice } = ns.ui;
    const { initShareActions } = ns.export;

    const formEl = qs("#receipt-form");
    const inputEl = qs("#username-input");
    const submitBtn = qs("#generate-btn");
    const chipEls = Array.from(document.querySelectorAll(".chip-btn"));
    const statusBannerEl = qs("#status-banner");
    const printerIdleEl = qs("#printer-idle");
    const receiptStageEl = qs("#receipt-stage");
    const receiptPaperEl = qs("#receipt-paper");
    const actionBarEl = qs("#action-bar");
    const downloadBtn = qs("#download-btn");
    const copyBtn = qs("#copy-text-btn");
    const printBtn = qs("#print-btn");

    let currentReceiptModel = null;

    function displayReceipt(devData) {
      currentReceiptModel = generateReceiptModel(devData);
      renderReceipt(receiptPaperEl, currentReceiptModel);
      toggleHidden(printerIdleEl, true);
      toggleHidden(receiptStageEl, false);
      toggleHidden(actionBarEl, false);
    }

    async function handleGenerate(rawUsername) {
      const cleaned = String(rawUsername || "").trim().replace(/^@+/, "");
      if (!cleaned) {
        showError(statusBannerEl, "Enter a GitHub username first, or press F1-F4.");
        inputEl.focus();
        return;
      }

      formController.setSubmitting(true);
      showLoading(statusBannerEl, cleaned);

      try {
        const devData = await fetchDeveloperData(cleaned);
        displayReceipt(devData);
        clearStatus(statusBannerEl);
      } catch (err) {
        showError(statusBannerEl, err.message || "Could not print receipt.", () => {
          const demoData = getDemoProfile(cleaned);
          displayReceipt(demoData);
          showNotice(statusBannerEl, "Showing offline demo receipt.");
        });
      } finally {
        formController.setSubmitting(false);
      }
    }

    const formController = initFormController({
      formEl,
      inputEl,
      submitBtn,
      chipEls,
      onSubmit: handleGenerate
    });

    initShareActions({
      downloadBtn,
      copyBtn,
      printBtn,
      getCurrentReceipt: () => currentReceiptModel,
      onNotify: (msg) => showNotice(statusBannerEl, msg)
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);