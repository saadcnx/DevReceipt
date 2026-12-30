import { API_BASE, REPOS_PER_PAGE } from "./config.js";
import { AppError } from "./error-handler.js";
import { formatTime } from "./formatter.js";

const STATUS_NOT_FOUND = 404;
const STATUS_FORBIDDEN = 403;
const STATUS_TOO_MANY = 429;

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (response.ok) {
    return response.json();
  }
  if (response.status === STATUS_NOT_FOUND) {
    throw new AppError("User not found. Check the spelling.");
  }
  if (response.status === STATUS_FORBIDDEN || response.status === STATUS_TOO_MANY) {
    const reset = response.headers.get("x-ratelimit-reset");
    const isExhausted = response.headers.get("x-ratelimit-remaining") === "0";
    const retry = isExhausted && reset ? `after ${formatTime(reset)}` : "in a few minutes";
    throw new AppError(`GitHub rate limit or access block. Try again ${retry}.`);
  }
  throw new AppError(`GitHub returned an error (${response.status}). Try again.`);
}

export async function fetchProfile(username) {
  const [user, repos] = await Promise.all([
    request(`/users/${username}`),
    request(`/users/${username}/repos?per_page=${REPOS_PER_PAGE}&sort=pushed`),
  ]);
  return { user, repos };
}