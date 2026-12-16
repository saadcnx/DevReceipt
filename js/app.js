import { getDomRefs } from "./domRefs.js";
import { getState, setState } from "./state.js";
import { bindFormSubmit } from "./formHandler.js";
import { fetchGitHubUserData } from "./githubApi.js";
import { calculateDevMetrics } from "./metricsCalculator.js";
import { buildRoastReceipt } from "./roastEngine.js";
import { renderReceipt } from "./receiptRenderer.js";
import { renderReceiptToCanvas } from "./canvasExporter.js";
import { triggerCanvasDownload } from "./downloadHelper.js";
import { formatMoney, sanitizeFilename } from "./receiptFormatter.js";
import { showToast } from "./toast.js";

const dom = getDomRefs();

const DEFAULT_BUTTON_TEXT = "Print Receipt";
const RECENT_KEY = "devreceipt:recent";
const MAX_RECENT = 5;

function getRecentUsernames() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function saveRecentUsername(username) {
  const next = [username, ...getRecentUsernames().filter((name) => name !== username)].slice(0, MAX_RECENT);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch (err) {
    // storage unavailable
  }
}

function renderRecentSearches() {
  const recent = getRecentUsernames();
  dom.recentSearches.innerHTML = "";
  if (recent.length === 0) {
    dom.recentSearches.classList.add("hidden");
    return;
  }
  const label = document.createElement("span");
  label.className = "recent-label";
  label.textContent = "Recent";
  dom.recentSearches.appendChild(label);
  recent.forEach((username) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "recent-chip";
    chip.dataset.username = username;
    chip.textContent = `@${username}`;
    dom.recentSearches.appendChild(chip);
  });
  dom.recentSearches.classList.remove("hidden");
}

function buildReceiptText(receipt) {
  const lines = [
    "DEVRECEIPT STORE",
    `RCPT #${receipt.receiptNo} · ${receipt.date}`,
    `CUSTOMER: @${receipt.username}`,
    "----------------------------------------"
  ];
  receipt.items.forEach((item) => {
    lines.push(`${item.qty}x ${item.name}  ${formatMoney(item.price)}`);
    lines.push(`  ${item.roast}`);
  });
  lines.push("----------------------------------------");
  lines.push(`SUBTOTAL  ${formatMoney(receipt.subtotal)}`);
  lines.push(`TECH DEBT TAX (18%)  ${formatMoney(receipt.tax)}`);
  lines.push(`TOTAL ROAST  ${formatMoney(receipt.total)}`);
  lines.push(`VERDICT: ${receipt.verdict}`);
  return lines.join("\n");
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      if (document.execCommand("copy")) {
        resolve();
      } else {
        reject(new Error("copy failed"));
      }
    } catch (err) {
      reject(err);
    } finally {
      document.body.removeChild(textarea);
    }
  });
}

async function handleCopyClick() {
  const { receipt } = getState();
  if (!receipt) {
    return;
  }
  try {
    await copyText(buildReceiptText(receipt));
    showToast(dom.toast, "Receipt copied to clipboard");
  } catch (err) {
    showToast(dom.toast, "Could not copy receipt.");
  }
}

function handleRecentClick(event) {
  const chip = event.target.closest(".recent-chip");
  if (!chip) {
    return;
  }
  const username = chip.dataset.username;
  dom.usernameInput.value = username;
  handleUsernameSubmit(username);
}

function setLoading(isLoading, statusText = "") {
  setState({ isLoading });
  dom.generateBtn.disabled = isLoading;
  dom.generateBtn.textContent = isLoading ? "Printing..." : DEFAULT_BUTTON_TEXT;
  dom.generateBtn.setAttribute("aria-busy", String(isLoading));
  dom.statusMessage.textContent = statusText;
}

async function handleUsernameSubmit(username) {
  setLoading(true, `Scanning @${username}'s life choices...`);
  try {
    const { profile, repos, isFallback } = await fetchGitHubUserData(username);
    const metrics = calculateDevMetrics(profile, repos);
    const receipt = buildRoastReceipt(metrics);

    setState({ username, profile, repos, receipt });
    renderReceipt(dom.receiptStage, dom.receiptCard, receipt);
    saveRecentUsername(username);
    renderRecentSearches();
    setLoading(
      false,
      isFallback
        ? `GitHub rate-limited/offline — printed simulated receipt for @${receipt.username}.`
        : `Receipt printed for @${receipt.username}.`
    );
  } catch (err) {
    setLoading(false, err.message || "Could not print receipt.");
  }
}

function handleDownloadClick() {
  const { receipt } = getState();
  if (!receipt) {
    return;
  }
  const canvas = renderReceiptToCanvas(receipt);
  const filename = sanitizeFilename(receipt.username);
  triggerCanvasDownload(canvas, filename);
  showToast(dom.toast, `Downloaded ${filename}`);
}

bindFormSubmit(dom.form, handleUsernameSubmit);
dom.downloadBtn.addEventListener("click", handleDownloadClick);
dom.copyBtn.addEventListener("click", handleCopyClick);
dom.recentSearches.addEventListener("click", handleRecentClick);
renderRecentSearches();
