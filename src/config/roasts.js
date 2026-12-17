(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});
  ns.config = Object.assign(ns.config || {}, {
    LANGUAGE_ROASTS: {
      JavaScript: {
        item: "1x node_modules Bag (Heavy)",
        remark: "Contains 42,000 dependencies to center a div",
        price: 19.99
      },
      TypeScript: {
        item: "1x 'as any' Escape Hatch",
        remark: "Types strict until Friday 4:55 PM",
        price: 16.50
      },
      Python: {
        item: "1x Virtualenv Soup Mix",
        remark: "Works on my machine (3 conflicting Pythons)",
        price: 14.25
      },
      Rust: {
        item: "1x Borrow Checker Therapy",
        remark: "Spent 4 hours fighting lifetimes for a CLI tool",
        price: 27.00
      },
      Go: {
        item: "50x 'if err != nil' Packets",
        remark: "Zero magic, 80% boilerplate by weight",
        price: 12.80
      },
      Java: {
        item: "1x AbstractSingletonFactory",
        remark: "Needs 4GB RAM just to print Hello World",
        price: 22.40
      },
      "C++": {
        item: "1x Raw Pointer Roulette",
        remark: "Segfault sold separately, no refunds",
        price: 24.99
      },
      C: {
        item: "1x Manual Memory Hazard",
        remark: "Buffer overflow waiting for a rainy day",
        price: 18.75
      },
      PHP: {
        item: "1x Legacy Spaghetti Tin",
        remark: "Quietly runs 70% of the web while mocked",
        price: 9.99
      },
      Ruby: {
        item: "1x Rails Magic Wand",
        remark: "Nobody knows where the method is defined",
        price: 15.00
      },
      CSS: {
        item: "1x '!important' Duct Tape",
        remark: "Z-index currently set to 9999999",
        price: 8.50
      },
      HTML: {
        item: "1x Div-Inside-Div Combo",
        remark: "Accessibility audit politely declined",
        price: 6.25
      },
      Shell: {
        item: "1x Unquoted Bash Spell",
        remark: "One missing space away from wiping /",
        price: 13.37
      }
    },
    CASHIER_NAMES: [
      "LINUS_BOT",
      "REGEX_RITA",
      "CLIPPY_JR",
      "NULL_PTR_PAT",
      "MERGE_MIKE",
      "DOCKER_DAVE"
    ],
    PAYMENT_METHODS: [
      "CAFFEINE CARD **** 4040",
      "IMPOSTER SYNDROME POINTS",
      "VC BURN RATE DEBIT",
      "STACK OVERFLOW COPY-PASTE",
      "UNPAID OVERTIME CREDIT"
    ],
    CLOSING_REMARKS: [
      "NO REFUNDS ON MERGED PRs WITHOUT TESTS.",
      "THANK YOU FOR PUSHING STRAIGHT TO MAIN.",
      "PLEASE TAKE YOUR UNCLOSED ISSUES WITH YOU.",
      "COME BACK WHEN YOUR CI PIPELINE TURNS GREEN.",
      "KEEP RECEIPT FOR FUTURE BLAME ANNOTATIONS."
    ]
  });
})(window);