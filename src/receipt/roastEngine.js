(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function determineRankTitle(profileStats, repoStats) {
    if (repoStats.totalStars >= 2000) return "CERTIFIED 10X MAINTAINER";
    if (repoStats.abandonedCount >= 8) return "SERIAL DOMAIN HOARDER";
    if (profileStats.accountYears >= 10) return "LEGACY CODE ELDER";
    if (repoStats.forkedRepos > repoStats.originalRepos) return "TACTICAL FORK COLLECTOR";
    if (profileStats.hireable) return "OPEN TO WORK WARRIOR";
    return "CAFFEINATED COMMITTER";
  }

  function buildDiscount(profileStats, repoStats, subtotal) {
    const { roundCents } = ns.utils;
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

  function generateReceiptModel(devData) {
    const { STORE_LOCATIONS, TECH_DEBT_TAX_RATE, CASHIER_NAMES, PAYMENT_METHODS, CLOSING_REMARKS } = ns.config;
    const { analyzeProfile, analyzeRepos, analyzeActivity, buildPersonalization } = ns.analysis;
    const { formatCompactNumber, formatReceiptDate, hashString, pickFrom, roundCents } = ns.utils;
    const { buildLineItems } = ns.receipt;

    const profileStats = analyzeProfile(devData.profile);
    const repoStats = analyzeRepos(devData.repos);
    const activityStats = analyzeActivity(devData.events);

    const personalization = buildPersonalization(devData, profileStats, repoStats, activityStats);

    const seed = hashString(profileStats.username.toLowerCase());
    const store = pickFrom(STORE_LOCATIONS, seed);
    const cashier = pickFrom(CASHIER_NAMES, seed >> 3);
    const paymentMethod = pickFrom(PAYMENT_METHODS, seed >> 5);
    const closingRemark = pickFrom(CLOSING_REMARKS, seed >> 7);

    const roastItems = buildLineItems(profileStats, repoStats, activityStats);
    const seenTags = new Set();
    const mergedItems = [];
    for (const item of [...personalization.personalItems, ...roastItems]) {
      const key = item.tag || item.name;
      if (seenTags.has(key)) continue;
      seenTags.add(key);
      mergedItems.push(item);
    }
    const lineItems = mergedItems.slice(0, 7);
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
        statsLine: `${profileStats.publicRepos} REPOS | ${formatCompactNumber(repoStats.totalStars)} STARS | ${formatCompactNumber(profileStats.followers)} FOLLOWERS`,
        personalSignature: personalization.signature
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

  ns.receipt = Object.assign(ns.receipt || {}, { generateReceiptModel });
})(window);