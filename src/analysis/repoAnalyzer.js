(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});
  const ABANDONED_DAYS_THRESHOLD = 180;
  const TEST_REPO_PATTERN = /^(test|demo|tmp|temp|foo|bar|asdf|untitled|my-app|project)/i;

  function analyzeRepos(repos) {
    const list = Array.isArray(repos) ? repos : [];
    const languageCounts = new Map();
    const nowMs = Date.now();

    let forkedRepos = 0;
    let archivedRepos = 0;
    let totalStars = 0;
    let totalForks = 0;
    let totalOpenIssues = 0;
    let abandonedCount = 0;
    let zeroStarCount = 0;
    let totalSizeKb = 0;
    let hugeRepo = null;
    let topStarredRepo = null;
    let hasTestNamedRepo = false;
    let emptyDescCount = 0;

    for (const repo of list) {
      if (repo.fork) forkedRepos += 1;
      if (repo.archived) archivedRepos += 1;

      const stars = Number(repo.stargazers_count) || 0;
      const size = Number(repo.size) || 0;
      totalStars += stars;
      totalForks += Number(repo.forks_count) || 0;
      totalOpenIssues += Number(repo.open_issues_count) || 0;
      totalSizeKb += size;

      if (!repo.fork && (!topStarredRepo || stars > topStarredRepo.stars)) {
        topStarredRepo = { name: repo.name, stars };
      }

      if (stars === 0 && !repo.fork) {
        zeroStarCount += 1;
      }

      if (!repo.description || !repo.description.trim()) {
        emptyDescCount += 1;
      }

      if (TEST_REPO_PATTERN.test(repo.name || "")) {
        hasTestNamedRepo = true;
      }

      if (!hugeRepo || size > hugeRepo.size) {
        hugeRepo = { name: repo.name, size };
      }

      if (repo.pushed_at) {
        const daysSincePush = (nowMs - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSincePush > ABANDONED_DAYS_THRESHOLD) {
          abandonedCount += 1;
        }
      }

      if (repo.language) {
        languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
      }
    }

    const topLanguages = [...languageCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([language, count]) => ({ language, count }));

    return {
      sampledRepos: list.length,
      originalRepos: Math.max(0, list.length - forkedRepos),
      forkedRepos,
      archivedRepos,
      totalStars,
      totalForks,
      totalOpenIssues,
      abandonedCount,
      zeroStarCount,
      emptyDescCount,
      hasTestNamedRepo,
      hugeRepo,
      topStarredRepo,
      averageSizeKb: list.length > 0 ? Math.round(totalSizeKb / list.length) : 0,
      topLanguages,
      languageCount: topLanguages.length,
      primaryLanguage: topLanguages[0]?.language || null
    };
  }

  ns.analysis = Object.assign(ns.analysis || {}, { analyzeRepos });
})(window);