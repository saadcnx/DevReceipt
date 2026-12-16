import { ROAST_TEMPLATES } from "./roastTemplates.js";

function pickLine(list, seed) {
  return list[Math.abs(seed) % list.length];
}

export function buildRoastReceipt(metrics) {
  const seed =
    metrics.login.length +
    metrics.staleCount * 3 +
    metrics.noDescCount * 5 +
    metrics.openIssues * 7;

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
      name: "ABANDONED REPOS (6M+)",
      price: stalePrice,
      roast: pickLine(ROAST_TEMPLATES.stale, seed)
    },
    {
      qty: metrics.noDescCount,
      name: "NO-DESCRIPTION REPOS",
      price: noDescPrice,
      roast: pickLine(ROAST_TEMPLATES.noDesc, seed + 1)
    },
    {
      qty: metrics.forkCount,
      name: "UNTOUCHED FORKS",
      price: forksPrice,
      roast: pickLine(ROAST_TEMPLATES.forks, seed + 2)
    },
    {
      qty: metrics.openIssues,
      name: "OPEN ISSUES",
      price: issuesPrice,
      roast: pickLine(ROAST_TEMPLATES.issues, seed + 3)
    },
    {
      qty: metrics.topLanguageCount || 1,
      name: `MAIN LANG (${metrics.topLanguage.toUpperCase()})`,
      price: langPrice,
      roast: pickLine(ROAST_TEMPLATES.language, seed + 4)
    },
    {
      qty: metrics.totalStars,
      name: "TOTAL STARS",
      price: starsPrice,
      roast: pickLine(ROAST_TEMPLATES.stars, seed + 5)
    },
    {
      qty: ratioDiff,
      name: "FOLLOW DEFICIT",
      price: ratioPrice,
      roast: pickLine(ROAST_TEMPLATES.ratio, seed + 6)
    }
  ];

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const verdict =
    metrics.staleCount + metrics.noDescCount >= 8
      ? `VERDICT: ${metrics.sampledRepos} repos scanned—too many unfinished ideas, not enough READMEs.`
      : `VERDICT: ${metrics.ownedCount} owned repos, ${metrics.totalStars} stars—keep shipping and close some issues.`;

  return {
    receiptNo: `DR-${String(seed * 137 + 1000).slice(0, 6)}`,
    username: metrics.login,
    date: new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit"
    }),
    items,
    subtotal,
    tax,
    total,
    verdict
  };
}
