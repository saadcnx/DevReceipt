import { formatMoney } from "./receiptFormatter.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderReceipt(stageEl, cardEl, receipt) {
  const itemsHtml = receipt.items
    .map(
      (item) => `
      <li class="receipt-item">
        <div class="receipt-item-top">
          <span>${item.qty}x ${escapeHtml(item.name)}</span>
          <span>${formatMoney(item.price)}</span>
        </div>
        <p class="receipt-item-roast">${escapeHtml(item.roast)}</p>
      </li>`
    )
    .join("");

  cardEl.innerHTML = `
    <div class="receipt-header">
      <h2 class="receipt-store">DEVRECEIPT STORE</h2>
      <p class="receipt-meta">RCPT #${escapeHtml(receipt.receiptNo)} · ${escapeHtml(receipt.date)}</p>
      <p class="receipt-meta">CUSTOMER: @${escapeHtml(receipt.username)}</p>
    </div>
    <hr class="receipt-divider" />
    <ul class="receipt-items">${itemsHtml}</ul>
    <hr class="receipt-divider" />
    <div class="receipt-total-row">
      <span>SUBTOTAL</span>
      <span>${formatMoney(receipt.subtotal)}</span>
    </div>
    <div class="receipt-total-row">
      <span>TECH DEBT TAX (18%)</span>
      <span>${formatMoney(receipt.tax)}</span>
    </div>
    <hr class="receipt-divider" />
    <div class="receipt-total-row">
      <span>TOTAL ROAST</span>
      <span>${formatMoney(receipt.total)}</span>
    </div>
    <div class="receipt-footer">
      <p class="receipt-verdict">${escapeHtml(receipt.verdict)}</p>
      <p class="receipt-meta">NO REFUNDS ON PUSHED BUGS</p>
    </div>
  `;

  cardEl.classList.remove("receipt-print");
  void cardEl.offsetWidth;
  cardEl.classList.add("receipt-print");
  stageEl.classList.remove("hidden");
}
