export function calculateDevMetrics(profile, repos) {
  const safeRepos = Array.isArray(repos) ? repos : [];
  const totalStars = safeRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const totalForks = safeRepos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
  const openIssues = safeRepos.reduce((sum, repo) => sum + (repo.open_issues_count || 0), 0);
  const archivedCount = safeRepos.filter((repo) => repo.archived).length;

  const langCounts = {};
  for (const repo of safeRepos) {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }

  const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const topLanguage = sortedLangs.length > 0 ? sortedLangs[0][0] : "Plain Text";

  const followers = profile.followers || 0;
  const following = profile.following || 0;
  const publicRepos = profile.public_repos || 0;

  return {
    login: profile.login,
    publicRepos,
    followers,
    following,
    totalStars,
    totalForks,
    openIssues,
    archivedCount,
    topLanguage,
    languageVariety: sortedLangs.length
  };
}
