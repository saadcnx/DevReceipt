(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function getDemoProfile(username = "demo-dev") {
    const now = new Date();
    const sixYearsAgo = new Date(now.getFullYear() - 6, 3, 14).toISOString();

    const hoursAgoIso = (hoursAgo, hourOverride = null) => {
      const d = new Date(now.getTime() - hoursAgo * 3600 * 1000);
      if (hourOverride !== null) d.setHours(hourOverride, 17, 0, 0);
      return d.toISOString();
    };

    return {
      isDemo: true,
      profile: {
        login: username,
        name: "Alex 'Works Local' Mercer",
        bio: "",
        company: "@infinite-refactor",
        location: "Localhost",
        hireable: true,
        public_repos: 47,
        public_gists: 14,
        followers: 23,
        following: 184,
        created_at: sixYearsAgo
      },
      repos: [
        {
          name: "untitled-saas-v4",
          language: "TypeScript",
          stargazers_count: 18,
          forks_count: 2,
          open_issues_count: 19,
          size: 14200,
          fork: false,
          archived: false,
          description: "Final final rewrite of my productivity app",
          pushed_at: hoursAgoIso(12)
        },
        {
          name: "todo-app-rust",
          language: "Rust",
          stargazers_count: 4,
          forks_count: 0,
          open_issues_count: 1,
          size: 4800,
          fork: false,
          archived: false,
          description: "",
          pushed_at: hoursAgoIso(24 * 420)
        },
        {
          name: "test123",
          language: "JavaScript",
          stargazers_count: 0,
          forks_count: 0,
          open_issues_count: 0,
          size: 92000,
          fork: false,
          archived: false,
          description: null,
          pushed_at: hoursAgoIso(24 * 250)
        },
        {
          name: "dotfiles-stolen",
          language: "Shell",
          stargazers_count: 1,
          forks_count: 0,
          open_issues_count: 0,
          size: 310,
          fork: true,
          archived: false,
          description: "My vim config I never remember",
          pushed_at: hoursAgoIso(24 * 60)
        },
        {
          name: "legacy-blog-2021",
          language: "JavaScript",
          stargazers_count: 2,
          forks_count: 0,
          open_issues_count: 34,
          size: 8400,
          fork: false,
          archived: true,
          description: "Switching to Astro next week",
          pushed_at: hoursAgoIso(24 * 900)
        }
      ],
      events: [
        {
          type: "PushEvent",
          created_at: hoursAgoIso(8, 2),
          payload: { size: 4 }
        },
        {
          type: "PushEvent",
          created_at: hoursAgoIso(32, 3),
          payload: { size: 1 }
        },
        {
          type: "PushEvent",
          created_at: hoursAgoIso(72, 1),
          payload: { size: 2 }
        },
        {
          type: "PullRequestEvent",
          created_at: hoursAgoIso(96, 16),
          payload: {}
        },
        {
          type: "IssuesEvent",
          created_at: hoursAgoIso(120, 14),
          payload: {}
        }
      ]
    };
  }

  ns.data = Object.assign(ns.data || {}, { getDemoProfile });
})(window);