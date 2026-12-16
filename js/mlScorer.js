export function predictRoastProfile(metrics) {
  const safeRepos = Math.max(1, metrics.sampledRepos || 1);
  const staleRatio = (metrics.staleCount || 0) / safeRepos;
  const noDescRatio = (metrics.noDescCount || 0) / safeRepos;
  const forkRatio = (metrics.forkCount || 0) / safeRepos;
  const issuesPerRepo = (metrics.openIssues || 0) / safeRepos;
  const starsPerRepo = (metrics.totalStars || 0) / safeRepos;
  const followRatio =
    ((metrics.following || 0) + 1) / ((metrics.followers || 0) + 1);

  const features = [
    staleRatio * 1.4,
    noDescRatio * 1.2,
    forkRatio * 0.9,
    Math.min(1.5, issuesPerRepo * 0.8),
    Math.max(-0.8, 0.7 - starsPerRepo * 0.25),
    Math.min(1.2, Math.max(-0.4, (followRatio - 1) * 0.35))
  ];

  const weights = [1.35, 1.15, 0.85, 1.05, 0.95, 0.75];
  const bias = -1.1;

  let z = bias;
  for (let i = 0; i < features.length; i += 1) {
    z += features[i] * weights[i];
  }

  const chaosScore = Math.round((1 / (1 + Math.exp(-z))) * 100);

  let archetype = "Weekend Tab Hoarder";
  if (chaosScore >= 82) {
    archetype = "404: Documentation Not Found";
  } else if (chaosScore >= 65) {
    archetype = "Commit-Now-Regret-Later Engineer";
  } else if (chaosScore >= 42) {
    archetype = "Console.Log Architect";
  } else if (chaosScore >= 20) {
    archetype = "Suspiciously Organized Dev";
  }

  const confidence = Math.min(99, Math.max(61, Math.round(62 + Math.abs(z) * 14)));

  return {
    chaosScore,
    archetype,
    confidence,
    featureBreakdown: {
      staleRatio: Number(staleRatio.toFixed(2)),
      noDescRatio: Number(noDescRatio.toFixed(2)),
      forkRatio: Number(forkRatio.toFixed(2))
    }
  };
}
