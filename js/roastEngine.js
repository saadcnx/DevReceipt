import { ROAST_TEMPLATES } from "./roastTemplates.js";

function pickLine(list, seed) {
  return list[Math.abs(seed) % list.length];
}

export function buildRoastReceipt(metrics) {
  const seed = metrics.login.length + metrics.publicRepos + metrics.openIssues;

  const items = [
    {
      qty: metrics.publicRepos,
      name: "UNFINISHED REPOS",
      price: Math.max(19, metrics.publicRepos * 4 + 15),
      roast: pickLine(ROAST_TEMPLATES.repos, seed)
    },
    {
      qty: metrics.openIssues,
      name: "IGNORED ISSUES",
      price: Math.max(12, metrics.openIssues * 7 + 9),
      roast: pickLine(ROAST_TEMPLATES.issues, seed + 1)
    },
    {
      qty: 1,
      name: `MAIN STACK (${metrics.topLanguage.toUpperCase()})`,
      price: Math.max(25, metrics.languageVariety * 11 + 14),
      roast: pickLine(ROAST_TEMPLATES.language, seed + 2)
    },
    {
      qty: metrics.totalStars,
      name: "SYMPATHY STARS",
      price: metrics.totalStars < 10 ? 49 : 15,
      roast: pickLine(ROAST_TEMPLATES.stars, seed + 3)
    },
    {
      qty: metrics.following,
      name: "ONE-SIDED FOLLOWS",
      price: Math.max(8, Math.abs(metrics.following - metrics.followers) * 2 + 5),
      roast: pickLine(ROAST_TEMPLATES.ratio, seed + 4)
    }
  ];

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const verdict =
    total > 180
      ? "VERDICT: Senior-level confidence, junior-level documentation."
      : "VERDICT: Needs more coffee and fewer 'fix typo' commits.";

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
