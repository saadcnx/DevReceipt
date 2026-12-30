import { formatDate, formatNumber, plural } from "./formatter.js";
import { getRoasts, getStats } from "./roast-engine.js";

const row = (type, text, value) => ({ type, text, value });
const divider = () => row("divider");
const item = (label, value) => row("item", label, String(value));

export function buildReceipt(profile) {
  const stats = getStats(profile);
  const roasts = getRoasts(stats);
  const { login } = profile.user;
  const sample = stats.isPartial ? "*" : "";

  const rows = [
    row("title", "DEVRECEIPT"),
    row("center", formatDate(new Date())),
    row("center", `Customer: @${login}`),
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
    ...(roasts.length ? roasts : ["No rule fired. Annoyingly well-adjusted."])
      .map((roast) => row("roast", `> ${roast}`)),
    divider(),
    row("total", `TOTAL: ${plural(roasts.length, "roast")}`),
    row("center", "No refunds. Thanks for committing."),
  ];

  if (stats.isPartial) {
    rows.push(row("center", `* from ${stats.sampleSize} latest-pushed repos`));
  }

  return { login, rows };
}