(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function buildLanguageItem(repoStats) {
    const { LANGUAGE_ROASTS } = ns.config;
    const { truncateText } = ns.utils;
    const lang = repoStats.primaryLanguage;

    if (!lang) {
      return {
        qty: 1,
        tag: "no-language",
        name: "1x Markdown Warrior",
        remark: "No detected language. All README, zero runnable code",
        amount: 11.11
      };
    }

    const preset = LANGUAGE_ROASTS[lang];
    if (preset) {
      return {
        qty: 1,
        tag: "language",
        name: preset.item,
        remark: preset.remark,
        amount: preset.price
      };
    }

    return {
      qty: 1,
      tag: "language",
      name: `1x ${truncateText(lang, 18)} Hipster Kit`,
      remark: `Picked ${lang} because the GitHub heatmap looks good in it`,
      amount: 17.50
    };
  }

  function buildLineItems(profileStats, repoStats, activityStats) {
    const { formatCompactNumber, truncateText, clamp, roundCents } = ns.utils;
    const items = [buildLanguageItem(repoStats)];

    if (repoStats.topStarredRepo && repoStats.topStarredRepo.stars >= 50) {
      items.push({
        qty: 1,
        tag: "star-power",
        name: `1x '${truncateText(repoStats.topStarredRepo.name, 16)}' Maintenance`,
        remark: `${formatCompactNumber(repoStats.topStarredRepo.stars)} stars doing all the talking on your profile`,
        amount: roundCents(clamp(12 + Math.log10(repoStats.topStarredRepo.stars) * 4, 14, 34))
      });
    } else if (profileStats.publicRepos >= 20) {
      items.push({
        qty: profileStats.publicRepos,
        tag: "repo-clutter",
        name: `${profileStats.publicRepos}x Public Repo Clutter`,
        remark: "Nineteen half-baked ideas and one repo people actually open",
        amount: roundCents(clamp(6 + profileStats.publicRepos * 0.18, 7.5, 18.0))
      });
    } else if (profileStats.publicRepos === 0) {
      items.push({
        qty: 1,
        tag: "no-repos",
        name: "1x Empty Profile",
        remark: "Zero public repos. Either stealth mode or nothing to show",
        amount: 14.00
      });
    }

    if (repoStats.abandonedCount >= 3) {
      items.push({
        qty: repoStats.abandonedCount,
        tag: "abandoned",
        name: `${repoStats.abandonedCount}x Abandoned Side Projects`,
        remark: "Three commits, a custom domain, and total silence since",
        amount: roundCents(clamp(4.5 + repoStats.abandonedCount * 1.25, 6.5, 19.0))
      });
    }

    if (repoStats.languageCount >= 6) {
      items.push({
        qty: repoStats.languageCount,
        tag: "polyglot",
        name: `${repoStats.languageCount}x Stack Hopper`,
        remark: `${repoStats.languageCount} languages touched, none survived a full sprint`,
        amount: roundCents(clamp(4 + repoStats.languageCount * 1.1, 8.0, 17.5))
      });
    } else if (repoStats.hasTestNamedRepo || repoStats.emptyDescCount >= 4) {
      items.push({
        qty: 1,
        tag: "lazy-docs",
        name: "1x Lazy Repo Naming",
        remark: `${repoStats.emptyDescCount} repos shipped with no description at all`,
        amount: 7.75
      });
    }

    if (repoStats.forkedRepos > repoStats.originalRepos && repoStats.sampledRepos > 2) {
      items.push({
        qty: repoStats.forkedRepos,
        tag: "fork-hoard",
        name: `${repoStats.forkedRepos}x Fork Hoard`,
        remark: "Forked 'to study later', never opened the editor",
        amount: roundCents(clamp(4 + repoStats.forkedRepos * 0.9, 6.0, 16.0))
      });
    }

    if (repoStats.totalOpenIssues >= 15) {
      items.push({
        qty: repoStats.totalOpenIssues,
        tag: "issue-debt",
        name: `${formatCompactNumber(repoStats.totalOpenIssues)}x Open Issues`,
        remark: "Half are bug reports from you to yourself",
        amount: roundCents(clamp(5 + repoStats.totalOpenIssues * 0.14, 6.0, 18.0))
      });
    }

    if (activityStats.lateNightEvents >= 2) {
      items.push({
        qty: activityStats.lateNightEvents,
        tag: "nocturnal",
        name: `${activityStats.lateNightEvents}x Post-Midnight Pushes`,
        remark: "Pushed at 2AM and called it 'just a quick fix'",
        amount: roundCents(clamp(5 + activityStats.lateNightEvents * 1.35, 6.0, 18.5))
      });
    } else if (activityStats.watchEvents >= 5 && activityStats.pushEvents <= 2) {
      items.push({
        qty: activityStats.watchEvents,
        tag: "star-only",
        name: `${activityStats.watchEvents}x Star-Only Browsing`,
        remark: "More stars given than commits pushed this month",
        amount: 8.90
      });
    } else if (activityStats.weekendEvents >= 3) {
      items.push({
        qty: 1,
        tag: "weekend",
        name: "1x Weekend Commit Streak",
        remark: "Saturday and Sunday spent in the terminal instead of outside",
        amount: 11.20
      });
    } else if (activityStats.totalEvents === 0) {
      items.push({
        qty: 1,
        tag: "hermit",
        name: "1x Public Hibernation",
        remark: "Zero recent public events. All work hidden behind private repos",
        amount: 6.50
      });
    } else if (activityStats.pushEvents >= 3 && activityStats.prEvents === 0) {
      items.push({
        qty: 1,
        tag: "cowboy",
        name: "1x Direct-to-Main Pass",
        remark: `${activityStats.pushEvents} pushes straight to main, 0 pull requests, 0 reviews`,
        amount: 10.50
      });
    }

    if (!profileStats.hasBio) {
      items.push({
        qty: 1,
        tag: "bio-mystery",
        name: "1x Missing Bio",
        remark: "One blank line where a personality should be",
        amount: 4.20
      });
    } else if (profileStats.bioLength > 95) {
      items.push({
        qty: 1,
        tag: "bio-essay",
        name: "1x Conference Bio Paragraph",
        remark: `${profileStats.bioLength} characters long and none of it is a joke`,
        amount: 5.80
      });
    }

    if (profileStats.following > profileStats.followers * 2 && profileStats.following > 15) {
      items.push({
        qty: 1,
        tag: "follower-gap",
        name: "1x Unrequited Follow Pack",
        remark: `Following ${profileStats.following}, followed back by ${profileStats.followers}`,
        amount: 6.95
      });
    } else if (profileStats.followers >= 1000) {
      items.push({
        qty: 1,
        tag: "star-magnet",
        name: "1x Public Typo Watch",
        remark: `${formatCompactNumber(profileStats.followers)} followers ready to screenshot every mistake`,
        amount: 15.25
      });
    }

    if (repoStats.zeroStarCount >= 4 && items.length < 6) {
      items.push({
        qty: repoStats.zeroStarCount,
        tag: "zero-star",
        name: `${repoStats.zeroStarCount}x Zero-Star Repos`,
        remark: "Built for the love of the game, because nobody else showed up",
        amount: 5.50
      });
    }

    if (repoStats.hugeRepo && repoStats.hugeRepo.size > 50000 && items.length < 7) {
      items.push({
        qty: 1,
        tag: "huge-repo",
        name: "1x Committed Binary Blob",
        remark: `'${truncateText(repoStats.hugeRepo.name, 16)}' is ${Math.round(repoStats.hugeRepo.size / 1024)}MB. Was that a video?`,
        amount: 13.45
      });
    }

    if (items.length < 4) {
      items.push({
        qty: 1,
        tag: "boilerplate",
        name: "1x Standard Git Tax",
        remark: `${profileStats.accountYears}y on GitHub and still googling 'git undo commit'`,
        amount: 6.25
      });
    }

    return items.slice(0, 7);
  }

  ns.receipt = Object.assign(ns.receipt || {}, { buildLineItems });
})(window);