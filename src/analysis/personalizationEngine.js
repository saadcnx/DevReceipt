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
      tag: template.tag || template.id,
      name: itemName,
      remark: itemRemark,
      amount: ns.utils.roundCents(ns.utils.clamp(rawPrice, 4.5, 19.5))
    };
  }

  const TEMPLATES = [
    {
      id: "polyglot",
      tag: "polyglot",
      emphasis: { languageSpread: 1.1, hasPolyglot: 0.9 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.languageCount} languages on the profile. Not one of them stuck past a weekend.`,
      item: {
        name: (c) => `${c.repoStats.languageCount}x Stack Hopper`,
        remark: (c) =>
          `Tried ${c.repoStats.languageCount} languages, finished projects in zero of them`,
        price: (c) => ns.utils.clamp(4 + c.repoStats.languageCount * 1.1, 8.0, 16.5)
      }
    },
    {
      id: "star-drought",
      tag: "zero-star",
      emphasis: { noStars: 1.0, repoVolume: 0.7, starPower: -0.5, hasHugeStars: -1.0 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.publicRepos} public repos and not a single star. Even pity-stars are missing.`,
      item: {
        name: (c) => `${c.profileStats.publicRepos}x Unstarred Repos`,
        remark: () => "Shipped to the void and the void didn't even leave a like",
        price: (c) => ns.utils.clamp(c.profileStats.publicRepos * 0.3, 6.5, 16.0)
      }
    },
    {
      id: "star-power",
      tag: "star-power",
      emphasis: { hasBigStars: 1.3, starPower: 0.6 },
      min: 0.8,
      render: (c) =>
        c.repoStats.topStarredRepo
          ? `One repo ('${ns.utils.truncateText(c.repoStats.topStarredRepo.name, 16)}') is carrying the whole profile.`
          : `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars doing all the work here.`,
      item: {
        name: "Star Power Carry",
        remark: (c) =>
          c.repoStats.topStarredRepo
            ? `${ns.utils.formatCompactNumber(c.repoStats.topStarredRepo.stars)} stars on '${ns.utils.truncateText(c.repoStats.topStarredRepo.name, 16)}' paying your rent`
            : `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars covering for the other repos`,
        price: (c) => ns.utils.clamp(12 + Math.log10(c.repoStats.totalStars + 1) * 4, 14, 34)
      }
    },
    {
      id: "veteran-zero",
      tag: "zero-star",
      emphasis: { tenure: 0.8, noStars: 0.8, repoVolume: 0.5, starPower: -0.8 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years on GitHub, ${c.profileStats.publicRepos} repos, 0 stars. At least the commitment is real.`,
      item: {
        name: "Veteran Zero-Star",
        remark: (c) =>
          `${c.profileStats.accountYears}y, ${c.profileStats.publicRepos} repos, 0 stars. Consistent if nothing else`,
        price: () => 9.9
      }
    },
    {
      id: "fork-hoarder",
      tag: "fork-hoard",
      emphasis: { forkHoard: 1.2, hasForkHoard: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.forkedRepos} forks vs ${c.repoStats.originalRepos} originals. Half the profile belongs to other people.`,
      item: {
        name: (c) => `${c.repoStats.forkedRepos}x Fork Graveyard`,
        remark: () => "Forked 'to read later' and never clicked back",
        price: (c) => ns.utils.clamp(4 + c.repoStats.forkedRepos * 0.85, 6.0, 15.5)
      }
    },
    {
      id: "abandoned",
      tag: "abandoned",
      emphasis: { abandonment: 1.2, hasAbandoned: 0.9, staleness: 0.5 },
      min: 0.6,
      render: (c) =>
        c.staleRepo
          ? `'${ns.utils.truncateText(c.staleRepo.name, 16)}' hasn't been touched in ${c.staleRepo.days} days. The domain auto-renews anyway.`
          : `${c.repoStats.abandonedCount} repos sitting untouched for over half a year.`,
      item: {
        name: (c) => `${c.repoStats.abandonedCount}x Unfinished Side Projects`,
        remark: (c) =>
          c.staleRepo
            ? `'${ns.utils.truncateText(c.staleRepo.name, 15)}' last pushed ${c.staleRepo.days} days ago`
            : `${c.repoStats.abandonedCount} repos left on read for 6+ months`,
        price: (c) => ns.utils.clamp(4.5 + c.repoStats.abandonedCount * 1.25, 6.5, 18.5)
      }
    },
    {
      id: "cowboy",
      tag: "cowboy",
      emphasis: { cowboy: 1.0, hasCowboy: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.pushEvents} pushes, ${c.activityStats.prEvents} pull requests. Code review is optional where you work.`,
      item: {
        name: "Direct-to-Main Pass",
        remark: (c) =>
          `${c.activityStats.pushEvents} pushes straight to main, 0 PRs, 0 regrets`,
        price: () => 10.5
      }
    },
    {
      id: "veteran-cowboy",
      tag: "cowboy",
      emphasis: { tenure: 0.8, cowboy: 0.8, hasTenure: 0.5 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years on GitHub and still allergic to pull requests.`,
      item: {
        name: "Tenured Cowboy Pass",
        remark: (c) =>
          `${c.profileStats.accountYears}y in, still pushing straight to main like it's 2012`,
        price: () => 13.5
      }
    },
    {
      id: "nocturnal",
      tag: "nocturnal",
      emphasis: { nocturnal: 1.2, hasLateNight: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.lateNightEvents} commits between midnight and 5AM. That's not a schedule, that's a hostage situation.`,
      item: {
        name: (c) => `${c.activityStats.lateNightEvents}x 2AM Commits`,
        remark: () => "Pushed at 2AM and wrote 'quick fix' in the message",
        price: (c) => ns.utils.clamp(5 + c.activityStats.lateNightEvents * 1.35, 6.0, 18.5)
      }
    },
    {
      id: "weekend-warrior",
      tag: "weekend",
      emphasis: { weekendWarrior: 1.1, hasWeekend: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.weekendEvents} weekend events. Grass has not been touched.`,
      item: {
        name: "Weekend Commit Streak",
        remark: () => "Saturday night spent fixing a CI pipeline instead of going out",
        price: () => 11.2
      }
    },
    {
      id: "issue-debt",
      tag: "issue-debt",
      emphasis: { issueDebt: 1.0, hasIssueDebt: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.totalOpenIssues} open issues. Most of them are bug reports you filed against yourself.`,
      item: {
        name: (c) => `${c.repoStats.totalOpenIssues}x Open Issue IOU`,
        remark: () => "Half of these are TODO notes you turned into GitHub issues",
        price: (c) => ns.utils.clamp(5 + c.repoStats.totalOpenIssues * 0.14, 6.0, 18.0)
      }
    },
    {
      id: "bio-mystery",
      tag: "bio-mystery",
      emphasis: { bioMystery: 1.2, repoVolume: 0.3 },
      min: 0.8,
      render: () =>
        "No bio. Either classified information or you just never got around to it.",
      item: {
        name: "Missing Bio",
        remark: () => "One blank line where a personality should be",
        price: () => 4.2
      }
    },
    {
      id: "bio-essay",
      tag: "bio-essay",
      emphasis: { bioEssay: 1.1, bioMystery: -0.3 },
      min: 0.7,
      render: (c) =>
        `Bio is ${c.profileStats.bioLength} characters. That's an about page, not a bio.`,
      item: {
        name: "Conference Bio Paragraph",
        remark: (c) => `${c.profileStats.bioLength} chars long and not a single funny line`,
        price: () => 5.8
      }
    },
    {
      id: "follower-gap",
      tag: "follower-gap",
      emphasis: { socialGap: 1.0, hasFollowerGap: 0.9 },
      min: 0.6,
      render: (c) => {
        const { following, followers } = c.profileStats;
        return `Following ${following} accounts, followed back by ${followers}. The ratio is rough.`;
      },
      item: {
        name: "Unrequited Follow Pack",
        remark: (c) =>
          `Following ${c.profileStats.following}, followed by ${c.profileStats.followers}`,
        price: () => 6.95
      }
    },
    {
      id: "star-magnet",
      tag: "star-magnet",
      emphasis: { hasStarMagnet: 1.3, socialGap: 0.3 },
      min: 0.9,
      render: (c) =>
        `${ns.utils.formatCompactNumber(c.profileStats.followers)} followers waiting to quote-tweet your next typo.`,
      item: {
        name: "Public Typo Watch",
        remark: (c) =>
          `${ns.utils.formatCompactNumber(c.profileStats.followers)} followers ready to screenshot every mistake`,
        price: () => 15.25
      }
    },
    {
      id: "test-repo",
      tag: "lazy-docs",
      emphasis: { hasTestRepo: 1.0 },
      min: 0.9,
      render: (c) =>
        c.testRepo
          ? `A public repo named '${ns.utils.truncateText(c.testRepo, 18)}'. No shame.`
          : "A public repo named 'test123'. No shame.",
      item: {
        name: "Lazy Repo Naming",
        remark: (c) =>
          c.testRepo
            ? `'${ns.utils.truncateText(c.testRepo, 16)}' is public with a straight face`
            : "test123 and untitled-saas-v4, both public with a straight face",
        price: () => 7.75
      }
    },
    {
      id: "huge-repo",
      tag: "huge-repo",
      emphasis: { hasHugeRepo: 1.0 },
      min: 0.9,
      render: (c) =>
        c.repoStats.hugeRepo
          ? `'${ns.utils.truncateText(c.repoStats.hugeRepo.name, 16)}' is ${Math.round(c.repoStats.hugeRepo.size / 1024)}MB. Did you commit a movie?`
          : "One repo is over 50MB. Did you commit a movie?",
      item: {
        name: "Committed Binary Blob",
        remark: (c) =>
          c.repoStats.hugeRepo
            ? `'${ns.utils.truncateText(c.repoStats.hugeRepo.name, 16)}' is ${Math.round(c.repoStats.hugeRepo.size / 1024)}MB of mystery files`
            : "Committed a massive binary and pushed it to main",
        price: () => 13.45
      }
    },
    {
      id: "no-description",
      tag: "lazy-docs",
      emphasis: { hasEmptyDesc: 1.0 },
      min: 0.9,
      render: (c) =>
        `${c.repoStats.emptyDescCount} repos with no description. Nobody knows what they do, including you.`,
      item: {
        name: "Description-Free Zone",
        remark: (c) =>
          `${c.repoStats.emptyDescCount} repos shipped with an empty description`,
        price: () => 6.25
      }
    },
    {
      id: "tenure",
      tag: "tenure",
      emphasis: { tenure: 1.1, hasTenure: 0.9 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.accountYears} years on GitHub and still Googling how to undo a commit.`,
      item: {
        name: "Legacy Account Tax",
        remark: (c) =>
          `${c.profileStats.accountYears}y on GitHub and still searching 'git reset hard'`,
        price: () => 8.5
      }
    },
    {
      id: "newbie",
      tag: "newbie",
      emphasis: { isNewbie: 1.2 },
      min: 0.9,
      render: (c) =>
        `Account is ${Math.max(1, Math.round(c.profileStats.accountYears * 12))} months old and already pushing to main.`,
      item: {
        name: "Fresh Account Tax",
        remark: (c) =>
          `${Math.max(1, Math.round(c.profileStats.accountYears * 12))} months in and already breaking things`,
        price: () => 5.5
      }
    },
    {
      id: "commit-spammer",
      tag: "commit-spam",
      emphasis: { commitSpam: 1.0, cowboy: 0.3 },
      min: 0.8,
      render: (c) =>
        `${c.activityStats.avgCommitsPerPush} commits per push. Did the squash button hurt you?`,
      item: {
        name: "Commit History Spam",
        remark: (c) =>
          `${c.activityStats.avgCommitsPerPush} commits per push: 'fix', 'fix2', 'please work'`,
        price: () => 7.25
      }
    },
    {
      id: "hermit",
      tag: "hermit",
      emphasis: { hasNoEvents: 1.4 },
      min: 0.9,
      render: () => "Zero public events. Either private repos or total hibernation.",
      item: {
        name: "Public Hibernation",
        remark: () => "Zero recent public events. All work hidden behind private repos",
        price: () => 6.5
      }
    },
    {
      id: "star-only",
      tag: "star-only",
      emphasis: { isLurker: 1.1, hasNoPushes: 0.5 },
      min: 0.7,
      render: (c) =>
        `${c.activityStats.watchEvents} stars given, ${c.activityStats.pushEvents} pushes. More browser than builder.`,
      item: {
        name: "Star-Only Browsing",
        remark: () => "More stars given than commits pushed this month",
        price: () => 8.9
      }
    },
    {
      id: "no-language",
      tag: "no-language",
      emphasis: { hasNoLanguage: 1.2, repoVolume: 0.3 },
      min: 0.8,
      render: (c) =>
        `${c.repoStats.sampledRepos} repos and zero detected languages. All README, no code.`,
      item: {
        name: "Markdown Warrior",
        remark: () => "No detected language. All README, zero runnable code",
        price: () => 11.11
      }
    },
    {
      id: "empty-account",
      tag: "no-repos",
      emphasis: { hasNoRepos: 1.4, hasNoEvents: 0.8 },
      min: 0.9,
      render: () => "No repos, no events. Blink twice if this account is okay.",
      item: {
        name: "Empty Profile",
        remark: () => "Zero public repos, zero events. Either stealth or abandoned",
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

    const signature = candidates[0]?.text || "No public signal to roast. Impressive in itself.";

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