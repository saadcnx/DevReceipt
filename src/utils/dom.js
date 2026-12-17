(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function qs(selector, parent = document) {
    return parent.querySelector(selector);
  }

  function createEl(tag, options = {}, children = []) {
    const el = document.createElement(tag);

    if (options.className) {
      el.className = options.className;
    }
    if (options.text !== undefined) {
      el.textContent = String(options.text);
    }
    if (options.attrs) {
      for (const [key, value] of Object.entries(options.attrs)) {
        el.setAttribute(key, String(value));
      }
    }

    for (const child of children) {
      if (child !== null && child !== undefined) {
        el.append(child);
      }
    }

    return el;
  }

  function clearEl(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function toggleHidden(el, hidden) {
    if (!el) return;
    el.hidden = Boolean(hidden);
  }

  ns.utils = Object.assign(ns.utils || {}, { qs, createEl, clearEl, toggleHidden });
})(window);