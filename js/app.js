import { getDomRefs } from "./domRefs.js";
import { getState, setState } from "./state.js";
import { bindFormSubmit } from "./formHandler.js";
import { fetchGitHubUserData } from "./githubApi.js";
import { calculateDevMetrics } from "./metricsCalculator.js";
import { buildRoastReceipt } from "./roastEngine.js";
import { renderReceipt } from "./receiptRenderer.js";
import { renderReceiptToCanvas } from "./canvasExporter.js";
import { triggerCanvasDownload } from "./downloadHelper.js";
import { sanitizeFilename } from "./receiptFormatter.js";
import { showToast } from "./toast.js";

const dom = getDomRefs();

function setLoading(isLoading, statusText = "") {
  setState({ isLoading });
  dom.generateBtn.disabled = isLoading;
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
