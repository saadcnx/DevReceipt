import { elements } from "./dom.js";
import { state } from "./state.js";

export function setLoading(isLoading) {
  state.isLoading = isLoading;
  elements.submit.disabled = isLoading;
  elements.form.setAttribute("aria-busy", String(isLoading));
  elements.status.textContent = isLoading ? "Printing your shame…" : "";
}