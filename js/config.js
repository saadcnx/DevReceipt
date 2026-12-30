export const API_BASE = "https://api.github.com";
export const REPOS_PER_PAGE = 100;
export const USERNAME_PATTERN = /^[a-z\d][a-z\d-]{0,38}$/i;
export const JUNK_REPO_PATTERN = /(^|[-_.])(test|demo|hello|final|temp|untitled)([-_.\d]|$)/i;
export const MS_PER_DAY = 86_400_000;
export const DAYS_PER_YEAR = 365.25;
export const MILD_RATE = 0.4;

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
  undocumentedShare: 0.5,
};

// Checked top to bottom, so keep the highest minimum first
export const VERDICTS = [
  { min: 28, label: "SPAGHETTI CHEF" },
  { min: 18, label: "THIS IS FINE" },
  { min: 0.01, label: "WORKS ON MY MACHINE" },
  { min: 0, label: "SUS. TOO CLEAN" },
];

export const LCD_MESSAGES = {
  idle: "FEED ME A USERNAME... I AM HUNGRY FOR BAD COMMITS",
  loading: "READING YOUR CODE... OH NO... OH NO NO NO",
  error: "PAPER JAM! HAVE YOU TRIED TURNING IT OFF AND ON AGAIN?",
};

export const LANGUAGE_ROASTS = {
  JavaScript: "JavaScript, where [] + [] is an empty string and everyone acts normal.",
  TypeScript: "TypeScript. Adds types, then types everything as 'any'.",
  Python: "Python. One stray space away from total collapse.",
  Java: "Java. 3 billion devices run it. None of them asked to.",
  HTML: "HTML on top. 'I'm a programmer' is doing heavy lifting here.",
  CSS: "CSS. You have googled 'how to center a div'. Recently.",
  PHP: "PHP. Reports of its death were greatly exaggerated. Sadly for you.",
  C: "C. Segmentation fault (core dumped). So was your social life.",
  "C++": "C++. You didn't shoot yourself in the foot. You took the whole leg.",
  Rust: "Rust. How do we know? Don't worry, you'll tell us.",
  Go: "Go. Half your code is 'if err != nil'.",
  Shell: "Shell. One wrong 'rm -rf' away from a career change.",
};