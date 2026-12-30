export function getDomRefs() {
  return {
    form: document.getElementById("receipt-form"),
    input: document.getElementById("username-input"),
    generateBtn: document.getElementById("generate-btn"),
    downloadBtn: document.getElementById("download-btn"),
    clearBtn: document.getElementById("clear-btn"),
    errorBox: document.getElementById("error-box"),
    loader: document.getElementById("loader"),
    loaderText: document.getElementById("loader-text"),
    receiptStage: document.getElementById("receipt-stage"),
    receiptPaper: document.getElementById("receipt-paper"),
    emptyState: document.getElementById("empty-state")
  };
}

export function showError(dom, message) {
  dom.errorBox.textContent = message;
  dom.errorBox.hidden = false;
}

export function clearError(dom) {
  dom.errorBox.textContent = "";
  dom.errorBox.hidden = true;
}

export function setBusyUI(dom, isBusy) {
  dom.generateBtn.disabled = isBusy;
  dom.input.disabled = isBusy;
  dom.downloadBtn.disabled = isBusy;
  dom.clearBtn.disabled = isBusy;
  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.disabled = isBusy;
  });
}
