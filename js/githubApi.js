import { CONFIG } from "./config.js";

export async function fetchGitHubUserData(username) {
  const cleanName = encodeURIComponent(username.trim());
  const userUrl = `${CONFIG.GITHUB_API_BASE}/users/${cleanName}`;
  const reposUrl = `${CONFIG.GITHUB_API_BASE}/users/${cleanName}/repos?per_page=${CONFIG.REPOS_PER_PAGE}&sort=updated`;

  const [userRes, reposRes] = await Promise.all([fetch(userUrl), fetch(reposUrl)]);

  if (userRes.status === 404) {
    throw new Error(`GitHub user "${username}" not found.`);
  }
  if (!userRes.ok) {
    throw new Error(`GitHub API error (${userRes.status}). Try again shortly.`);
  }

  const profile = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];

  return { profile, repos };
}
