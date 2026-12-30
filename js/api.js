import { CONFIG } from "./config.js";
import { AppError } from "./error-handler.js";

async function githubFetch(path) {
  const response = await fetch(`${CONFIG.GITHUB_API_BASE}${path}`, {
    headers: {
      Accept: "application/vnd.github+json"
    }
  });

  if (response.status === 404) {
    throw new AppError("User not found (404). Maybe they deleted their account after a bad force-push.", "NOT_FOUND");
  }

  if (response.status === 403 || response.status === 429) {
    const remaining = response.headers.get("X-RateLimit-Remaining");
    const resetEpoch = Number(response.headers.get("X-RateLimit-Reset"));
    if (remaining === "0" && Number.isFinite(resetEpoch) && resetEpoch > 0) {
      const minutesLeft = Math.max(1, Math.ceil((resetEpoch * 1000 - Date.now()) / 60000));
      throw new AppError(`GitHub API rate limit hit. Try again in about ${minutesLeft} min.`, "RATE_LIMIT");
    }
    throw new AppError("GitHub API rate limit exceeded. Wait a bit and try again.", "RATE_LIMIT");
  }

  if (!response.ok) {
    throw new AppError(`GitHub API returned HTTP ${response.status}.`, "HTTP_ERROR");
  }

  return response.json();
}

export async function fetchGitHubProfile(username) {
  const encoded = encodeURIComponent(username);
  const [user, repos] = await Promise.all([
    githubFetch(`/users/${encoded}`),
    githubFetch(`/users/${encoded}/repos?per_page=${CONFIG.REPOS_PER_PAGE}&sort=updated`)
  ]);

  return {
    user,
    repos: Array.isArray(repos) ? repos : []
  };
}
