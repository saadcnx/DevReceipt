(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  const TEST_REPO_PATTERN = /^(test|demo|tmp|temp|foo|bar|asdf|untitled|my-app|project)/i;
  const HUGE_REPO_KB = 50000;

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function findTestRepo(repos) {
    for (const repo of Array.isArray(repos) ? repos : []) {
      if (TEST_REPO_PATTERN.test(repo.name || "")) return repo.name;
    }
    return null;
  }

  function findStaleRepo(repos) {
    let stale = null;
    let staleMs = -1;
    const now = Date.now();
    for (const repo of Array.isArray(repos) ? repos : []) {
      if (!repo.pushed_at) continue;
      const ms = now - new Date(repo.pushed_at).getTime();
      if (ms > staleMs) {
        staleMs = ms;
        stale = { name: repo.name, days: Math.round(ms / 86400000) };
      }
    }
    return stale;
  }

  function findMostRecentPushDays(repos) {
    let latestMs = 0;
    const now = Date.now();
    for (const repo of Array.isArray(repos) ? repos : []) {
      if (!repo.pushed_at) continue;
      const ms = new Date(repo.pushed_at).getTime();
      if (ms > latestMs) latestMs = ms;
    }
    return latestMs > 0 ? (now - latestMs) / 86400000 : Infinity;
  }

  function extractFeatures(profileStats, repoStats, activityStats, repos) {
    const totalEvents = Math.max(1, activityStats.totalEvents);
    const totalSocial = profileStats.followers + profileStats.following;
    const daysSinceLastPush = findMostRecentPushDays(repos);
    const staleness = Number.isFinite(daysSinceLastPush)
      ? clamp01(daysSinceLastPush / 365)
      : 1;

    return {
      tenure: clamp01(profileStats.accountYears / 10),
      repoVolume: clamp01(profileStats.publicRepos / 60),
      starPower: clamp01(Math.log10(repoStats.totalStars + 1) / 4),
      forkHoard: repoStats.sampledRepos > 0
        ? clamp01(repoStats.forkedRepos / repoStats.sampledRepos)
        : 0,
      abandonment: repoStats.sampledRepos > 0
        ? clamp01(repoStats.abandonedCount / repoStats.sampledRepos)
        : 0,
      languageSpread: clamp01(repoStats.languageCount / 8),
      nocturnal: clamp01(activityStats.lateNightEvents / totalEvents),
      weekendWarrior: clamp01(activityStats.weekendEvents / totalEvents),
      cowboy: activityStats.pushEvents > 0
        ? clamp01(1 - activityStats.prEvents / activityStats.pushEvents)
        : 0,
      issueDebt: clamp01(repoStats.totalOpenIssues / 40),
      socialGap: totalSocial > 0
        ? clamp01(Math.abs(profileStats.followers - profileStats.following) / totalSocial)
        : 0,
      staleness,
      bioMystery: profileStats.hasBio ? 0 : 1,
      bioEssay: profileStats.bioLength > 95 ? 1 : 0,
      noStars: repoStats.totalStars === 0 ? 1 : 0,
      hasBigStars: repoStats.totalStars >= 100 ? 1 : 0,
      hasHugeStars: repoStats.totalStars >= 1000 ? 1 : 0,
      hasTenure: profileStats.accountYears >= 8 ? 1 : 0,
      hasNoEvents: activityStats.totalEvents === 0 ? 1 : 0,
      hasNoRepos: repoStats.sampledRepos === 0 ? 1 : 0,
      hasTestRepo: repoStats.hasTestNamedRepo ? 1 : 0,
      hasHugeRepo: repoStats.hugeRepo && repoStats.hugeRepo.size > HUGE_REPO_KB ? 1 : 0,
      hasEmptyDesc: repoStats.emptyDescCount >= 4 ? 1 : 0,
      isNewbie: profileStats.accountYears < 1 ? 1 : 0,
      commitSpam: activityStats.avgCommitsPerPush > 3 ? 1 : 0,
      hasNoPushes: activityStats.pushEvents === 0 && activityStats.totalEvents > 0 ? 1 : 0,
      isLurker: activityStats.watchEvents >= 5 && activityStats.pushEvents <= 2 ? 1 : 0,
      hasIssueDebt: repoStats.totalOpenIssues >= 15 ? 1 : 0,
      hasForkHoard: repoStats.forkedRepos > repoStats.originalRepos && repoStats.sampledRepos > 2 ? 1 : 0,
      hasAbandoned: repoStats.abandonedCount >= 3 ? 1 : 0,
      hasPolyglot: repoStats.languageCount >= 6 ? 1 : 0,
      hasFollowerGap: profileStats.following > profileStats.followers * 2 && profileStats.following > 15 ? 1 : 0,
      hasLateNight: activityStats.lateNightEvents >= 2 ? 1 : 0,
      hasWeekend: activityStats.weekendEvents >= 3 ? 1 : 0,
      hasCowboy: activityStats.pushEvents >= 3 && activityStats.prEvents === 0 ? 1 : 0,
      hasStarMagnet: profileStats.followers >= 1000 ? 1 : 0,
      hasNoLanguage: repoStats.languageCount === 0 ? 1 : 0
    };
  }

  function scoreTemplate(template, features) {
    let score = 0;
    for (const [key, weight] of Object.entries(template.emphasis)) {
      score += (features[key] || 0) * weight;
    }
    return score;
  }

  function rankTemplates(features, seed) {
    const scored = TEMPLATES.map((template) => {
      const raw = scoreTemplate(template, features);
      const jitter = (ns.utils.hashString(`${template.id}:${seed}`) % 1000) / 1000 * 0.001;
      return { template, score: raw + jitter };
    });

    return scored
      .filter((entry) => entry.score >= entry.template.min)
      .sort((a, b) => {
        if (Math.abs(b.score - a.score) > 1e-9) return b.score - a.score;
        return a.template.id < b.template.id ? -1 : 1;
      })
      .map((entry) => entry.template);
  }

  function buildPersonalItem(template, ctx) {
    if (!template.item) return null;
    const { name, remark, price } = template.item;
    const itemName = typeof name === "function" ? name(ctx) : name;
    const itemRemark = typeof remark === "function" ? remark(ctx) : remark;
    const rawPrice = typeof price === "function" ? price(ctx) : price;
    return {
      qty: 1,
      name: itemName,
      remark: itemRemark,
      amount: ns.utils.roundCents(rawPrice)
    };
  }

  const TEMPLATES = [
    {
      id: "star-drought",
      emphasis: { noStars: 1.0, repoVolume: 0.7, starPower: -0.5, hasHugeStars: -1.0 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.publicRepos} public repos, 0 stars. The market has spoken, and it said 'no'.`,
      item: {
        name: (c) => `${c.profileStats.publicRepos}x Zero-Star Portfolio`,
        remark: () => "Shipped with love, received with silence. Even your alt account forgot to star these.",
        price: (c) => ns.utils.clamp(c.profileStats.publicRepos * 0.35, 6.5, 22)
      }
    },
    {
      id: "star-power",
      emphasis: { hasBigStars: 1.3, starPower: 0.6 },
      min: 0.8,
      render: (c) =>
        c.repoStats.topStarredRepo
          ? `'${ns.utils.truncateText(c.repoStats.topStarredRepo.name, 18)}' carries your whole resume with ${ns.utils.formatCompactNumber(c.repoStats.topStarredRepo.stars)} stars.`
          : `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars doing the heavy lifting.`,
      item: {
        name: "Star Power Carry",
        remark: (c) =>
          c.repoStats.topStarredRepo
            ? `${ns.utils.formatCompactNumber(c.repoStats.topStarredRepo.stars)} stars on '${ns.utils.truncateText(c.repoStats.topStarredRepo.name, 16)}' doing the heavy lifting`
            : `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars carrying your reputation`,
        price: (c) => ns.utils.clamp(12 + Math.log10(c.repoStats.totalStars + 1) * 4, 14, 34)
      }
    },
    {
      id: "veteran-zero",
      emphasis: { tenure: 0.8, noStars: 0.8, repoVolume: 0.5, starPower: -0.8 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years on GitHub, ${c.profileStats.publicRepos} repos, 0 stars. Consistency is a virtue.`,
      item: {
        name: "Veteran Zero-Star",
        remark: (c) =>
          `${c.profileStats.accountYears}y, ${c.profileStats.publicRepos} repos, 0 stars. At least you're consistent.`,
        price: () => 9.9
      }
    },
    {
      id: "fork-hoarder",
      emphasis: { forkHoard: 1.2, hasForkHoard: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.forkedRepos} forks, ${c.repoStats.originalRepos} originals. You're a librarian, not an author.`,
      item: {
        name: (c) => `${c.repoStats.forkedRepos}x Fork Hoard`,
        remark: () => "Forked to 'read later'. Never opened again.",
        price: () => 9.4
      }
    },
    {
      id: "abandoned",
      emphasis: { abandonment: 1.2, hasAbandoned: 0.9, staleness: 0.5 },
      min: 0.6,
      render: (c) =>
        c.staleRepo
          ? `'${ns.utils.truncateText(c.staleRepo.name, 18)}' untouched for ${c.staleRepo.days} days. Domain auto-renewal incoming.`
          : `${c.repoStats.abandonedCount} repos untouched for 6+ months. The domains auto-renew regardless.`,
      item: {
        name: (c) => `${c.repoStats.abandonedCount}x Unfinished Side Projects`,
        remark: (c) =>
          c.staleRepo
            ? `'${ns.utils.truncateText(c.staleRepo.name, 16)}' untouched for ${c.staleRepo.days} days`
            : `${c.repoStats.abandonedCount} repos parked indefinitely`,
        price: (c) => ns.utils.clamp(c.repoStats.abandonedCount * 2.15, 5.5, 28)
      }
    },
    {
      id: "polyglot",
      emphasis: { languageSpread: 1.1, hasPolyglot: 0.9 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.languageCount} languages. None survived a fortnight.`,
      item: {
        name: (c) => `${c.repoStats.languageCount}x Shiny Object Syndrome`,
        remark: () => "Refuses to commit to one stack for 6 months",
        price: () => 12.6
      }
    },
    {
      id: "cowboy",
      emphasis: { cowboy: 1.0, hasCowboy: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.pushEvents} pushes, ${c.activityStats.prEvents} pull requests. Code review is a myth you've heard of.`,
      item: {
        name: "Direct-to-Main Pass",
        remark: (c) =>
          `${c.activityStats.pushEvents} pushes, ${c.activityStats.prEvents} PRs. Pure yolo deployment.`,
        price: () => 10.5
      }
    },
    {
      id: "veteran-cowboy",
      emphasis: { tenure: 0.8, cowboy: 0.8, hasTenure: 0.5 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years, never used a pull request. Respect.`,
      item: {
        name: "Tenured Cowboy",
        remark: (c) =>
          `${c.profileStats.accountYears}y on GitHub, 0 PRs. Code review is optional where you come from.`,
        price: () => 13.5
      }
    },
    {
      id: "nocturnal",
      emphasis: { nocturnal: 1.2, hasLateNight: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.lateNightEvents} commits after 2AM. Sleep is a build artifact.`,
      item: {
        name: (c) => `${c.activityStats.lateNightEvents}x 2AM Deploy`,
        remark: () => "Sleep schedule: 404 Not Found",
        price: (c) => ns.utils.clamp(c.activityStats.lateNightEvents * 3.5, 6, 21)
      }
    },
    {
      id: "weekend-warrior",
      emphasis: { weekendWarrior: 1.1, hasWeekend: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.weekendEvents} weekend commits. Grass: untouched.`,
      item: {
        name: "Weekend Workaholic Combo",
        remark: () => "Commits on Saturday when the sun is out",
        price: () => 11.2
      }
    },
    {
      id: "issue-debt",
      emphasis: { issueDebt: 1.0, hasIssueDebt: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.totalOpenIssues} open issues, ${c.repoStats.abandonedCount} abandoned repos. A backlog is not a personality.`,
      item: {
        name: (c) => `${c.repoStats.totalOpenIssues}x Open Issue IOU`,
        remark: () => "Labeled 'good first issue' and left to rot",
        price: (c) => ns.utils.clamp(c.repoStats.totalOpenIssues * 0.16, 5.5, 24)
      }
    },
    {
      id: "bio-mystery",
      emphasis: { bioMystery: 1.2, repoVolume: 0.3 },
      min: 0.8,
      render: (c) =>
        `${c.profileStats.publicRepos} repos, no bio. Mysterious or just nothing to say?`,
      item: {
        name: "Missing Bio Surcharge",
        remark: () => "Too mysterious for one sentence about yourself",
        price: () => 4.2
      }
    },
    {
      id: "bio-essay",
      emphasis: { bioEssay: 1.1, bioMystery: -0.3 },
      min: 0.7,
      render: (c) =>
        `Bio is ${c.profileStats.bioLength} chars. That's a keynote, not a bio.`,
      item: {
        name: "LinkedIn Bio Essay Tax",
        remark: (c) => `${c.profileStats.bioLength} chars. Reads like a conference intro.`,
        price: () => 5.8
      }
    },
    {
      id: "follower-gap",
      emphasis: { socialGap: 1.0, hasFollowerGap: 0.9 },
      min: 0.6,
      render: (c) => {
        const { following, followers } = c.profileStats;
        const pct = following > 0 ? Math.round((followers / following) * 100) : 0;
        return `Following ${following}, ${followers} follow back (${pct}%). Unrequited follow energy.`;
      },
      item: {
        name: "Unrequited Follow Pack",
        remark: (c) =>
          `Following ${c.profileStats.following}, only ${c.profileStats.followers} follow back`,
        price: () => 6.95
      }
    },
    {
      id: "star-magnet",
      emphasis: { hasStarMagnet: 1.3, socialGap: 0.3 },
      min: 0.9,
      render: (c) =>
        `${ns.utils.formatCompactNumber(c.profileStats.followers)} followers. Every typo is public now.`,
      item: {
        name: "Reply-Guy Magnet Field",
        remark: (c) =>
          `${ns.utils.formatCompactNumber(c.profileStats.followers)} followers watching every typo`,
        price: () => 15.25
      }
    },
    {
      id: "test-repo",
      emphasis: { hasTestRepo: 1.0 },
      min: 0.9,
      render: (c) =>
        c.testRepo
          ? `Repos named '${ns.utils.truncateText(c.testRepo, 18)}'. The naming is the roast.`
          : "Repos named 'test123'. The naming is the roast.",
      item: {
        name: "Lazy Naming Fee",
        remark: (c) =>
          c.testRepo
            ? `'${ns.utils.truncateText(c.testRepo, 16)}' shipped with zero imagination`
            : "test123, untitled-saas-v4. The naming is the roast.",
        price: () => 7.75
      }
    },
    {
      id: "huge-repo",
      emphasis: { hasHugeRepo: 1.0 },
      min: 0.9,
      render: (c) =>
        c.repoStats.hugeRepo
          ? `'${ns.utils.truncateText(c.repoStats.hugeRepo.name, 16)}' weighs ${Math.round(c.repoStats.hugeRepo.size / 1024)}MB. Was that a video?`
          : "One repo is 90MB. Was that a video?",
      item: {
        name: "Committed Binary Freight",
        remark: (c) =>
          c.repoStats.hugeRepo
            ? `'${ns.utils.truncateText(c.repoStats.hugeRepo.name, 16)}' weighs ${Math.round(c.repoStats.hugeRepo.size / 1024)}MB`
            : "Committed a 90MB binary. Bold.",
        price: () => 13.45
      }
    },
    {
      id: "no-description",
      emphasis: { hasEmptyDesc: 1.0 },
      min: 0.9,
      render: (c) =>
        `${c.repoStats.emptyDescCount} repos shipped with zero description. Stealth mode or hiding?`,
      item: {
        name: "Description-Free Zone",
        remark: (c) =>
          `${c.repoStats.emptyDescCount} repos with no description at all`,
        price: () => 6.25
      }
    },
    {
      id: "tenure",
      emphasis: { tenure: 1.1, hasTenure: 0.9 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years on GitHub. You've outlived three JS frameworks.`,
      item: {
        name: "Legacy Code Elder",
        remark: (c) =>
          `${c.profileStats.accountYears}y on GitHub and still googling git rebase`,
        price: () => 8.5
      }
    },
    {
      id: "newbie",
      emphasis: { isNewbie: 1.2 },
      min: 0.9,
      render: (c) =>
        `Account is ${Math.round(c.profileStats.accountYears * 12)} months old. Welcome to the circus.`,
      item: {
        name: "New Account Tax",
        remark: (c) =>
          `${Math.round(c.profileStats.accountYears * 12)} months old and already this chaotic`,
        price: () => 5.5
      }
    },
    {
      id: "commit-spammer",
      emphasis: { commitSpam: 1.0, cowboy: 0.3 },
      min: 0.8,
      render: (c) =>
        `${c.activityStats.avgCommitsPerPush} commits per push. Did you mean to squash?`,
      item: {
        name: "Commit Spammer Pack",
        remark: (c) =>
          `${c.activityStats.avgCommitsPerPush} commits per push. Squash is a suggestion.`,
        price: () => 7.25
      }
    },
    {
      id: "hermit",
      emphasis: { hasNoEvents: 1.4 },
      min: 0.9,
      render: () => "No public events. Hermit mode: engaged.",
      item: {
        name: "Hibernation Dusting",
        remark: () => "Zero recent public events; private repo hermit",
        price: () => 6.5
      }
    },
    {
      id: "star-only",
      emphasis: { isLurker: 1.1, hasNoPushes: 0.5 },
      min: 0.7,
      render: (c) =>
        `${c.activityStats.watchEvents} stars given, ${c.activityStats.pushEvents} pushes. Professional browser.`,
      item: {
        name: "Star-Only Browsing",
        remark: () => "Starring repos instead of writing your own",
        price: () => 8.9
      }
    },
    {
      id: "no-language",
      emphasis: { hasNoLanguage: 1.2, repoVolume: 0.3 },
      min: 0.8,
      render: (c) =>
        `${c.repoStats.sampledRepos} repos with no detected language. README-driven development.`,
      item: {
        name: "README-Only Portfolio",
        remark: () => "No detectable primary language (README-driven development)",
        price: () => 11.11
      }
    },
    {
      id: "empty-account",
      emphasis: { hasNoRepos: 1.4, hasNoEvents: 0.8 },
      min: 0.9,
      render: () => "No repos, no events. Blink twice if you're okay.",
      item: {
        name: "Ghost Account",
        remark: () => "Zero public repos, zero events. A mystery.",
        price: () => 4.99
      }
    }
  ];

  function buildPersonalization(devData, profileStats, repoStats, activityStats) {
    const repos = devData.repos;
    const features = extractFeatures(profileStats, repoStats, activityStats, repos);
    const seed = ns.utils.hashString(profileStats.username.toLowerCase());
    const ranked = rankTemplates(features, seed);
    const staleRepo = findStaleRepo(repos);
    const testRepo = findTestRepo(repos);

    const ctx = { profileStats, repoStats, activityStats, staleRepo, testRepo, seed };

    const topTemplates = ranked.slice(0, 3);
    const candidates = topTemplates.map((template) => ({
      id: template.id,
      text: template.render(ctx)
    }));

    const signature = candidates[0]?.text || "Certified enigma. No data, no mercy.";

    const personalItems = topTemplates
      .slice(0, 2)
      .map((template) => buildPersonalItem(template, ctx))
      .filter(Boolean);

    return {
      signature,
      candidates,
      personalItems,
      features
    };
  }

  ns.analysis = Object.assign(ns.analysis || {}, {
    buildPersonalization,
    extractFeatures,
    rankTemplates
  });
})(window);