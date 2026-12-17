(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function hashString(input) {
    let hash = 2166136261;
    const str = String(input || "");
    for (let i = 0; i < str.length; i += 1) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function pickFrom(items, seed = 0) {
    if (!Array.isArray(items) || items.length === 0) return null;
    const index = Math.abs(seed) % items.length;
    return items[index];
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function roundCents(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function extractLatestCommitSha(events) {
    const list = Array.isArray(events) ? events : [];
    for (const event of list) {
      if (event.type !== "PushEvent") continue;
      const commits = event.payload?.commits;
      if (Array.isArray(commits) && commits.length > 0) {
        const sha = commits[commits.length - 1].sha;
        if (sha) return String(sha).slice(0, 6).toUpperCase();
      }
      const head = event.payload?.head;
      if (head) return String(head).slice(0, 6).toUpperCase();
    }
    return null;
  }

  ns.utils = Object.assign(ns.utils || {}, {
    hashString,
    pickFrom,
    clamp,
    roundCents,
    extractLatestCommitSha
  });
})(window);