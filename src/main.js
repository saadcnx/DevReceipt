import { fetchDeveloperData } from "./api/githubService.js";
import { getDemoProfile } from "./data/demoProfiles.js";
import { initShareActions } from "./export/shareActions.js";
import { generateReceiptModel } from "./receipt/roastEngine.js";
import { initFormController } from "./ui/formController.js";
import { renderReceipt } from "./ui/receiptRenderer.js";
import { clearStatus, showError, showLoading, showNotice } from "./ui/statusBanner.js";
import { qs, toggleHidden } from "./utils/dom.js";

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
    showError(statusBannerEl, "Enter a GitHub username first, or try a sample below.");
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