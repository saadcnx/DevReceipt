(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});

  function buildHeader(model) {
    const { createEl } = ns.utils;
    return createEl("header", { className: "receipt-center" }, [
      createEl("h2", { className: "receipt-store-name", text: model.store.name }),
      createEl("p", { className: "receipt-store-sub", text: model.store.address }),
      createEl("p", { className: "receipt-store-sub", text: model.store.cityLine }),
      createEl("p", { className: "receipt-store-sub", text: `TEL: ${model.store.phone}` })
    ]);
  }

  function buildMetaGrid(meta) {
    const { createEl } = ns.utils;
    const pair = (label, value) =>
      createEl("div", { className: "receipt-meta-row" }, [
        createEl("span", { text: label }),
        createEl("span", { text: value })
      ]);

    return createEl("div", { className: "receipt-meta-grid" }, [
      pair("DATE:", meta.dateStr),
      pair("TIME:", meta.timeStr),
      pair("ORDER:", `#${meta.orderNumber}`),
      pair("REG:", meta.registerId),
      pair("CASHIER:", meta.cashier),
      pair("AUTH:", meta.authCode)
    ]);
  }

  function buildCustomerBox(customer) {
    const { createEl } = ns.utils;
    const showName =
      customer.displayName &&
      customer.displayName.toLowerCase() !== customer.username.toLowerCase();

    return createEl("div", { className: "receipt-customer-box" }, [
      createEl("div", { className: "receipt-customer-info" }, [
        createEl("div", {
          className: "receipt-customer-handle",
          text: `CUST: @${customer.username}`
        }),
        showName
          ? createEl("div", { className: "receipt-customer-name", text: customer.displayName })
          : null,
        createEl("div", { className: "receipt-customer-rank", text: customer.rankTitle }),
        createEl("div", { className: "receipt-store-sub", text: customer.statsLine }),
        customer.personalSignature
          ? createEl("div", {
              className: "receipt-customer-signature",
              text: `> ${customer.personalSignature}`
            })
          : null
      ]),
      createEl("div", { className: "receipt-stamp", text: customer.stampText })
    ]);
  }

  function buildLineItems(items) {
    const { createEl, formatCurrency } = ns.utils;
    const list = createEl("div", { className: "receipt-items-list" });

    for (const item of items) {
      list.append(
        createEl("div", { className: "receipt-item" }, [
          createEl("div", { className: "receipt-item-main" }, [
            createEl("span", { className: "receipt-item-title", text: item.name }),
            createEl("span", {
              className: "receipt-item-price",
              text: formatCurrency(item.amount)
            })
          ]),
          createEl("div", {
            className: "receipt-item-remark",
            text: `-> ${item.remark}`
          })
        ])
      );
    }

    return createEl("section", {}, [
      createEl("div", { className: "receipt-items-header" }, [
        createEl("span", { text: "QTY / DESCRIPTION" }),
        createEl("span", { text: "AMOUNT" })
      ]),
      list
    ]);
  }

  function buildSummary(summary) {
    const { createEl, formatCurrency } = ns.utils;
    const row = (label, value, extraClass = "") =>
      createEl("div", { className: `receipt-summary-row ${extraClass}`.trim() }, [
        createEl("span", { text: label }),
        createEl("span", { text: formatCurrency(value) })
      ]);

    return createEl("section", { className: "receipt-summary" }, [
      row("SUBTOTAL", summary.subtotal),
      row(summary.discount.label, summary.discount.amount, "is-discount"),
      row(summary.taxLabel, summary.tax),
      row("TOTAL DUE", summary.total, "is-total")
    ]);
  }

  function buildFooter(model) {
    const { createEl } = ns.utils;
    const { createBarcodeSvg } = ns.ui;

    const barcodeWrap = createEl("div", { className: "receipt-barcode-wrap" }, [
      createBarcodeSvg(model.barcodeValue),
      createEl("span", { className: "receipt-barcode-label", text: model.barcodeValue })
    ]);

    const nodes = [
      createEl("div", { className: "receipt-payment" }, [
        createEl("span", { text: `PAID BY: ${model.paymentMethod}` }),
        createEl("span", { text: `APPROVED // TRANS REF ${model.meta.orderNumber}` })
      ]),
      createEl("hr", { className: "receipt-divider" }),
      createEl("p", { className: "receipt-roast-quote", text: model.closingRemark }),
      barcodeWrap
    ];

    if (model.isDemo) {
      nodes.push(
        createEl("div", {
          className: "receipt-demo-flag",
          text: "* Offline Demo Profile Data *"
        })
      );
    }

    return createEl("footer", {}, nodes);
  }

  function renderReceipt(containerEl, receiptModel) {
    const { clearEl, createEl } = ns.utils;
    clearEl(containerEl);

    containerEl.append(
      buildHeader(receiptModel),
      createEl("hr", { className: "receipt-divider" }),
      buildMetaGrid(receiptModel.meta),
      createEl("hr", { className: "receipt-divider" }),
      buildCustomerBox(receiptModel.customer),
      createEl("hr", { className: "receipt-divider-double" }),
      buildLineItems(receiptModel.lineItems),
      createEl("hr", { className: "receipt-divider" }),
      buildSummary(receiptModel.summary),
      createEl("hr", { className: "receipt-divider-double" }),
      buildFooter(receiptModel)
    );
  }

  ns.ui = Object.assign(ns.ui || {}, { renderReceipt });
})(window);