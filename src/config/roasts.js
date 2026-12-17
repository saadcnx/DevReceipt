(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});
  ns.config = Object.assign(ns.config || {}, {
    LANGUAGE_ROASTS: {
      JavaScript: {
        item: "1x node_modules Tarball",
        remark: "142MB of transitive dependencies to render a date picker",
        price: 19.99
      },
      TypeScript: {
        item: "1x 'as any' Suppressant",
        remark: "Strict types everywhere except the three files that matter",
        price: 16.50
      },
      Python: {
        item: "1x Conda Environment Soup",
        remark: "Three interpreters installed, none of them have requests",
        price: 14.25
      },
      Rust: {
        item: "1x Lifetime Counseling",
        remark: "Four hours spent moving a String into a function",
        price: 27.00
      },
      Go: {
        item: "50x 'if err != nil' Boilerplate",
        remark: "Copy-pasted from the last handler, verbatim",
        price: 12.80
      },
      Java: {
        item: "1x FactoryFactoryBuilder",
        remark: "Six files of XML to print 'Hello, World'",
        price: 22.40
      },
      "C++": {
        item: "1x Segfault Coupon",
        remark: "Valgrind says line 42, compiler says good luck",
        price: 24.99
      },
      C: {
        item: "1x Off-By-One Insurance",
        remark: "malloc() succeeded, free() is a rumor",
        price: 18.75
      },
      PHP: {
        item: "1x Legacy Spaghetti Tin",
        remark: "Running 70% of the internet while everyone pretends it doesn't",
        price: 9.99
      },
      Ruby: {
        item: "1x Rails Method Missing",
        remark: "find_by_whatever works, nobody knows why",
        price: 15.00
      },
      CSS: {
        item: "1x !important Duct Tape",
        remark: "z-index: 9999999 and a prayer",
        price: 8.50
      },
      HTML: {
        item: "1x div-soup Casserole",
        remark: "Seven nested divs where a button should be",
        price: 6.25
      },
      Shell: {
        item: "1x Unquoted $PATH Bomb",
        remark: "One space away from wiping /usr/local",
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