(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});
  ns.config = Object.assign(ns.config || {}, {
    GITHUB_API_BASE: "https://api.github.com",
    REQUEST_TIMEOUT_MS: 10000,
    MAX_REPOS_PER_PAGE: 100,
    MAX_EVENTS_PER_PAGE: 30,
    TECH_DEBT_TAX_RATE: 0.0825,
    CURRENCY_SYMBOL: "$",
    SAMPLE_USERNAMES: ["torvalds", "gaearon", "sindresorhus", "demo"],
    STORE_LOCATIONS: [
      {
        name: "DEV-MART #404",
        address: "127.0.0.1 LOCALHOST BLVD",
        cityLine: "STACK OVERFLOW, CA 94043",
        phone: "(800) 555-NULL"
      },
      {
        name: "GIT & SAVE SUPERSTORE",
        address: "8080 PRODUCTION AVE",
        cityLine: "FORCE PUSH, NY 10001",
        phone: "(888) 404-DEBT"
      },
      {
        name: "TRADER MERGE CONFLICT",
        address: "3000 PORT WAY, SUITE B",
        cityLine: "LOCALENV, WA 98109",
        phone: "(877) 500-OOPS"
      }
    ]
  });
})(window);