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
    const cleanLogin = username.trim() || "dev";
    return {
      isFallback: true,
      profile: {
        login: cleanLogin,
        public_repos: 27,
        followers: 14,
        following: 89
      },
      repos: [
        { language: "JavaScript", stargazers_count: 3, forks_count: 1, open_issues_count: 12, archived: true },
        { language: "TypeScript", stargazers_count: 2, forks_count: 0, open_issues_count: 7, archived: false }
      ]
    };
  }

  const profile = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];

  return { profile, repos, isFallback: false };
}
