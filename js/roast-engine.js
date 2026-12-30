import { DAYS_PER_YEAR, LANGUAGE_ROASTS, MS_PER_DAY, THRESHOLDS } from "./config.js";
import { formatNumber, plural } from "./formatter.js";

function daysSince(date) {
  return Math.floor((Date.now() - new Date(date)) / MS_PER_DAY);
}

function findTopLanguage(repos) {
  const counts = new Map();
  for (const { language } of repos) {
    if (language) {
      counts.set(language, (counts.get(language) ?? 0) + 1);
    }
  }
  let top = { name: null, count: 0 };
  for (const [name, count] of counts) {
    if (count > top.count) {
      top = { name, count };
    }
  }
  return top;
}

export function getStats({ user, repos }) {
  const originals = repos.filter((repo) => !repo.fork);
  const pushDates = repos.map((repo) => repo.pushed_at).filter(Boolean).sort();
  const lastPush = pushDates.at(-1);
  return {
    repos: user.public_repos,
    followers: user.followers,
    following: user.following,
    originals: originals.length,
    forks: repos.length - originals.length,
    archived: repos.filter((repo) => repo.archived).length,
    stars: originals.reduce((total, repo) => total + repo.stargazers_count, 0),
    language: findTopLanguage(originals),
    pushDays: lastPush ? daysSince(lastPush) : null,
    years: Math.floor(daysSince(user.created_at) / DAYS_PER_YEAR),
    hasBio: Boolean(user.bio?.trim()),
    isPartial: user.public_repos > repos.length,
    sampleSize: repos.length,
  };
}

function roastRepos({ repos }) {
  if (repos === 0) return "0 public repos. git init is free, you know.";
  if (repos < THRESHOLDS.fewRepos) return `${plural(repos, "public repo")}. A portfolio in witness protection.`;
  if (repos >= THRESHOLDS.manyRepos) return `${plural(repos, "public repo")}. Finishing one is also allowed.`;
  return null;
}

function roastStars({ stars, originals, isPartial, sampleSize }) {
  if (originals === 0) return null;
  const scope = isPartial ? ` across your ${sampleSize} latest-pushed repos` : "";
  if (stars === 0) return `0 stars${scope} (mom's account doesn't count)`;
  if (stars < THRESHOLDS.fewStars) return `${plural(stars, "star")}${scope}. Thank your group project.`;
  if (stars >= THRESHOLDS.manyStars) return `${plural(stars, "star")}${scope}. Ugh, fine, show-off.`;
  return null;
}

function roastFollowers({ followers }) {
  if (followers === 0) return "0 followers. Even the bots passed.";
  if (followers < THRESHOLDS.fewFollowers) return `${plural(followers, "follower")}. Fits in one elevator.`;
  if (followers >= THRESHOLDS.manyFollowers) return `${plural(followers, "follower")}. Don't let it go to your README.`;
  return null;
}

function roastFollowing({ following, followers }) {
  if (following === 0) return "Following 0 people. Too cool for everyone.";
  if (following >= THRESHOLDS.minFollowing && following > followers * THRESHOLDS.followingRatio) {
    return `Following ${formatNumber(following)}, followed by ${formatNumber(followers)}. Unrequited.`;
  }
  return null;
}

function roastLanguage({ language, originals }) {
  if (originals === 0) return null;
  if (!language.name) return "No detectable language. Artisanal plain text.";
  return LANGUAGE_ROASTS[language.name]
    ?? `${language.name} in ${plural(language.count, "repo")}. Very niche of you.`;
}

function roastLastPush({ pushDays }) {
  if (pushDays === null) return null;
  if (pushDays > THRESHOLDS.deadDays) return `Last push ${plural(pushDays, "day")} ago. Call an archaeologist.`;
  if (pushDays > THRESHOLDS.idleDays) return `${plural(pushDays, "day")} since a push. Hibernating?`;
  if (pushDays <= THRESHOLDS.activeDays) return "Pushed within the last 2 days. Go outside.";
  return null;
}

function roastAge({ years }) {
  if (years < 1) return "Account under a year old. Still has that new-dev smell.";
  if (years >= THRESHOLDS.veteranYears) return `${years} years on GitHub. Basically a fossil.`;
  return null;
}

function roastForks({ forks, originals, sampleSize, isPartial }) {
  if (sampleSize === 0) return null;
  const scope = isPartial ? " in this batch" : "";
  if (forks > originals) return `${forks} forks vs ${originals} originals${scope}. Professional photocopier.`;
  if (forks === 0) return `0 forks${scope}. Trusts nobody else's code.`;
  return null;
}

function roastArchived({ archived }) {
  return archived > 0 ? `${plural(archived, "archived repo")}. A tidy little graveyard.` : null;
}

function roastBio({ hasBio }) {
  return hasBio ? null : "Empty bio. Mysterious. Or just lazy.";
}

const RULES = [
  { name: "REPO INVENTORY", fee: 4.04, rule: roastRepos },
  { name: "STAR AUDIT", fee: 6.66, rule: roastStars },
  { name: "FAN CLUB DUES", fee: 3.5, rule: roastFollowers },
  { name: "FOLLOW HABIT", fee: 2.25, rule: roastFollowing },
  { name: "LANGUAGE TAX", fee: 4.2, rule: roastLanguage },
  { name: "PUSH SCHEDULE", fee: 5, rule: roastLastPush },
  { name: "AGE CHECK", fee: 1.99, rule: roastAge },
  { name: "FORK HANDLING", fee: 3.33, rule: roastForks },
  { name: "GRAVEYARD PLOT", fee: 2.5, rule: roastArchived },
  { name: "BLANK BIO", fee: 1.01, rule: roastBio },
];

export const MAX_DAMAGE = RULES.reduce((sum, { fee }) => sum + fee, 0);

export function getRoasts(stats) {
  return RULES.map(({ name, fee, rule }) => ({ name, fee, text: rule(stats) }))
    .filter((roast) => roast.text);
}