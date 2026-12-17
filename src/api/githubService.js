(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  async function fetchDeveloperData(rawUsername) {
    const { MAX_EVENTS_PER_PAGE, MAX_REPOS_PER_PAGE } = ns.config;
    const { fetchGithubJson } = ns.api;
    const { getDemoProfile } = ns.data;

    const username = String(rawUsername || "").trim().replace(/^@+/, "");
    if (!username) {
      throw new Error("Please enter a GitHub username.");
    }

    if (username.toLowerCase() === "demo") {
      return getDemoProfile("demo-dev");
    }

    const encoded = encodeURIComponent(username);
    const profile = await fetchGithubJson(`/users/${encoded}`);

    const [reposResult, eventsResult] = await Promise.allSettled([
      fetchGithubJson(`/users/${encoded}/repos?per_page=${MAX_REPOS_PER_PAGE}&sort=updated`),
      fetchGithubJson(`/users/${encoded}/events/public?per_page=${MAX_EVENTS_PER_PAGE}`)
    ]);

    const repos = reposResult.status === "fulfilled" && Array.isArray(reposResult.value)
      ? reposResult.value
      : [];

    const events = eventsResult.status === "fulfilled" && Array.isArray(eventsResult.value)
      ? eventsResult.value
      : [];

    return {
      profile,
      repos,
      events,
      isDemo: false
    };
  }

  ns.api = Object.assign(ns.api || {}, { fetchDeveloperData });
})(window);