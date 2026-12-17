(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function formatReceiptAsText(model) {
    const { formatCurrency, padLine } = ns.utils;
    const divider = "-".repeat(42);
    const lines = [
      model.store.name,
      model.store.address,
      `ORDER #${model.meta.orderNumber} | ${model.meta.dateStr} ${model.meta.timeStr}`,
      `CUST: @${model.customer.username} (${model.customer.rankTitle})`,
      ...(model.customer.personalSignature ? [`> ${model.customer.personalSignature}`] : []),
      divider
    ];

    for (const item of model.lineItems) {
      lines.push(padLine(item.name, formatCurrency(item.amount), 42));
      lines.push(`  -> ${item.remark}`);
    }

    lines.push(divider);
    lines.push(padLine("SUBTOTAL", formatCurrency(model.summary.subtotal), 42));
    lines.push(padLine(model.summary.discount.label, formatCurrency(model.summary.discount.amount), 42));
    for (const adj of model.summary.adjustments || []) {
      lines.push(padLine(adj.label, formatCurrency(adj.amount), 42));
    }
    lines.push(padLine(model.summary.taxLabel, formatCurrency(model.summary.tax), 42));
    if (model.summary.tip) {
      lines.push(padLine(model.summary.tip.label, formatCurrency(model.summary.tip.amount), 42));
    }
    lines.push(padLine("TOTAL DUE", formatCurrency(model.summary.total), 42));
    lines.push(divider);
    if (model.override?.active) lines.push(`[${model.override.stampText}]`);
    if (model.botCheck) lines.push(`[${model.botCheck.stampText}]`);
    if (model.refund?.denied) lines.push(`[REFUND DENIED: ${model.refund.reason}]`);
    if (model.roulette) lines.push(`[ROULETTE: ${model.roulette.text}]`);
    if (model.loyalty) lines.push(`[LOYALTY: VISIT #${model.loyalty.count} ${model.loyalty.tier}]`);
    lines.push(`PAID BY: ${model.paymentMethod}`);
    lines.push(model.closingRemark);

    return lines.join("\n");
  }

  function initShareActions({ downloadBtn, copyBtn, printBtn, getCurrentReceipt, onNotify }) {
    const { exportReceiptAsPng } = ns.export;

    downloadBtn.addEventListener("click", () => {
      const model = getCurrentReceipt();
      if (!model) return;
      exportReceiptAsPng(model);
      onNotify(`Saved devreceipt-${model.customer.username}.png`);
    });

    copyBtn.addEventListener("click", async () => {
      const model = getCurrentReceipt();
      if (!model) return;

      const text = formatReceiptAsText(model);
      try {
        await navigator.clipboard.writeText(text);
        onNotify("Receipt text copied to clipboard.");
      } catch {
        onNotify("Clipboard unavailable in this browser context.");
      }
    });

    printBtn.addEventListener("click", () => {
      if (!getCurrentReceipt()) return;
      window.print();
    });
  }

  ns.export = Object.assign(ns.export || {}, { formatReceiptAsText, initShareActions });
})(window);