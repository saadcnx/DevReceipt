export function analyzeActivity(events) {
  const list = Array.isArray(events) ? events : [];

  let pushEvents = 0;
  let prEvents = 0;
  let issueEvents = 0;
  let watchEvents = 0;
  let lateNightEvents = 0;
  let weekendEvents = 0;
  let totalPushCommits = 0;

  for (const event of list) {
    if (event.type === "PushEvent") {
      pushEvents += 1;
      totalPushCommits += Number(event.payload?.size) || 1;
    } else if (event.type === "PullRequestEvent") {
      prEvents += 1;
    } else if (event.type === "IssuesEvent" || event.type === "IssueCommentEvent") {
      issueEvents += 1;
    } else if (event.type === "WatchEvent") {
      watchEvents += 1;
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
    lateNightEvents,
    weekendEvents,
    avgCommitsPerPush: pushEvents > 0 ? Number((totalPushCommits / pushEvents).toFixed(1)) : 0
  };
}