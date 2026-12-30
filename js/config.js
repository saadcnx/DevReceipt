export const API_BASE = "https://api.github.com";
export const REPOS_PER_PAGE = 100;
export const USERNAME_PATTERN = /^[a-z\d][a-z\d-]{0,38}$/i;
export const MS_PER_DAY = 86_400_000;
export const DAYS_PER_YEAR = 365.25;

export const THRESHOLDS = {
  fewRepos: 5,
  manyRepos: 50,
  fewStars: 10,
  manyStars: 1000,
  fewFollowers: 10,
  manyFollowers: 1000,
  minFollowing: 20,
  followingRatio: 3,
  activeDays: 1,
  idleDays: 90,
  deadDays: 365,
  veteranYears: 10,
};

// Checked top to bottom, so keep the highest minimum first
export const VERDICTS = [
  { min: 25, label: "TOTAL DISASTER" },
  { min: 12, label: "NEEDS A PATCH" },
  { min: 0.01, label: "MOSTLY HARMLESS" },
  { min: 0, label: "SUS. TOO CLEAN" },
];

export const LANGUAGE_ROASTS = {
  JavaScript: "JavaScript. [object Object] energy.",
  TypeScript: "TypeScript. You need a compiler to trust yourself.",
  Python: "Python. Whitespace is your love language.",
  Java: "Java. AbstractRoastReceiptFactoryBean.",
  HTML: "HTML. Bold of GitHub to call that a language.",
  CSS: "CSS. Still centering that div?",
  PHP: "PHP. Brave of you to leave this public.",
  "C++": "C++. Segfaults build character.",
  Rust: "Rust. We know. You'll tell us anyway.",
  Go: "Go. if err != nil { cry() }",
};