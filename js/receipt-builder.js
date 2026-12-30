import { VERDICTS } from "./config.js";
import { formatDate, formatNumber, formatPrice, plural } from "./formatter.js";
import { getRoasts, getStats } from "./roast-engine.js";

const row = (type, text, value) => ({ type, text, value });
const divider = () => row("divider");
const item = (label, value) => row("item", label, String(value));

export function buildReceipt(profile) {
  const stats = getStats(profile);
  const roasts = getRoasts(stats);
  const total = roasts.reduce((sum, roast) => sum + roast.fee, 0);
  const verdict = VERDICTS.find(({ min }) => total >= min);
  const { login } = profile.user;
  const sample = stats.isPartial ? "*" : "";

  const roastRows = roasts.flatMap(({ name, fee, text }) => [
    item(name, formatPrice(fee)),
    row("roast", text),
  ]);

  const rows = [
    row("title", "DEVRECEIPT"),
    row("center", "THE OPEN SOURCE OF SHAME"),
    row("center", formatDate(new Date())),
    row("center", `Customer: @${login}`),
    row("center", "Cashier: git blame"),
    divider(),
    item("Public repos", formatNumber(stats.repos)),
    item(`Stars earned${sample}`, formatNumber(stats.stars)),
    item("Followers", formatNumber(stats.followers)),
    item("Following", formatNumber(stats.following)),
    item(`Top language${sample}`, stats.language.name ?? "None"),
    item("Last repo push", stats.pushDays === null ? "Never" : `${plural(stats.pushDays, "day")} ago`),
    item("Account age", plural(stats.years, "year")),
    item(`Forked repos${sample}`, stats.forks),
    item(`Archived repos${sample}`, stats.archived),
    item("Bio", stats.hasBio ? "Present" : "Empty"),
    divider(),
    ...(roastRows.length ? roastRows : [row("roast", "No rule fired. Annoyingly well-adjusted.")]),
    divider(),
    row("total", "TOTAL DAMAGE", formatPrice(total)),
    row("stamp", verdict.label),
    row("center", "No refunds. Thanks for committing."),
    row("barcode", login),
  ];

  if (stats.isPartial) {
    rows.push(row("center", `* from ${stats.sampleSize} latest-pushed repos`));
  }

  const summary = {
    login,
    name: profile.user.name ?? login,
    avatar: profile.user.avatar_url,
    stats,
    total,
    verdict: verdict.label,
    worst: [...roasts].sort((a, b) => b.fee - a.fee)[0],
  };

  return { login, rows, summary };
}