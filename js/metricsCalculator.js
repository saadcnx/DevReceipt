export function calculateDevMetrics(profile, repos) {
  const safeRepos = Array.isArray(repos) ? repos : [];
  const ownedRepos = safeRepos.filter((repo) => !repo.fork);
  const forkRepos = safeRepos.filter((repo) => repo.fork);
  const archivedRepos = safeRepos.filter((repo) => repo.archived);
  const noDescRepos = ownedRepos.filter(
    (repo) => !repo.description || !repo.description.trim()
  );

  const now = Date.now();
  const sixMonthsMs = 1000 * 60 * 60 * 24 * 180;
  const staleRepos = ownedRepos.filter((repo) => {
    const pushedAt = repo.pushed_at ? new Date(repo.pushed_at).getTime() : 0;
    return !repo.archived && pushedAt > 0 && now - pushedAt > sixMonthsMs;
  });

  const totalStars = safeRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const totalForks = safeRepos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
  const openIssues = safeRepos.reduce((sum, repo) => sum + (repo.open_issues_count || 0), 0);

  const langCounts = {};
  for (const repo of ownedRepos) {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }

  const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const topLanguage = sortedLangs.length > 0 ? sortedLangs[0][0] : "Plain Text";
  const topLanguageCount = sortedLangs.length > 0 ? sortedLangs[0][1] : 0;

  const followers = profile.followers || 0;
  const following = profile.following || 0;
  const publicRepos = profile.public_repos || safeRepos.length;

  return {
    login: profile.login,
    publicRepos,
    sampledRepos: safeRepos.length,
    ownedCount: ownedRepos.length,
    forkCount: forkRepos.length,
    archivedCount: archivedRepos.length,
    noDescCount: noDescRepos.length,
    staleCount: staleRepos.length,
    followers,
    following,
    totalStars,
    totalForks,
    openIssues,
    topLanguage,
    topLanguageCount,
    languageVariety: sortedLangs.length
  };
}
