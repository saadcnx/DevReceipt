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

  function recomputeTotals(model) {
    const { roundCents } = ns.utils;
    const { TECH_DEBT_TAX_RATE } = ns.config;
    const subtotal = roundCents(model.lineItems.reduce((sum, item) => sum + item.amount, 0));
    const baseDiscount = model.summary.discount?.amount || 0;
    const adjustments = model.summary.adjustments || [];
    const adjTotal = adjustments.reduce((sum, a) => sum + a.amount, 0);
    const taxableBase = Math.max(0, roundCents(subtotal + baseDiscount + adjTotal));
    const tax = roundCents(taxableBase * TECH_DEBT_TAX_RATE);
    const tipAmount = model.summary.tip ? roundCents(taxableBase * model.summary.tip.percent) : 0;

    model.summary.subtotal = subtotal;
    model.summary.tax = tax;
    if (model.summary.tip) {
      model.summary.tip = Object.assign({}, model.summary.tip, { amount: tipAmount });
    }
    model.summary.total = roundCents(taxableBase + tax + tipAmount);
    return model;
  }

  function applyTip(model, percent, label) {
    model.summary.tip = { percent, amount: 0, label };
    model.tip = { percent, label };
    recomputeTotals(model);
    return model;
  }

  function applyOverride(model) {
    const { OVERRIDE_NAMES } = ns.config;
    const { pickFrom, hashString } = ns.utils;
    const seed = hashString(model.customer.username.toLowerCase() + ":override");
    const name = pickFrom(OVERRIDE_NAMES, seed);
    model.override = {
      active: true,
      stampText: `APPROVED BY: ${name}`,
      discount: 5.00
    };
    const existing = (model.summary.adjustments || []).filter((a) => a.id !== "override");
    existing.push({ id: "override", label: "MANAGER OVERRIDE", amount: -5.00 });
    model.summary.adjustments = existing;
    recomputeTotals(model);
    return model;
  }

  function applyRoulette(model) {
    const { ROULETTE_OUTCOMES } = ns.config;
    const { pickFrom, hashString } = ns.utils;
    const seed = hashString(model.customer.username.toLowerCase() + ":roulette:" + Date.now());
    const outcome = pickFrom(ROULETTE_OUTCOMES, seed);
    model.roulette = {
      outcome: outcome.id,
      text: outcome.label,
      discount: outcome.discount
    };
    const existing = (model.summary.adjustments || []).filter((a) => a.id !== "roulette");
    if (outcome.discount !== 0) {
      existing.push({ id: "roulette", label: outcome.label, amount: outcome.discount });
    }
    model.summary.adjustments = existing;
    recomputeTotals(model);
    return model;
  }

  function addSelfRoastItem(model, text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return model;
    const { roundCents, clamp, truncateText } = ns.utils;
    const amount = clamp(3 + trimmed.length * 0.08, 4.5, 14.0);
    model.lineItems.unshift({
      qty: 1,
      tag: "self-roast",
      name: `1x Confession: '${truncateText(trimmed, 24)}'`,
      remark: `Self-reported: ${trimmed}`,
      amount: roundCents(amount)
    });
    model.selfRoast = trimmed;
    recomputeTotals(model);
    return model;
  }

  function applyRefund(model) {
    const { REFUND_REASONS } = ns.config;
    const { pickFrom, hashString } = ns.utils;
    const seed = hashString(model.customer.username.toLowerCase() + ":refund");
    const reason = pickFrom(REFUND_REASONS, seed);
    model.refund = { denied: true, reason };
    return model;
  }

  function generateReceiptModel(devData) {
    const { STORE_LOCATIONS, TECH_DEBT_TAX_RATE, CASHIER_NAMES, PAYMENT_METHODS, CLOSING_REMARKS } = ns.config;
    const { analyzeProfile, analyzeRepos, analyzeActivity, buildPersonalization, checkBot } = ns.analysis;
    const { formatCompactNumber, formatReceiptDate, hashString, pickFrom, roundCents, extractLatestCommitSha } = ns.utils;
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

    const loyaltyKey = `devreceipt.loyalty.${profileStats.username.toLowerCase()}`;
    let loyaltyCount = 0;
    try {
      loyaltyCount = Number(localStorage.getItem(loyaltyKey)) || 0;
    } catch {
      loyaltyCount = 0;
    }
    loyaltyCount += 1;
    try {
      localStorage.setItem(loyaltyKey, String(loyaltyCount));
    } catch {
      /* ignore storage errors */
    }

    let loyalty = null;
    if (loyaltyCount >= 2) {
      const tier = loyaltyCount >= 7 ? "VIP" : loyaltyCount >= 4 ? "LOYAL" : "REGULAR";
      const surcharge = loyaltyCount >= 7 ? 6.00 : loyaltyCount >= 4 ? 4.00 : 2.00;
      loyalty = { count: loyaltyCount, tier, surcharge };
      lineItems.push({
        qty: 1,
        tag: "loyalty",
        name: `1x Loyalty Surcharge (${tier} #${loyaltyCount})`,
        remark: `Visit #${loyaltyCount}. We remember you. That's the problem.`,
        amount: surcharge
      });
    }

    const subtotal = roundCents(lineItems.reduce((sum, item) => sum + item.amount, 0));
    const discount = buildDiscount(profileStats, repoStats, subtotal);
    const taxableBase = Math.max(0, roundCents(subtotal + discount.amount));
    const tax = roundCents(taxableBase * TECH_DEBT_TAX_RATE);
    const total = roundCents(taxableBase + tax);

    const { dateStr, timeStr } = formatReceiptDate(new Date());
    const sha = extractLatestCommitSha(devData.events);
    const orderNumber = sha || String((seed % 900000) + 100000);
    const authCode = (seed >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 6);

    const botCheck = checkBot(activityStats, devData.events);
    const ageClass =
      profileStats.accountYears >= 10 ? "is-ancient"
      : profileStats.accountYears >= 7 ? "is-vintage"
      : profileStats.accountYears >= 3 ? "is-aged"
      : profileStats.accountYears >= 1 ? "is-seasoned"
      : "is-fresh";

    return {
      isDemo: Boolean(devData.isDemo),
      store,
      meta: {
        dateStr,
        timeStr,
        orderNumber,
        registerId: `REG-${(seed % 9) + 1}`,
        cashier,
        authCode,
        orderNumberSource: sha ? "sha" : "seed"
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
        adjustments: [],
        taxLabel: `TECH DEBT TAX (${(TECH_DEBT_TAX_RATE * 100).toFixed(2)}%)`,
        tax,
        tip: null,
        total
      },
      paymentMethod,
      closingRemark,
      barcodeValue: `DR${orderNumber}${authCode}`,
      tip: null,
      override: null,
      loyalty,
      roulette: null,
      botCheck,
      refund: null,
      selfRoast: null,
      ageClass,
      accountYears: profileStats.accountYears
    };
  }

  ns.receipt = Object.assign(ns.receipt || {}, {
    generateReceiptModel,
    recomputeTotals,
    applyTip,
    applyOverride,
    applyRoulette,
    addSelfRoastItem,
    applyRefund
  });
})(window);