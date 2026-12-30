import { daysSince, yearsSince } from "./formatter.js";

export function analyzeProfile(user, repos) {
  const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
  const forkedRepos = repos.filter((repo) => repo.fork).length;
  const archivedRepos = repos.filter((repo) => repo.archived).length;
  const reposWithoutDesc = repos.filter((repo) => !repo.fork && !repo.description).length;
  const originalRepos = repos.filter((repo) => !repo.fork).length;

  const langCounts = {};
  for (const repo of repos) {
    if (repo.language) {
      langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
    }
  }
  const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
  const topLanguage = sortedLangs.length ? sortedLangs[0][0] : "NONE";
  const topLanguageCount = sortedLangs.length ? sortedLangs[0][1] : 0;

  let latestPush = null;
  for (const repo of repos) {
    if (!repo.pushed_at) continue;
    if (!latestPush || new Date(repo.pushed_at) > new Date(latestPush)) {
      latestPush = repo.pushed_at;
    }
  }

  return {
    publicRepos: user.public_repos || 0,
    fetchedRepos: repos.length,
    originalRepos,
    forkedRepos,
    archivedRepos,
    reposWithoutDesc,
    totalStars,
    totalForks,
    followers: user.followers || 0,
    following: user.following || 0,
    topLanguage,
    topLanguageCount,
    latestPush,
    daysSinceLastPush: daysSince(latestPush),
    accountYears: yearsSince(user.created_at),
    hasBio: Boolean(user.bio && user.bio.trim()),
    hasBlog: Boolean(user.blog && user.blog.trim()),
    hasLocation: Boolean(user.location && user.location.trim()),
    isHireable: Boolean(user.hireable)
  };
}

export function generateRoasts(stats) {
  const roasts = [];

  if (stats.totalStars === 0) {
    roasts.push("0 stars (mom's account doesn't count).");
  } else if (stats.totalStars < 10) {
    roasts.push(`Only ${stats.totalStars} star${stats.totalStars === 1 ? "" : "s"} across ${stats.fetchedRepos} repos. Bold portfolio.`);
  } else if (stats.totalStars >= 500) {
    roasts.push(`${stats.totalStars} stars and still fighting CSS margins probably.`);
  } else if (stats.totalStars >= 100) {
    roasts.push(`${stats.totalStars} stars. Enough clout to argue on Hacker News.`);
  }

  if (stats.publicRepos === 0) {
    roasts.push("0 public repos. Professional lurker energy.");
  } else if (stats.publicRepos >= 50 && stats.totalStars < 20) {
    roasts.push(`${stats.publicRepos} repos and ${stats.totalStars} stars. Quantity over quality champion.`);
  } else if (stats.forkedRepos > stats.originalRepos && stats.forkedRepos > 0) {
    roasts.push(`${stats.forkedRepos} forks vs ${stats.originalRepos} original repos. Certified Ctrl+C architect.`);
  }

  if (stats.archivedRepos >= 3) {
    roasts.push(`${stats.archivedRepos} archived repos. A literal graveyard of weekend ideas.`);
  } else if (stats.archivedRepos > 0) {
    roasts.push(`${stats.archivedRepos} archived repo${stats.archivedRepos === 1 ? "" : "s"}. At least you admit defeat cleanly.`);
  }

  if (stats.followers === 0) {
    roasts.push("0 followers. Even spam bots skipped you.");
  } else if (stats.following > stats.followers * 3 && stats.following >= 15) {
    roasts.push(`Following ${stats.following} with ${stats.followers} followers. Desperate follow-for-follow vibes.`);
  } else if (stats.followers > stats.following * 10 && stats.followers >= 50) {
    roasts.push(`${stats.followers} followers, following ${stats.following}. Too famous to follow back.`);
  }

  if (!stats.hasBio) {
    roasts.push("Empty bio. Mystery dev or zero personality—flip a coin.");
  }

  if (stats.daysSinceLastPush === null) {
    roasts.push("No push date found. Is this account just a souvenir?");
  } else if (stats.daysSinceLastPush > 365) {
    roasts.push(`Last push was ${stats.daysSinceLastPush} days ago. Welcome back from hibernation.`);
  } else if (stats.daysSinceLastPush > 90) {
    roasts.push(`${stats.daysSinceLastPush} days since last push. Side projects are crying.`);
  } else if (stats.daysSinceLastPush === 0) {
    roasts.push("Pushed code today. Go drink water and touch grass.");
  }

  if (stats.topLanguage === "JavaScript") {
    roasts.push("Top lang: JavaScript. node_modules weighs more than your laptop.");
  } else if (stats.topLanguage === "TypeScript") {
    roasts.push("Top lang: TypeScript. Spending half your life arguing with the compiler.");
  } else if (stats.topLanguage === "Python") {
    roasts.push("Top lang: Python. Indentation errors keep you humble.");
  } else if (stats.topLanguage === "HTML" || stats.topLanguage === "CSS") {
    roasts.push(`Top lang: ${stats.topLanguage}. Divs all the way down.`);
  } else if (stats.topLanguage === "NONE") {
    roasts.push("No top language detected. Pure vibes, zero syntax.");
  }

  if (stats.reposWithoutDesc >= 5) {
    roasts.push(`${stats.reposWithoutDesc} repos have no description. Future you hates present you.`);
  }

  if (stats.accountYears >= 5 && stats.totalStars < 50) {
    roasts.push(`${stats.accountYears} years on GitHub and still under 50 stars. Veteran lurker.`);
  }

  if (stats.isHireable && !stats.hasBio && !stats.hasBlog) {
    roasts.push("Marked 'hireable' with no bio and no website. Confident!");
  }

  if (roasts.length === 0) {
    roasts.push("Suspiciously clean profile. Did you delete the bad repos before testing?");
  }

  return roasts.slice(0, 5);
}

export function calculateTax(stats) {
  const base = 9.99;
  const abandonedFee = stats.archivedRepos * 1.5;
  const noBioFee = stats.hasBio ? 0 : 2.0;
  const ghostFee = stats.daysSinceLastPush && stats.daysSinceLastPush > 90 ? 3.5 : 0;
  const total = base + abandonedFee + noBioFee + ghostFee;

  let verdict = "VERDICT: CERTIFIED CODE GREMLIN";
  if (stats.totalStars >= 500) {
    verdict = "VERDICT: OPEN-SOURCE CELEBRITY";
  } else if (stats.totalStars === 0 && stats.publicRepos > 0) {
    verdict = "VERDICT: STEALTH MODE FOREVER";
  } else if (stats.daysSinceLastPush > 180) {
    verdict = "VERDICT: ACCOUNT ON LIFE SUPPORT";
  } else if (stats.forkedRepos > stats.originalRepos) {
    verdict = "VERDICT: FORK COLLECTOR";
  }

  return { base, abandonedFee, noBioFee, ghostFee, total, verdict };
}
