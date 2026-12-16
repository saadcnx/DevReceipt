export function getDomRefs() {
  return {
    form: document.getElementById("roast-form"),
    usernameInput: document.getElementById("github-username"),
    generateBtn: document.getElementById("generate-btn"),
    statusMessage: document.getElementById("status-message"),
    receiptStage: document.getElementById("receipt-stage"),
    receiptCard: document.getElementById("receipt-card"),
    downloadBtn: document.getElementById("download-btn"),
    copyBtn: document.getElementById("copy-btn"),
    recentSearches: document.getElementById("recent-searches"),
    toast: document.getElementById("toast")
  };
}
