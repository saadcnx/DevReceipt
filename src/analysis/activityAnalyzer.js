(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function analyzeActivity(events) {
    const list = Array.isArray(events) ? events : [];

    let pushEvents = 0;
    let prEvents = 0;
    let issueEvents = 0;
    let watchEvents = 0;
    let deleteEvents = 0;
    let lateNightEvents = 0;
    let weekendEvents = 0;
    let totalPushCommits = 0;

    for (const event of list) {
      if (event.type === "PushEvent") {
        pushEvents += 1;
        const commitCount =
          Number(event.payload?.size) ||
          Number(event.payload?.distinct_size) ||
          (Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0) ||
          1;
        totalPushCommits += commitCount;
      } else if (event.type === "PullRequestEvent" || event.type === "PullRequestReviewEvent") {
        prEvents += 1;
      } else if (event.type === "IssuesEvent" || event.type === "IssueCommentEvent") {
        issueEvents += 1;
      } else if (event.type === "WatchEvent") {
        watchEvents += 1;
      } else if (event.type === "DeleteEvent") {
        deleteEvents += 1;
      }

      if (event.created_at) {
        const dt = new Date(event.created_at);
        const hour = dt.getHours();
        const day = dt.getDay();

        if (hour >= 0 && hour < 5) {
          lateNightEvents += 1;
        }
        if (day === 0 || day === 6) {
          weekendEvents += 1;
        }
      }
    }

    return {
      totalEvents: list.length,
      pushEvents,
      prEvents,
      issueEvents,
      watchEvents,
      deleteEvents,
      lateNightEvents,
      weekendEvents,
      avgCommitsPerPush: pushEvents > 0 ? Number((totalPushCommits / pushEvents).toFixed(1)) : 0
    };
  }

  ns.analysis = Object.assign(ns.analysis || {}, { analyzeActivity });
})(window);