(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function buildLanguageItem(repoStats) {
    const { LANGUAGE_ROASTS } = ns.config;
    const { truncateText } = ns.utils;
    const lang = repoStats.primaryLanguage;

    if (!lang) {
      return {
        qty: 1,
        name: "1x Mystery Syntax Pack",
        remark: "No detectable primary language (README-only dev?)",
        amount: 11.11
      };
    }

    const preset = LANGUAGE_ROASTS[lang];
    if (preset) {
      return {
        qty: 1,
        name: preset.item,
        remark: preset.remark,
        amount: preset.price
      };
    }

    return {
      qty: 1,
      name: `1x ${truncateText(lang, 18)} Hipster Kit`,
      remark: `Picked ${lang} purely to flex at meetups`,
      amount: 17.50
    };
  }

  function buildLineItems(profileStats, repoStats, activityStats) {
    const { formatCompactNumber, truncateText, clamp, roundCents } = ns.utils;
    const items = [buildLanguageItem(repoStats)];

    if (repoStats.topStarredRepo && repoStats.topStarredRepo.stars >= 50) {
      items.push({
        qty: 1,
        name: `1x '${truncateText(repoStats.topStarredRepo.name, 16)}' Maintenance`,
        remark: `${formatCompactNumber(repoStats.topStarredRepo.stars)} stars carrying your whole resume`,
        amount: roundCents(clamp(12 + Math.log10(repoStats.topStarredRepo.stars) * 4, 14, 34))
      });
    } else if (profileStats.publicRepos >= 20) {
      items.push({
        qty: profileStats.publicRepos,
        name: `${profileStats.publicRepos}x Public Repo Clutter`,
        remark: "Quantity-over-quality portfolio strategy",
        amount: roundCents(clamp(profileStats.publicRepos * 0.35, 6.5, 22.0))
      });
    } else if (profileStats.publicRepos === 0) {
      items.push({
        qty: 1,
        name: "1x Ghost Town Portfolio",
        remark: "Zero public repos (stealth mode or hiding?)",
        amount: 14.00
      });
    }

    if (repoStats.abandonedCount >= 3) {
      items.push({
        qty: repoStats.abandonedCount,
        name: `${repoStats.abandonedCount}x Unfinished Side Projects`,
        remark: "Bought domains, wrote 3 commits, vanished",
        amount: roundCents(clamp(repoStats.abandonedCount * 2.15, 5.5, 28.0))
      });
    }

    if (repoStats.languageCount >= 6) {
      items.push({
        qty: repoStats.languageCount,
        name: `${repoStats.languageCount}x Shiny Object Syndrome`,
        remark: "Refuses to stick to one tech stack for 6 months",
        amount: 12.60
      });
    } else if (repoStats.hasTestNamedRepo || repoStats.emptyDescCount >= 4) {
      items.push({
        qty: 1,
        name: "1x Lazy Naming & Docs Fee",
        remark: `${repoStats.emptyDescCount} repos shipped with zero description`,
        amount: 7.75
      });
    }

    if (repoStats.forkedRepos > repoStats.originalRepos && repoStats.sampledRepos > 2) {
      items.push({
        qty: repoStats.forkedRepos,
        name: `${repoStats.forkedRepos}x Ctrl+C Fork Hoard`,
        remark: "Forked repos intending to read later (never did)",
        amount: 9.40
      });
    }

    if (repoStats.totalOpenIssues >= 15) {
      items.push({
        qty: repoStats.totalOpenIssues,
        name: `${formatCompactNumber(repoStats.totalOpenIssues)}x Ignored Issue Tickets`,
        remark: "Labeled 'good first issue' and left to rot",
        amount: roundCents(clamp(repoStats.totalOpenIssues * 0.16, 5.5, 24.0))
      });
    }

    if (activityStats.lateNightEvents >= 2) {
      items.push({
        qty: activityStats.lateNightEvents,
        name: `${activityStats.lateNightEvents}x 2AM Production Pushes`,
        remark: "Sleep schedule traded for questionable hotfixes",
        amount: roundCents(activityStats.lateNightEvents * 3.5)
      });
    } else if (activityStats.watchEvents >= 5 && activityStats.pushEvents <= 2) {
      items.push({
        qty: activityStats.watchEvents,
        name: `${activityStats.watchEvents}x Star-Only Browsing`,
        remark: "Starring repos instead of writing your own code",
        amount: 8.90
      });
    } else if (activityStats.weekendEvents >= 3) {
      items.push({
        qty: 1,
        name: "1x Weekend Workaholic Combo",
        remark: "Commits on Saturday when normal humans touch grass",
        amount: 11.20
      });
    } else if (activityStats.totalEvents === 0) {
      items.push({
        qty: 1,
        name: "1x Hibernation Dusting",
        remark: "Zero recent public events; private repo hermit",
        amount: 6.50
      });
    } else if (activityStats.pushEvents >= 3 && activityStats.prEvents === 0) {
      items.push({
        qty: activityStats.pushEvents,
        name: "1x Direct-to-Main Cowboy Pass",
        remark: `${activityStats.pushEvents} pushes, 0 pull requests. Pure anarchy`,
        amount: 10.50
      });
    }

    if (!profileStats.hasBio) {
      items.push({
        qty: 1,
        name: "1x Missing Bio Surcharge",
        remark: "Too mysterious to write one sentence about yourself",
        amount: 4.20
      });
    } else if (profileStats.bioLength > 95) {
      items.push({
        qty: 1,
        name: "1x LinkedIn Bio Essay Tax",
        remark: "Bio reads like a conference speaker intro",
        amount: 5.80
      });
    }

    if (profileStats.following > profileStats.followers * 2 && profileStats.following > 15) {
      items.push({
        qty: 1,
        name: "1x Unrequited Follow Pack",
        remark: `Following ${profileStats.following}, only ${profileStats.followers} follow back`,
        amount: 6.95
      });
    } else if (profileStats.followers >= 1000) {
      items.push({
        qty: 1,
        name: "1x Reply-Guy Magnet Field",
        remark: `${formatCompactNumber(profileStats.followers)} followers watching every typo`,
        amount: 15.25
      });
    }

    if (repoStats.zeroStarCount >= 4 && items.length < 6) {
      items.push({
        qty: repoStats.zeroStarCount,
        name: `${repoStats.zeroStarCount}x Zero-Star Passion Repos`,
        remark: "Even your alt account forgot to star these",
        amount: 5.50
      });
    }

    if (repoStats.hugeRepo && repoStats.hugeRepo.size > 50000 && items.length < 7) {
      items.push({
        qty: 1,
        name: "1x Committed Binary Freight",
        remark: `'${truncateText(repoStats.hugeRepo.name, 16)}' weighs ${Math.round(repoStats.hugeRepo.size / 1024)}MB`,
        amount: 13.45
      });
    }

    if (items.length < 4) {
      items.push({
        qty: 1,
        name: "1x Mandatory Boilerplate Fee",
        remark: `${profileStats.accountYears}y on GitHub and still googling git rebase`,
        amount: 6.25
      });
    }

    return items.slice(0, 7);
  }

  ns.receipt = Object.assign(ns.receipt || {}, { buildLineItems });
})(window);