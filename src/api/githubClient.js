import { GITHUB_API_BASE, REQUEST_TIMEOUT_MS } from "../config/constants.js";

export class GithubApiError extends Error {
  constructor(message, status = 0, rateLimitReset = null) {
    super(message);
    this.name = "GithubApiError";
    this.status = status;
    this.rateLimitReset = rateLimitReset;
  }
}

export async function fetchGithubJson(path) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${GITHUB_API_BASE}${path}`, {
      headers: {
        Accept: "application/vnd.github+json"
      },
      signal: controller.signal
    });

    if (!response.ok) {
      const resetHeader = response.headers.get("X-RateLimit-Reset");
      const resetDate = resetHeader ? new Date(Number(resetHeader) * 1000) : null;

      if (response.status === 404) {
        throw new GithubApiError("User not found on GitHub.", 404);
      }
      if (response.status === 403 || response.status === 429) {
        throw new GithubApiError(
          "GitHub API rate limit exceeded. Try again soon or load a demo receipt.",
          response.status,
          resetDate
        );
      }

      throw new GithubApiError(`GitHub returned status ${response.status}.`, response.status);
    }

    return await response.json();
  } catch (err) {
    if (err instanceof GithubApiError) {
      throw err;
    }
    if (err.name === "AbortError") {
      throw new GithubApiError("GitHub request timed out.", 408);
    }
    throw new GithubApiError("Network error reaching GitHub API.", 0);
  } finally {
    clearTimeout(timeoutId);
  }
}