import { LANGUAGE_ROASTS } from "../config/roasts.js";
import { formatCompactNumber, truncateText } from "../utils/formatters.js";
import { clamp, roundCents } from "../utils/math.js";

function buildLanguageItem(repoStats) {
  const lang = repoStats.primaryLanguage;
  if (!lang) {
    return {
      qty: 1,
      name: "1x Mystery Syntax Pack",
      remark: "No detectable primary language (README-only dev?)",
      amount: 11.11
    };
  }

  const preset = LANGUAGE_ROASTS[lang];
  if (preset) {
    return {
      qty: 1,
      name: preset.item,
      remark: preset.remark,
      amount: preset.price
    };
  }

  return {
    qty: 1,
    name: `1x ${truncateText(lang, 18)} Hipster Kit`,
    remark: `Picked ${lang} purely to flex at meetups`,
    amount: 17.50
  };
}

export function buildLineItems(profileStats, repoStats, activityStats) {
  const items = [buildLanguageItem(repoStats)];

  if (repoStats.abandonedCount >= 3) {
    items.push({
      qty: repoStats.abandonedCount,
      name: `${repoStats.abandonedCount}x Unfinished Side Projects`,
      remark: "Bought domains, wrote 3 commits, vanished",
      amount: roundCents(clamp(repoStats.abandonedCount * 2.25, 4.5, 29.5))
    });
  } else if (profileStats.publicRepos === 0) {
    items.push({
      qty: 1,
      name: "1x Ghost Town Portfolio",
      remark: "Zero public repos (stealth mode or hiding?)",
      amount: 14.00
    });
  }

  if (repoStats.hasTestNamedRepo || repoStats.emptyDescCount >= 4) {
    items.push({
      qty: 1,
      name: "1x Lazy Naming & Docs Fee",
      remark: "No descriptions, suspiciously named 'test' repos",
      amount: 7.75
    });
  }

  if (repoStats.forkedRepos > repoStats.originalRepos && repoStats.sampledRepos > 2) {
    items.push({
      qty: repoStats.forkedRepos,
      name: `${repoStats.forkedRepos}x Ctrl+C Fork Hoard`,
      remark: "Forked repos intending to read later (never did)",
      amount: 9.40
    });
  }

  if (repoStats.totalOpenIssues >= 15) {
    items.push({
      qty: repoStats.totalOpenIssues,
      name: `${formatCompactNumber(repoStats.totalOpenIssues)}x Ignored Issue Tickets`,
      remark: "Labeled 'good first issue' since 2022",
      amount: roundCents(clamp(repoStats.totalOpenIssues * 0.18, 5.0, 24.0))
    });
  }

  if (activityStats.lateNightEvents >= 2) {
    items.push({
      qty: activityStats.lateNightEvents,
      name: `${activityStats.lateNightEvents}x 2AM Production Pushes`,
      remark: "Sleep schedule traded for questionable hotfixes",
      amount: roundCents(activityStats.lateNightEvents * 3.5)
    });
  } else if (activityStats.weekendEvents >= 3) {
    items.push({
      qty: 1,
      name: "1x Weekend Workaholic Combo",
      remark: "Commits on Saturday when normal humans touch grass",
      amount: 11.20
    });
  } else if (activityStats.totalEvents === 0) {
    items.push({
      qty: 1,
      name: "1x Hibernation Dusting",
      remark: "Zero recent public activity; private repo hermit",
      amount: 6.50
    });
  }

  if (!profileStats.hasBio) {
    items.push({
      qty: 1,
      name: "1x Missing Bio Surcharge",
      remark: "Too mysterious to write one sentence about yourself",
      amount: 4.20
    });
  }

  if (profileStats.following > profileStats.followers * 2 && profileStats.following > 15) {
    items.push({
      qty: 1,
      name: "1x Unrequited Follow Pack",
      remark: `Following ${profileStats.following}, only ${profileStats.followers} follow back`,
      amount: 6.95
    });
  }

  if (repoStats.totalStars >= 500) {
    items.push({
      qty: 1,
      name: "1x Open Source Celebrity Ego",
      remark: `${formatCompactNumber(repoStats.totalStars)} stars & drowning in feature requests`,
      amount: 21.00
    });
  } else if (repoStats.zeroStarCount >= 5) {
    items.push({
      qty: repoStats.zeroStarCount,
      name: `${repoStats.zeroStarCount}x Zero-Star Passion Repos`,
      remark: "Even your alt account forgot to star these",
      amount: 5.50
    });
  }

  if (repoStats.hugeRepo && repoStats.hugeRepo.size > 50000) {
    items.push({
      qty: 1,
      name: "1x Committed Binary Freight",
      remark: `'${truncateText(repoStats.hugeRepo.name, 16)}' weighs ${Math.round(repoStats.hugeRepo.size / 1024)}MB`,
      amount: 13.45
    });
  }

  return items.slice(0, 7);
}