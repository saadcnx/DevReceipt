import { CONFIG } from "./config.js";

let timerId = null;
let messageIndex = 0;

export function startLoader(dom) {
  stopLoader(dom);
  messageIndex = 0;
  dom.loaderText.textContent = CONFIG.LOADING_MESSAGES[0];
  dom.loader.hidden = false;

  timerId = window.setInterval(() => {
    messageIndex = (messageIndex + 1) % CONFIG.LOADING_MESSAGES.length;
    dom.loaderText.textContent = CONFIG.LOADING_MESSAGES[messageIndex];
  }, 1400);
}

export function stopLoader(dom) {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
  dom.loader.hidden = true;
}
