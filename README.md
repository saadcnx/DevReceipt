# 🧾 DevReceipt

**How cooked is your GitHub?** Real stats in. Itemized emotional damage out.

DevReceipt is a small web app that turns any public GitHub profile into a roast, printed as a shop receipt by the **SHAME-O-MATIC 3000**. Type a username, get charged for your coding sins, and download the receipt as a PNG.

## ✨ Features

- **Itemized roasts** based on repos, stars, followers, following, top language, last push, account age, forks, archived repos, repo names, missing descriptions and bio
- **Damage report** with avatar, damage meter, verdict and your priciest offence
- **Animated receipt printer** with a blinking face, scrolling LCD and print animation
- **PNG download** of your receipt, drawn on an HTML canvas
- **One-click examples**: `torvalds`, `gaearon`, `octocat`
- **Responsive layout** with reduced-motion support
- **No frameworks, no build step**: plain HTML, CSS and JavaScript (ES modules)

## 💸 How the damage works

Each rule that fires adds a fee to your bill. Harsh roasts charge the full fee, milder ones charge 40% of it. The maximum possible damage is **$40.37**.

| Total damage | Verdict |
|---|---|
| $28.00 and above | SPAGHETTI CHEF |
| $18.00 and above | THIS IS FINE |
| $0.01 and above | WORKS ON MY MACHINE |
| $0.00 | SUS. TOO CLEAN |

## 🚀 Run locally

The app uses ES modules, so it needs a local server. Opening `index.html` directly will not work.

```bash
git clone https://github.com/<your-username>/DevReceipt.git
cd DevReceipt
python -m http.server 8000
```

Then open <http://localhost:8000>.

## 📁 Project structure

```
DevReceipt/
├── index.html
├── css/                    # Styles, printer, receipt and animations
└── js/
    ├── main.js             # Entry point and event handling
    ├── api.js              # GitHub API requests
    ├── roast-engine.js     # Stats, roast rules and fees
    ├── receipt-builder.js  # Builds the receipt rows
    ├── profile-panel.js    # Damage report panel
    ├── dom.js              # DOM rendering
    ├── download.js         # PNG export
    └── config.js           # Thresholds, verdicts and messages
```

## ⚠️ Good to know

- Data comes from the public GitHub REST API without a token, so GitHub limits how many requests you can make (about 60 per hour per IP, and each receipt uses 2).
- For users with more than 100 public repos, some stats use only the 100 most recently pushed ones. These are marked with `*`.

## 🛠️ How it was built

- **[Claude](https://claude.ai)** (free plan): the app was built by chatting with Claude. [See the chat](https://claude.ai/share/f1f018f0-8893-4b05-95c3-f3f5eb68add1).
- **[ZeroCommit](https://zerocommit.dev)**: a browser-based workspace used to help build the app, for staging code changes and pushing them to GitHub.

---

*No refunds. Thanks for committing.* 🧾