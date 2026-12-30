export const CONFIG = Object.freeze({
  GITHUB_API_BASE: "https://api.github.com",
  REPOS_PER_PAGE: 100,
  USERNAME_REGEX: /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i,
  LOADING_MESSAGES: [
    "Fetching public profile...",
    "Counting unmerged side projects...",
    "Auditing commit excuses...",
    "Setting paper slip..."
  ],
  CANVAS: {
    WIDTH: 460,
    PADDING_X: 28,
    PADDING_Y: 30,
    LINE_HEIGHT: 20,
    BG_COLOR: "#fdfdfb",
    INK_COLOR: "#111111",
    MUTED_COLOR: "#555555",
    FONT_FAMILY: '"Courier New", Courier, monospace'
  }
});
