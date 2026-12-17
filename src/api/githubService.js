import { MAX_EVENTS_PER_PAGE, MAX_REPOS_PER_PAGE } from "../config/constants.js";
import { fetchGithubJson } from "./githubClient.js";
import { getDemoProfile } from "../data/demoProfiles.js";

export async function fetchDeveloperData(rawUsername) {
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