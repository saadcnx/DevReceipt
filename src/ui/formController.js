export function initFormController({ formEl, inputEl, submitBtn, chipEls, onSubmit }) {
  function setSubmitting(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.textContent = isLoading ? "Printing..." : "Print Receipt";
  }

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = inputEl.value.trim();
    onSubmit(username);
  });

  for (const chip of chipEls) {
    chip.addEventListener("click", () => {
      const sample = chip.dataset.username || "";
      inputEl.value = sample;
      onSubmit(sample);
    });
  }

  return { setSubmitting };
}