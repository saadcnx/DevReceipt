import { fetchGitHubProfile } from "./api.js";
import { clearError, getDomRefs, setBusyUI, showError } from "./dom.js";
import { downloadReceiptPng } from "./download.js";
import { normalizeError } from "./error-handler.js";
import { startLoader, stopLoader } from "./loader.js";
import { buildReceiptData, renderReceiptHtml } from "./receipt-builder.js";
import { getState, setLastReceipt, setLoading } from "./state.js";
import { validateUsername } from "./validators.js";

function renderReceipt(dom, receipt) {
  dom.emptyState.hidden = true;
  dom.receiptPaper.classList.remove("is-printing");
  dom.receiptPaper.innerHTML = renderReceiptHtml(receipt);
  dom.receiptStage.hidden = false;

  // Force reflow so the print animation replays on consecutive searches.
  void dom.receiptPaper.offsetWidth;
  dom.receiptPaper.classList.add("is-printing");
}

function resetView(dom) {
  clearError(dom);
  setLastReceipt(null);
  dom.receiptPaper.innerHTML = "";
  dom.receiptPaper.classList.remove("is-printing");
  dom.receiptStage.hidden = true;
  dom.emptyState.hidden = false;
  dom.input.value = "";
  dom.input.focus();
}

async function handleSubmit(event, dom) {
  event.preventDefault();
  if (getState().isLoading) return;

  clearError(dom);
  const validation = validateUsername(dom.input.value);
  if (!validation.valid) {
    showError(dom, validation.message);
    dom.input.focus();
    return;
  }

  setLoading(true);
  setBusyUI(dom, true);
  dom.emptyState.hidden = true;
  dom.receiptStage.hidden = true;
  startLoader(dom);

  try {
    const { user, repos } = await fetchGitHubProfile(validation.username);
    const receipt = buildReceiptData(user, repos);
    setLastReceipt(receipt);
    stopLoader(dom);
    renderReceipt(dom, receipt);
  } catch (err) {
    stopLoader(dom);
    dom.emptyState.hidden = false;
    showError(dom, normalizeError(err));
  } finally {
    setLoading(false);
    setBusyUI(dom, false);
  }
}

function init() {
  const dom = getDomRefs();

  dom.form.addEventListener("submit", (event) => handleSubmit(event, dom));

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (getState().isLoading) return;
      const handle = btn.dataset.username || "";
      dom.input.value = handle;
      dom.form.requestSubmit();
    });
  });

  dom.downloadBtn.addEventListener("click", () => {
    const { lastReceipt } = getState();
    if (!lastReceipt) return;
    downloadReceiptPng(lastReceipt);
  });

  dom.clearBtn.addEventListener("click", () => resetView(dom));
}

document.addEventListener("DOMContentLoaded", init);
