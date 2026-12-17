import { STORE_LOCATIONS, TECH_DEBT_TAX_RATE } from "../config/constants.js";
import { CASHIER_NAMES, CLOSING_REMARKS, PAYMENT_METHODS } from "../config/roasts.js";
import { analyzeActivity } from "../analysis/activityAnalyzer.js";
import { analyzeProfile } from "../analysis/profileAnalyzer.js";
import { analyzeRepos } from "../analysis/repoAnalyzer.js";
import { formatCompactNumber, formatReceiptDate } from "../utils/formatters.js";
import { hashString, pickFrom, roundCents } from "../utils/math.js";
import { buildLineItems } from "./lineItemBuilder.js";

function determineRankTitle(profileStats, repoStats) {
  if (repoStats.totalStars >= 2000) return "CERTIFIED 10X MAINTAINER";
  if (repoStats.abandonedCount >= 8) return "SERIAL DOMAIN HOARDER";
  if (profileStats.accountYears >= 10) return "LEGACY CODE ELDER";
  if (repoStats.forkedRepos > repoStats.originalRepos) return "TACTICAL FORK COLLECTOR";
  if (profileStats.hireable) return "OPEN TO WORK WARRIOR";
  return "CAFFEINATED COMMITTER";
}

function buildDiscount(profileStats, repoStats, subtotal) {
  if (repoStats.totalStars >= 100) {
    const discount = roundCents(Math.min(subtotal * 0.15, 12.5));
    return {
      label: "COUPON: STAR POWER (-15%)",
      amount: -discount
    };
  }
  if (profileStats.accountYears >= 7) {
    return {
      label: "LOYALTY: SURVIVED JS FRAMEWORKS",
      amount: -4.00
    };
  }
  return {
    label: "COUPON: 'WORKS ON MY MACHINE'",
    amount: -2.50
  };
}

export function generateReceiptModel(devData) {
  const profileStats = analyzeProfile(devData.profile);
  const repoStats = analyzeRepos(devData.repos);
  const activityStats = analyzeActivity(devData.events);

  const seed = hashString(profileStats.username.toLowerCase());
  const store = pickFrom(STORE_LOCATIONS, seed);
  const cashier = pickFrom(CASHIER_NAMES, seed >> 3);
  const paymentMethod = pickFrom(PAYMENT_METHODS, seed >> 5);
  const closingRemark = pickFrom(CLOSING_REMARKS, seed >> 7);

  const lineItems = buildLineItems(profileStats, repoStats, activityStats);
  const subtotal = roundCents(lineItems.reduce((sum, item) => sum + item.amount, 0));
  const discount = buildDiscount(profileStats, repoStats, subtotal);
  const taxableBase = Math.max(0, roundCents(subtotal + discount.amount));
  const tax = roundCents(taxableBase * TECH_DEBT_TAX_RATE);
  const total = roundCents(taxableBase + tax);

  const { dateStr, timeStr } = formatReceiptDate(new Date());
  const orderNumber = String((seed % 900000) + 100000);
  const authCode = (seed >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 6);

  return {
    isDemo: Boolean(devData.isDemo),
    store,
    meta: {
      dateStr,
      timeStr,
      orderNumber,
      registerId: `REG-${(seed % 9) + 1}`,
      cashier,
      authCode
    },
    customer: {
      username: profileStats.username,
      displayName: profileStats.displayName,
      rankTitle: determineRankTitle(profileStats, repoStats),
      stampText: repoStats.totalOpenIssues > 20 ? "DEBT OVERDUE" : "VERIFIED DEV",
      statsLine: `${profileStats.publicRepos} REPOS | ${formatCompactNumber(repoStats.totalStars)} STARS | ${formatCompactNumber(profileStats.followers)} FOLLOWERS`
    },
    lineItems,
    summary: {
      subtotal,
      discount,
      taxLabel: `TECH DEBT TAX (${(TECH_DEBT_TAX_RATE * 100).toFixed(2)}%)`,
      tax,
      total
    },
    paymentMethod,
    closingRemark,
    barcodeValue: `DR${orderNumber}${authCode}`
  };
}