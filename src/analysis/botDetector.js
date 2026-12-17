(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function checkBot(activityStats, events) {
    const list = Array.isArray(events) ? events : [];
    const reasons = [];

    if (activityStats.avgCommitsPerPush > 5) {
      reasons.push("commit cadence is suspiciously uniform");
    }
    if (
      activityStats.totalEvents >= 10 &&
      activityStats.lateNightEvents >= activityStats.totalEvents * 0.8
    ) {
      reasons.push("all activity between midnight and 5AM");
    }
    if (activityStats.watchEvents >= 10 && activityStats.pushEvents === 0) {
      reasons.push("stars only, zero pushes");
    }
    if (
      activityStats.totalEvents >= 15 &&
      activityStats.prEvents === 0 &&
      activityStats.issueEvents === 0
    ) {
      reasons.push("zero PRs, zero issues, only pushes");
    }

    const pushSizes = list
      .filter((e) => e.type === "PushEvent")
      .map((e) => Number(e.payload?.size) || 1);
    if (pushSizes.length >= 5 && new Set(pushSizes).size === 1) {
      reasons.push("identical commit sizes across pushes");
    }

    const isBot = reasons.length >= 2;
    return {
      isBot,
      stampText: isBot ? "CUSTOMER APPEARS TO BE A BOT" : "HUMAN (PROBABLY)",
      reason: reasons[0] || null
    };
  }

  ns.analysis = Object.assign(ns.analysis || {}, { checkBot });
})(window);