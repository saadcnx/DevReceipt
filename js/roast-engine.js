import {
  DAYS_PER_YEAR,
  JUNK_REPO_PATTERN,
  LANGUAGE_ROASTS,
  MILD_RATE,
  MS_PER_DAY,
  THRESHOLDS,
} from "./config.js";
import { formatNumber, plural } from "./formatter.js";

const burn = (text) => ({ text, rate: 1 });
const jab = (text) => ({ text, rate: MILD_RATE });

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
    junkNames: originals.filter((repo) => JUNK_REPO_PATTERN.test(repo.name)).length,
    undocumented: originals.filter((repo) => !repo.description).length,
    language: findTopLanguage(originals),
    pushDays: lastPush ? daysSince(lastPush) : null,
    years: Math.floor(daysSince(user.created_at) / DAYS_PER_YEAR),
    hasBio: Boolean(user.bio?.trim()),
    isPartial: user.public_repos > repos.length,
    sampleSize: repos.length,
  };
}

const batchScope = ({ isPartial }) => (isPartial ? " (latest batch)" : "");

function roastRepos({ repos }) {
  if (repos === 0) return burn("0 public repos. 'It works on my machine' and it's never leaving.");
  const count = plural(repos, "public repo");
  if (repos < THRESHOLDS.fewRepos) return burn(`${count}. Is the rest in a folder called 'final_v2_REAL'?`);
  if (repos >= THRESHOLDS.manyRepos) return burn(`${count}. Gotta start 'em all. Finishing is for Pokémon.`);
  return jab(`${count}. Somewhere between 'Hello World' and 'let's rewrite it all'.`);
}

function roastStars(stats) {
  const { stars, originals } = stats;
  if (originals === 0) return null;
  const count = `${plural(stars, "star")}${batchScope(stats)}`;
  if (stars === 0) return burn(`${count} (mom's account doesn't count)`);
  if (stars < THRESHOLDS.fewStars) return burn(`${count}. Your rubber duck is very proud of you.`);
  if (stars >= THRESHOLDS.manyStars) return jab(`${count}. People depend on this. Don't tell them how you name variables.`);
  return jab(`${count}. It ain't much, but it's honest work.`);
}

function roastFollowers({ followers }) {
  if (followers === 0) return burn("0 followers. Error 404: audience not found.");
  const count = plural(followers, "follower");
  if (followers < THRESHOLDS.fewFollowers) return burn(`${count}. That's not a community, that's a carpool.`);
  if (followers >= THRESHOLDS.manyFollowers) return jab(`${count}. With great power comes great pull request backlog.`);
  return jab(`${count}. World famous in one Discord server.`);
}

function roastFollowing({ following, followers }) {
  if (following === 0) return burn("Following 0 people. Main character syndrome, confirmed.");
  if (following >= THRESHOLDS.minFollowing && following > followers * THRESHOLDS.followingRatio) {
    return burn(`Following ${formatNumber(following)}, followed by ${formatNumber(followers)}. 'Follow for follow?' It's not working.`);
  }
  return jab(`Following ${formatNumber(following)}. Lurking, but call it 'research'.`);
}

function roastLanguage({ language, originals }) {
  if (originals === 0) return null;
  if (!language.name) return burn("No detectable language. Are you committing vibes?");
  return burn(LANGUAGE_ROASTS[language.name]
    ?? `${language.name} in ${plural(language.count, "repo")}. So niche even Stack Overflow shrugs.`);
}

function roastLastPush({ pushDays }) {
  if (pushDays === null) return burn("No pushes found. Schrödinger's developer.");
  if (pushDays <= THRESHOLDS.activeDays) return jab("Pushed within the last 2 days. Please touch grass.");
  const days = plural(pushDays, "day");
  if (pushDays > THRESHOLDS.deadDays) return burn(`Last push ${days} ago. 'I'll fix it this weekend.' WHICH weekend?`);
  if (pushDays > THRESHOLDS.idleDays) return burn(`${days} without a push. Dog in burning room: this is fine.`);
  return jab(`Last push ${days} ago. Still 'waiting for it to compile', sure.`);
}

function roastAge({ years }) {
  if (years < 1) return jab("Account under a year old. Still thinks force push is a power move.");
  const age = `${plural(years, "year")} on GitHub`;
  if (years >= THRESHOLDS.veteranYears) return burn(`${age}. You remember 'master'. Your back hurts.`);
  return jab(`${age}. Old enough to copy from Stack Overflow with confidence.`);
}

function roastForks(stats) {
  const { forks, originals, sampleSize } = stats;
  if (sampleSize === 0) return null;
  const count = `${plural(forks, "fork")}${batchScope(stats)}`;
  if (forks > originals) return burn(`${count} vs ${plural(originals, "original")}. Ctrl+C, Ctrl+V, senior engineer.`);
  if (forks === 0) return jab(`${count}. 'I could build that myself.' Every single time.`);
  return jab(`${count}. 'I'll contribute someday': a horror story.`);
}

function roastArchived(stats) {
  const { archived, sampleSize } = stats;
  if (sampleSize === 0) return null;
  const count = `${plural(archived, "archived repo")}${batchScope(stats)}`;
  if (archived > 0) return burn(`${count}. Press F to pay respects.`);
  return jab(`${count}. You never quit a project. You just ghost it.`);
}

function roastNaming(stats) {
  if (stats.junkNames === 0) return null;
  const count = `${plural(stats.junkNames, "repo")}${batchScope(stats)}`;
  return burn(`${count} with 'test', 'demo' or 'final' energy in the name. Naming things is hard. For you, very.`);
}

function roastDocs(stats) {
  const { undocumented, originals } = stats;
  if (undocumented <= originals * THRESHOLDS.undocumentedShare) return null;
  return burn(`${undocumented} of ${plural(originals, "original repo")}${batchScope(stats)}: no description. 'The code documents itself.' It does not.`);
}

function roastBio({ hasBio }) {
  return hasBio ? null : burn("Empty bio. The mysterious hacker look, minus the hacking.");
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
  { name: "NAMING CRIMES", fee: 3.14, rule: roastNaming },
  { name: "DOCS MISSING", fee: 2.75, rule: roastDocs },
  { name: "BLANK BIO", fee: 1.01, rule: roastBio },
];

export const MAX_DAMAGE = RULES.reduce((sum, { fee }) => sum + fee, 0);

export function getRoasts(stats) {
  return RULES.flatMap(({ name, fee, rule }) => {
    const roast = rule(stats);
    return roast ? [{ name, fee: fee * roast.rate, text: roast.text }] : [];
  });
}