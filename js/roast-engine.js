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
    roasts.push(`${stats.totalStars} star${stats.totalStars === 1 ? "" : "s"} across ${stats.fetchedRepos} repos. Even your alt tab is embarrassed.`);
  } else if (stats.totalStars >= 5000) {
    roasts.push(`${stats.totalStars} stars and people still open PRs asking you to rewrite it in Rust.`);
  } else if (stats.totalStars >= 500) {
    roasts.push(`${stats.totalStars} stars. Still closing issues with 'wontfix' and a thumbs-down.`);
  } else if (stats.totalStars >= 100) {
    roasts.push(`${stats.totalStars} stars. Enough clout to get ratioed in GitHub Discussions.`);
  }

  if (stats.publicRepos === 0) {
    roasts.push("0 public repos. Reading the README is the closest you get to shipping.");
  } else if (stats.publicRepos >= 50 && stats.totalStars < 20) {
    roasts.push(`${stats.publicRepos} repos, ${stats.totalStars} stars. Serial starter, never finisher.`);
  } else if (stats.forkedRepos > stats.originalRepos && stats.forkedRepos > 0) {
    roasts.push(`${stats.forkedRepos} forks vs ${stats.originalRepos} original repos. Forked it in 2019, still hasn't run npm install.`);
  }

  if (stats.archivedRepos >= 5) {
    roasts.push(`${stats.archivedRepos} archived repos. A whole cemetery of 'I'll finish this on PTO'.`);
  } else if (stats.archivedRepos > 0) {
    roasts.push(`${stats.archivedRepos} archived repo${stats.archivedRepos === 1 ? "" : "s"}. Put a chalk outline around that side project.`);
  }

  if (stats.followers === 0) {
    roasts.push("0 followers. Even scrapers skipped your profile.");
  } else if (stats.following > stats.followers * 3 && stats.following >= 15) {
    roasts.push(`Following ${stats.following} for ${stats.followers} followers. Aggressive follow-back bait.`);
  } else if (stats.followers > stats.following * 10 && stats.followers >= 50) {
    roasts.push(`${stats.followers} followers, following ${stats.following}. Left every coworker on read.`);
  }

  if (!stats.hasBio) {
    roasts.push("Blank bio. Either a 10x systems legend or scared to commit to a sentence.");
  }

  if (stats.daysSinceLastPush === null) {
    roasts.push("Zero pushes on record. Decorative account only.");
  } else if (stats.daysSinceLastPush > 365) {
    roasts.push(`${stats.daysSinceLastPush} days since last push. Carbon-dating your last commit.`);
  } else if (stats.daysSinceLastPush > 90) {
    roasts.push(`${stats.daysSinceLastPush} days idle. Your staging branch filed for emancipation.`);
  } else if (stats.daysSinceLastPush === 0) {
    roasts.push("Pushed today. Somebody tell CI to check your pulse.");
  }

  if (stats.topLanguage === "JavaScript") {
    roasts.push("Top lang: JS. 400 MB of node_modules for a button that does nothing.");
  } else if (stats.topLanguage === "TypeScript") {
    roasts.push("Top lang: TS. Added 12 generics to avoid writing a 3-line check.");
  } else if (stats.topLanguage === "Python") {
    roasts.push("Top lang: Python. One stray space away from a breakdown.");
  } else if (stats.topLanguage === "C" || stats.topLanguage === "C++") {
    roasts.push(`Top lang: ${stats.topLanguage}. One missing free() from a war crime.`);
  } else if (stats.topLanguage === "Shell") {
    roasts.push("Top lang: Shell. Raw-dogging regex and hoping quotes hold.");
  } else if (stats.topLanguage === "HTML" || stats.topLanguage === "CSS") {
    roasts.push(`Top lang: ${stats.topLanguage}. Centering a div is your entire personality.`);
  } else if (stats.topLanguage === "NONE") {
    roasts.push("No language detected. Pure markdown, zero compiled regrets.");
  }

  if (stats.reposWithoutDesc >= 5) {
    roasts.push(`${stats.reposWithoutDesc} repos with no description. 'test2-final-v3' energy.`);
  }

  if (stats.accountYears >= 5 && stats.totalStars < 50) {
    roasts.push(`${stats.accountYears} years on GitHub, under 50 stars. Vintage unread backlog.`);
  }

  if (stats.isHireable && !stats.hasBio && !stats.hasBlog) {
    roasts.push("Hireable with no bio and no link. Recruiters have to use a Ouija board.");
  }

  if (roasts.length === 0) {
    roasts.push("Zero red flags found. Suspiciously normal—did you squash your mistakes?");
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
