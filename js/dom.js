import { getBars } from "./barcode.js";

const byId = (id) => document.getElementById(id);

export const elements = {
  form: byId("form"),
  input: byId("username"),
  submit: byId("submit"),
  error: byId("error"),
  status: byId("status"),
  result: byId("result"),
  paper: byId("paper"),
  receipt: byId("receipt"),
  download: byId("download"),
  examples: byId("examples"),
  profile: byId("profile"),
  avatar: byId("avatar"),
  name: byId("name"),
  handle: byId("handle"),
  verdict: byId("verdict"),
  damage: byId("damage"),
  tileRepos: byId("tile-repos"),
  tileStars: byId("tile-stars"),
  tileFollowers: byId("tile-followers"),
  offence: byId("offence"),
  lcd: byId("lcd"),
};

function createRow({ type, text, value }) {
  const node = document.createElement("div");
  node.className = `row-${type}`;
  if (type === "divider") {
    node.setAttribute("aria-hidden", "true");
  } else if (type === "barcode") {
    node.setAttribute("aria-hidden", "true");
    node.append(...getBars(text).map((width) => {
      const bar = document.createElement("span");
      bar.style.flexGrow = width;
      return bar;
    }));
  } else if (value !== undefined) {
    for (const content of [text, value]) {
      const span = document.createElement("span");
      span.textContent = content;
      node.append(span);
    }
  } else {
    node.textContent = text;
  }
  return node;
}

export function renderReceipt({ rows }) {
  elements.receipt.replaceChildren(...rows.map(createRow));
  elements.result.hidden = false;
  elements.paper.classList.remove("is-printing");
  // Forces a reflow so the animation restarts
  void elements.paper.offsetWidth;
  elements.paper.classList.add("is-printing");
  elements.receipt.focus({ preventScroll: true });
}

export function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = !message;
}