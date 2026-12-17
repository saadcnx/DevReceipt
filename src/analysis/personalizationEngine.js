(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function extractFeatures(profileStats, repoStats, activityStats) {
    const totalEvents = Math.max(1, activityStats.totalEvents);
    const totalSocial = profileStats.followers + profileStats.following;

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
      bioMystery: profileStats.hasBio ? 0 : 1,
      noStars: repoStats.totalStars === 0 ? 1 : 0,
      hasBigStars: repoStats.totalStars >= 100 ? 1 : 0,
      noEvents: activityStats.totalEvents === 0 ? 1 : 0,
      hasLateNight: activityStats.lateNightEvents >= 2 ? 1 : 0,
      hasWeekend: activityStats.weekendEvents >= 3 ? 1 : 0,
      hasCowboy: activityStats.pushEvents >= 3 && activityStats.prEvents === 0 ? 1 : 0,
      hasIssueDebt: repoStats.totalOpenIssues >= 15 ? 1 : 0,
      hasForkHoard: repoStats.forkedRepos > repoStats.originalRepos && repoStats.sampledRepos > 2 ? 1 : 0,
      hasAbandoned: repoStats.abandonedCount >= 3 ? 1 : 0,
      hasPolyglot: repoStats.languageCount >= 6 ? 1 : 0,
      hasFollowerGap: profileStats.following > profileStats.followers * 2 && profileStats.following > 15 ? 1 : 0,
      hasBioEssay: profileStats.bioLength > 95 ? 1 : 0,
      hasTenure: profileStats.accountYears >= 8 ? 1 : 0
    };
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

  const TEMPLATES = [
    {
      id: "star-drought",
      emphasis: { noStars: 0.9, repoVolume: 0.9 },
      min: 0.7,
      render: (c) =>
        `${c.profileStats.publicRepos} public repos, zero stars. The market has spoken.`,
      item: {
        name: "Zero-Star Portfolio",
        remark: (c) => `${c.profileStats.publicRepos} repos, 0 stars. Shipped with love, received with silence.`,
        price: () => 7.2
      }
    },
    {
      id: "star-power",
      emphasis: { hasBigStars: 1.3, starPower: 0.6 },
      min: 0.8,
      render: (c) =>
        `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars. People actually read your code. Terrifying.`,
      item: {
        name: "Star Power Carry",
        remark: (c) => `${ns.utils.formatCompactNumber(c.repoStats.totalStars)} stars doing the heavy lifting on your resume`,
        price: () => 14.5
      }
    },
    {
      id: "nocturnal",
      emphasis: { nocturnal: 1.2, hasLateNight: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.lateNightEvents} pushes after midnight. Sleep is a build artifact.`,
      item: {
        name: (c) => `${c.activityStats.lateNightEvents}x 2AM Deploy`,
        remark: () => "Sleep schedule: 404 Not Found",
        price: (c) => ns.utils.clamp(c.activityStats.lateNightEvents * 3.5, 6, 21)
      }
    },
    {
      id: "cowboy",
      emphasis: { cowboy: 1.1, hasCowboy: 0.9 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.pushEvents} pushes, ${c.activityStats.prEvents} pull requests. You've never met a code review.`,
      item: {
        name: "Direct-to-Main Pass",
        remark: (c) => `${c.activityStats.pushEvents} pushes, ${c.activityStats.prEvents} PRs. Pure yolo deployment.`,
        price: () => 10.5
      }
    },
    {
      id: "issue-debt",
      emphasis: { issueDebt: 1.1, hasIssueDebt: 0.9 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.totalOpenIssues} open issues. A backlog is not a personality.`,
      item: {
        name: (c) => `${c.repoStats.totalOpenIssues}x Open Issue IOU`,
        remark: () => "Labeled 'good first issue' and left to rot",
        price: (c) => ns.utils.clamp(c.repoStats.totalOpenIssues * 0.16, 5.5, 24)
      }
    },
    {
      id: "fork-hoard",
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
      emphasis: { abandonment: 1.2, hasAbandoned: 0.9 },
      min: 0.6,
      render: (c) =>
        c.staleRepo
          ? `'${c.staleRepo.name}' is ${c.staleRepo.days} days stale. The domain auto-renews soon.`
          : `${c.repoStats.abandonedCount} repos untouched for 6+ months.`,
      item: {
        name: "Unfinished Side Projects",
        remark: (c) =>
          c.staleRepo
            ? `'${c.staleRepo.name}' untouched for ${c.staleRepo.days} days`
            : `${c.repoStats.abandonedCount} repos parked indefinitely`,
        price: (c) => ns.utils.clamp(c.repoStats.abandonedCount * 2.15, 5.5, 28)
      }
    },
    {
      id: "polyglot",
      emphasis: { languageSpread: 1.1, hasPolyglot: 0.9 },
      min: 0.6,
      render: (c) =>
        `${c.repoStats.languageCount} languages. None for longer than a fortnight.`,
      item: {
        name: (c) => `${c.repoStats.languageCount}x Shiny Object`,
        remark: () => "Refuses to commit to one stack for 6 months",
        price: () => 12.6
      }
    },
    {
      id: "follower-gap",
      emphasis: { socialGap: 1.0, hasFollowerGap: 0.9 },
      min: 0.6,
      render: (c) => {
        const { following, followers } = c.profileStats;
        const pct = following > 0 ? Math.round((followers / following) * 100) : 0;
        return `Following ${following}, ${followers} follow back (${pct}%).`;
      },
      item: {
        name: "Unrequited Follow Pack",
        remark: (c) => `Following ${c.profileStats.following}, only ${c.profileStats.followers} follow back`,
        price: () => 6.95
      }
    },
    {
      id: "bio-mystery",
      emphasis: { bioMystery: 1.2 },
      min: 0.8,
      render: () => "No bio. Mysterious — or just nothing to say?",
      item: {
        name: "Missing Bio Surcharge",
        remark: () => "Too mysterious for one sentence about yourself",
        price: () => 4.2
      }
    },
    {
      id: "bio-essay",
      emphasis: { hasBioEssay: 1.1, bioMystery: -0.3 },
      min: 0.7,
      render: (c) =>
        `Bio is ${c.profileStats.bioLength} characters. That's a conference talk, not a bio.`,
      item: {
        name: "LinkedIn Bio Essay Tax",
        remark: (c) => `${c.profileStats.bioLength} chars. Reads like a keynote intro.`,
        price: () => 5.8
      }
    },
    {
      id: "weekend-warrior",
      emphasis: { weekendWarrior: 1.1, hasWeekend: 0.8 },
      min: 0.6,
      render: (c) =>
        `${c.activityStats.weekendEvents} weekend events. Normal humans touch grass on Saturday.`,
      item: {
        name: "Weekend Workaholic Combo",
        remark: () => "Commits on Saturday when the sun is out",
        price: () => 11.2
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
        remark: (c) => `${c.profileStats.accountYears}y on GitHub and still googling git rebase`,
        price: () => 8.5
      }
    },
    {
      id: "no-events",
      emphasis: { noEvents: 1.4 },
      min: 0.9,
      render: () => "No public activity. Either a hermit or a lurker.",
      item: {
        name: "Hibernation Dusting",
        remark: () => "Zero recent public events; private repo hermit",
        price: () => 6.5
      }
    }
  ];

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

  function buildPersonalization(devData, profileStats, repoStats, activityStats) {
    const features = extractFeatures(profileStats, repoStats, activityStats);
    const seed = ns.utils.hashString(profileStats.username.toLowerCase());
    const ranked = rankTemplates(features, seed);
    const staleRepo = findStaleRepo(devData.repos);

    const ctx = { profileStats, repoStats, activityStats, staleRepo, seed };

    const candidates = ranked.slice(0, 3).map((template) => ({
      id: template.id,
      text: template.render(ctx)
    }));

    const signature = candidates[0]?.text || "Certified enigma. No data, no mercy.";

    const personalItems = ranked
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