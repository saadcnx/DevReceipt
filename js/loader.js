let timerId = null;

export function startLoader(dom) {
  stopLoader(dom);
  dom.loader.hidden = false;
  timerId = window.setTimeout(() => {
    timerId = null;
  }, 1400);
}

export function stopLoader(dom) {
  if (timerId !== null) {
    window.clearTimeout(timerId);
    timerId = null;
  }
  dom.loader.hidden = true;
}
