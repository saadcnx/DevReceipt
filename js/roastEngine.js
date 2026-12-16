import { ROAST_TEMPLATES } from "./roastTemplates.js";
import { predictRoastProfile } from "./mlScorer.js";

function pickLine(list, seed) {
  return list[Math.abs(seed) % list.length];
}

export function buildRoastReceipt(metrics) {
  const ml = predictRoastProfile(metrics);
  const seed =
    metrics.login.length +
    metrics.staleCount * 3 +
    metrics.noDescCount * 5 +
    metrics.openIssues * 7 +
    ml.chaosScore;

  const stalePrice = metrics.staleCount * 12;
  const noDescPrice = metrics.noDescCount * 9;
  const forksPrice = metrics.forkCount * 6;
  const issuesPrice = metrics.openIssues * 11;
  const langPrice = Math.max(10, metrics.topLanguageCount * 5);
  const starsPrice = metrics.totalStars === 0 ? 35 : Math.max(5, 40 - metrics.totalStars * 2);
  const ratioDiff = Math.max(0, metrics.following - metrics.followers);
  const ratioPrice = ratioDiff * 3;

  const items = [
    {
      qty: metrics.staleCount,
      name: "GHOST REPOS (6M+)",
      price: stalePrice,
      roast: pickLine(ROAST_TEMPLATES.stale, seed)
    },
    {
      qty: metrics.noDescCount,
      name: "MYSTERY REPOS (NO DESC)",
      price: noDescPrice,
      roast: pickLine(ROAST_TEMPLATES.noDesc, seed + 1)
    },
    {
      qty: metrics.forkCount,
      name: "WISHLIST FORKS",
      price: forksPrice,
      roast: pickLine(ROAST_TEMPLATES.forks, seed + 2)
    },
    {
      qty: metrics.openIssues,
      name: "UNREAD ISSUE PILE",
      price: issuesPrice,
      roast: pickLine(ROAST_TEMPLATES.issues, seed + 3)
    },
    {
      qty: metrics.topLanguageCount || 1,
      name: `COMFORT ZONE (${metrics.topLanguage.toUpperCase()})`,
      price: langPrice,
      roast: pickLine(ROAST_TEMPLATES.language, seed + 4)
    },
    {
      qty: metrics.totalStars,
      name: "STAR POWER",
      price: starsPrice,
      roast: pickLine(ROAST_TEMPLATES.stars, seed + 5)
    },
    {
      qty: ratioDiff,
      name: "UNANSWERED FOLLOWERS",
      price: ratioPrice,
      roast: pickLine(ROAST_TEMPLATES.ratio, seed + 6)
    }
  ];

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const verdict = `ML CLASS: ${ml.archetype} (${ml.chaosScore}% chaos · ${ml.confidence}% conf)`;

  return {
    receiptNo: `DR-${String(seed * 137 + 1000).slice(0, 6)}`,
    username: metrics.login,
    date: new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit"
    }),
    ml,
    items,
    subtotal,
    tax,
    total,
    verdict
  };
}
