import { fetchProfile } from "./api.js";
import { LCD_MESSAGES } from "./config.js";
import { elements, renderReceipt, showError } from "./dom.js";
import { downloadReceipt } from "./download.js";
import { getErrorMessage } from "./error-handler.js";
import { setLoading } from "./loader.js";
import { renderProfile } from "./profile-panel.js";
import { buildReceipt } from "./receipt-builder.js";
import { state } from "./state.js";
import { validateUsername } from "./validators.js";

async function handleSubmit(event) {
  event.preventDefault();
  if (state.isLoading) return;

  showError("");
  elements.input.removeAttribute("aria-invalid");
  elements.result.hidden = true;
  elements.profile.hidden = true;
  state.receipt = null;

  try {
    const username = validateUsername(elements.input.value);
    setLoading(true);
    elements.lcd.textContent = LCD_MESSAGES.loading;
    state.receipt = buildReceipt(await fetchProfile(username));
    renderProfile(state.receipt.summary);
    renderReceipt(state.receipt);
    elements.lcd.textContent = `VERDICT: ${state.receipt.summary.verdict}. NO REFUNDS.`;
  } catch (error) {
    elements.input.setAttribute("aria-invalid", "true");
    showError(getErrorMessage(error));
    elements.lcd.textContent = LCD_MESSAGES.error;
  } finally {
    setLoading(false);
  }
}

async function handleDownload() {
  if (!state.receipt) return;
  showError("");
  try {
    await downloadReceipt(state.receipt);
  } catch {
    showError("Couldn't create the PNG. Try again.");
  }
}

elements.form.addEventListener("submit", handleSubmit);
elements.download.addEventListener("click", handleDownload);
elements.examples.addEventListener("click", (event) => {
  const { username } = event.target.dataset;
  if (!username || state.isLoading) return;
  elements.input.value = username;
  elements.form.requestSubmit();
});