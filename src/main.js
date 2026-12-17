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
    const registersPanelEl = qs("#registers-panel");
    const loyaltyDisplayEl = qs("#loyalty-display");
    const overrideBtn = qs("#override-btn");
    const rouletteBtn = qs("#roulette-btn");
    const refundBtn = qs("#refund-btn");
    const speakBtn = qs("#speak-btn");
    const selfRoastInput = qs("#self-roast-input");
    const selfRoastBtn = qs("#self-roast-btn");
    const tipBtns = Array.from(document.querySelectorAll(".btn-tip"));

    let currentReceiptModel = null;

    function updateRegistersUI() {
      if (!currentReceiptModel) return;
      const m = currentReceiptModel;

      if (m.loyalty) {
        toggleHidden(loyaltyDisplayEl, false);
        loyaltyDisplayEl.textContent = `VISIT #${m.loyalty.count} · ${m.loyalty.tier} · SURCHARGE $${m.loyalty.surcharge.toFixed(2)}`;
      } else {
        toggleHidden(loyaltyDisplayEl, true);
      }

      overrideBtn.disabled = Boolean(m.override?.active);
      rouletteBtn.disabled = Boolean(m.roulette);
    }

    function refreshReceipt() {
      if (!currentReceiptModel) return;
      renderReceipt(receiptPaperEl, currentReceiptModel);
      updateRegistersUI();
    }

    function displayReceipt(devData) {
      currentReceiptModel = generateReceiptModel(devData);
      renderReceipt(receiptPaperEl, currentReceiptModel);
      toggleHidden(printerIdleEl, true);
      toggleHidden(receiptStageEl, false);
      toggleHidden(actionBarEl, false);
      toggleHidden(registersPanelEl, false);
      updateRegistersUI();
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

    for (const btn of tipBtns) {
      btn.addEventListener("click", () => {
        if (!currentReceiptModel) return;
        const percent = Number(btn.dataset.tip) || 0;
        const label = percent > 0 ? `TIP (${Math.round(percent * 100)}%)` : "TIP: YOU'RE BROKE";
        ns.receipt.applyTip(currentReceiptModel, percent, label);
        refreshReceipt();
        showNotice(statusBannerEl, percent > 0 ? `Tip added: ${Math.round(percent * 100)}%` : "No tip. Bold move.");
      });
    }

    overrideBtn.addEventListener("click", () => {
      if (!currentReceiptModel) return;
      ns.receipt.applyOverride(currentReceiptModel);
      refreshReceipt();
      showNotice(statusBannerEl, "Manager override applied.");
    });

    rouletteBtn.addEventListener("click", () => {
      if (!currentReceiptModel) return;
      ns.receipt.applyRoulette(currentReceiptModel);
      refreshReceipt();
      showNotice(statusBannerEl, `Coupon roulette: ${currentReceiptModel.roulette.text}`);
    });

    refundBtn.addEventListener("click", () => {
      if (!currentReceiptModel) return;
      ns.receipt.applyRefund(currentReceiptModel);
      refreshReceipt();
      showNotice(statusBannerEl, `Refund denied: ${currentReceiptModel.refund.reason}`);
    });

    selfRoastBtn.addEventListener("click", () => {
      if (!currentReceiptModel) return;
      const text = selfRoastInput.value.trim();
      if (!text) return;
      ns.receipt.addSelfRoastItem(currentReceiptModel, text);
      selfRoastInput.value = "";
      refreshReceipt();
      showNotice(statusBannerEl, "Confession added to receipt.");
    });

    speakBtn.addEventListener("click", () => {
      if (!currentReceiptModel) return;
      if (!("speechSynthesis" in window)) {
        showNotice(statusBannerEl, "Speech synthesis unavailable.");
        return;
      }
      window.speechSynthesis.cancel();
      const text = `${currentReceiptModel.closingRemark}. ${currentReceiptModel.customer.rankTitle}.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 0.85;
      window.speechSynthesis.speak(utterance);
      showNotice(statusBannerEl, "Cashier reading receipt aloud...");
    });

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