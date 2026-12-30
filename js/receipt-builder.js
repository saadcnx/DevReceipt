import {
  escapeHtml,
  formatCurrency,
  formatDateShort,
  formatNumber,
  generateReceiptId
} from "./formatter.js";
import { analyzeProfile, calculateTax, generateRoasts } from "./roast-engine.js";

export function buildReceiptData(user, repos) {
  const stats = analyzeProfile(user, repos);
  const roasts = generateRoasts(stats);
  const billing = calculateTax(stats);
  const receiptId = generateReceiptId(user.login);
  const printedAt = new Date().toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  return {
    receiptId,
    printedAt,
    username: user.login,
    displayName: user.name || user.login,
    stats,
    roasts,
    billing
  };
}

export function renderReceiptHtml(receipt) {
  const { receiptId, printedAt, username, displayName, stats, roasts, billing } = receipt;

  const roastItemsHtml = roasts
    .map((line) => `<li class="rcpt-roast-item">${escapeHtml(line)}</li>`)
    .join("");

  const lastPushLabel =
    stats.daysSinceLastPush === null
      ? "NEVER"
      : `${formatDateShort(stats.latestPush)} (${stats.daysSinceLastPush}d)`;

  return `
    <div class="rcpt-center">
      <div class="rcpt-store">DEVRECEIPT</div>
      <div class="rcpt-tagline">GITHUB AUDIT &amp; ROAST TERMINAL</div>
      <div class="rcpt-tagline">POWERED BY ZEROCOMMIT</div>
    </div>

    <hr class="rcpt-divider">

    <dl class="rcpt-meta">
      <dt>ORDER #</dt><dd>${escapeHtml(receiptId)}</dd>
      <dt>PRINTED</dt><dd>${escapeHtml(printedAt)}</dd>
      <dt>USER</dt><dd>@${escapeHtml(username)}</dd>
      <dt>NAME</dt><dd>${escapeHtml(displayName)}</dd>
    </dl>

    <hr class="rcpt-divider">

    <div class="rcpt-section-title">Profile Metrics</div>
    <div class="rcpt-row"><span class="rcpt-row-label">Public Repos</span><span class="rcpt-row-value">${formatNumber(stats.publicRepos)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Total Stars</span><span class="rcpt-row-value">${formatNumber(stats.totalStars)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Total Forks</span><span class="rcpt-row-value">${formatNumber(stats.totalForks)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Followers / Following</span><span class="rcpt-row-value">${formatNumber(stats.followers)} / ${formatNumber(stats.following)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Top Language</span><span class="rcpt-row-value">${escapeHtml(stats.topLanguage)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Archived Repos</span><span class="rcpt-row-value">${formatNumber(stats.archivedRepos)}</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Account Age</span><span class="rcpt-row-value">${stats.accountYears} yrs</span></div>
    <div class="rcpt-row"><span class="rcpt-row-label">Last Push</span><span class="rcpt-row-value">${escapeHtml(lastPushLabel)}</span></div>

    <hr class="rcpt-divider">

    <div class="rcpt-section-title">Roast Line Items</div>
    <ul class="rcpt-roast-list">
      ${roastItemsHtml}
    </ul>

    <hr class="rcpt-divider">

    <div class="rcpt-row"><span class="rcpt-row-label">Base Ego Audit</span><span class="rcpt-row-value">${formatCurrency(billing.base)}</span></div>
    ${billing.abandonedFee > 0 ? `<div class="rcpt-row"><span class="rcpt-row-label">Archived Repo Fee</span><span class="rcpt-row-value">${formatCurrency(billing.abandonedFee)}</span></div>` : ""}
    ${billing.noBioFee > 0 ? `<div class="rcpt-row"><span class="rcpt-row-label">Empty Bio Surcharge</span><span class="rcpt-row-value">${formatCurrency(billing.noBioFee)}</span></div>` : ""}
    ${billing.ghostFee > 0 ? `<div class="rcpt-row"><span class="rcpt-row-label">Inactivity Penalty</span><span class="rcpt-row-value">${formatCurrency(billing.ghostFee)}</span></div>` : ""}

    <hr class="rcpt-divider-double">

    <div class="rcpt-total-row">
      <span>TOTAL DAMAGE</span>
      <span>${formatCurrency(billing.total)}</span>
    </div>

    <div class="rcpt-center">
      <div class="rcpt-verdict">${escapeHtml(billing.verdict)}</div>
      <div class="rcpt-barcode" aria-hidden="true"></div>
      <div class="rcpt-footer-note">${escapeHtml(receiptId)}</div>
      <div class="rcpt-footer-note">NO REFUNDS ON BAD COMMITS.</div>
    </div>
  `;
}
