export function bindFormSubmit(formEl, onSubmitUsername) {
  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    const inputEl = formEl.querySelector("input");
    const username = inputEl ? inputEl.value.trim() : "";
    if (!username) {
      return;
    }
    onSubmitUsername(username);
  });
}
