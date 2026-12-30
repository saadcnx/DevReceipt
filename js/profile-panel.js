import { elements } from "./dom.js";
import { formatNumber, formatPrice } from "./formatter.js";
import { MAX_DAMAGE } from "./roast-engine.js";

export function renderProfile({ login, name, avatar, stats, total, verdict, worst }) {
  elements.avatar.src = avatar;
  elements.name.textContent = name;
  elements.handle.textContent = `@${login}`;
  elements.verdict.textContent = verdict;
  elements.damage.max = MAX_DAMAGE;
  elements.damage.value = total;
  elements.damage.textContent = `${formatPrice(total)} of ${formatPrice(MAX_DAMAGE)}`;
  elements.tileRepos.textContent = formatNumber(stats.repos);
  elements.tileStars.textContent = `${formatNumber(stats.stars)}${stats.isPartial ? "*" : ""}`;
  elements.tileFollowers.textContent = formatNumber(stats.followers);
  elements.offence.textContent = worst
    ? `Priciest offence: ${worst.name} (${formatPrice(worst.fee)}). ${worst.text}`
    : "No offences on record.";
  elements.profile.hidden = false;
}