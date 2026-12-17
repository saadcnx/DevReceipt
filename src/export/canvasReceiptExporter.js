import { generateBarcodePattern } from "../ui/barcodeRenderer.js";
import { formatCurrency } from "../utils/formatters.js";

const PAPER_BG = "#fcfaf2";
const BG_BACKDROP = "#e5e0d5";
const INK_PRIMARY = "#161616";
const INK_SECONDARY = "#4a4a44";
const STAMP_RED = "#b91c1c";
const DISCOUNT_GREEN = "#166534";

function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").split(" ");
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [""];
}

function drawSerratedEdge(ctx, x, y, width, toothWidth, toothHeight, pointUp) {
  ctx.fillStyle = PAPER_BG;
  ctx.beginPath();
  ctx.moveTo(x, y);
  const count = Math.ceil(width / toothWidth);
  for (let i = 0; i < count; i += 1) {
    const tx = x + i * toothWidth;
    const midX = tx + toothWidth / 2;
    const endX = Math.min(x + width, tx + toothWidth);
    const tipY = pointUp ? y - toothHeight : y + toothHeight;
    ctx.lineTo(midX, tipY);
    ctx.lineTo(endX, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawDashedLine(ctx, x1, x2, y, doubleLine = false) {
  ctx.save();
  ctx.strokeStyle = doubleLine ? "#5a574e" : "#8a8679";
  ctx.lineWidth = 1.2;
  if (!doubleLine) {
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x1, y - 2);
    ctx.lineTo(x2, y - 2);
    ctx.moveTo(x1, y + 2);
    ctx.lineTo(x2, y + 2);
    ctx.stroke();
  }
  ctx.restore();
}

function buildDrawPlan(ctx, model, contentWidth) {
  ctx.font = "13px 'Courier New', monospace";
  const wrappedItems = model.lineItems.map((item) => {
    const remarkLines = wrapText(ctx, `-> ${item.remark}`, contentWidth - 18);
    return { item, remarkLines };
  });

  ctx.font = "italic 12px 'Courier New', monospace";
  const quoteLines = wrapText(ctx, model.closingRemark, contentWidth - 12);

  const itemBlockHeight = wrappedItems.reduce(
    (sum, entry) => sum + 22 + entry.remarkLines.length * 16 + 8,
    0
  );

  const totalReceiptHeight =
    115 + // store header
    65 + // meta grid
    66 + // customer box
    34 + // items header
    itemBlockHeight +
    96 + // summary
    58 + // payment
    quoteLines.length * 16 +
    95; // barcode & padding

  return { wrappedItems, quoteLines, totalReceiptHeight };
}

function renderToCanvas(model) {
  const scale = 2;
  const outerPadding = 28;
  const receiptWidth = 420;
  const innerPadX = 24;
  const contentWidth = receiptWidth - innerPadX * 2;

  const measureCanvas = document.createElement("canvas");
  const mCtx = measureCanvas.getContext("2d");
  const { wrappedItems, quoteLines, totalReceiptHeight } = buildDrawPlan(
    mCtx,
    model,
    contentWidth
  );

  const canvasWidth = receiptWidth + outerPadding * 2;
  const canvasHeight = totalReceiptHeight + outerPadding * 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth * scale;
  canvas.height = canvasHeight * scale;

  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = BG_BACKDROP;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const rx = outerPadding;
  const ry = outerPadding + 8;
  const bodyHeight = totalReceiptHeight - 16;

  ctx.save();
  ctx.shadowColor = "rgba(20, 20, 20, 0.18)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER_BG;
  ctx.fillRect(rx, ry, receiptWidth, bodyHeight);
  ctx.restore();

  drawSerratedEdge(ctx, rx, ry, receiptWidth, 14, 8, true);
  drawSerratedEdge(ctx, rx, ry + bodyHeight, receiptWidth, 14, 8, false);

  const left = rx + innerPadX;
  const right = rx + receiptWidth - innerPadX;
  const center = rx + receiptWidth / 2;
  let y = ry + 30;

  ctx.textAlign = "center";
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = "bold 20px 'Courier New', monospace";
  ctx.fillText(model.store.name, center, y);
  y += 18;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = "11.5px 'Courier New', monospace";
  ctx.fillText(model.store.address, center, y);
  y += 15;
  ctx.fillText(model.store.cityLine, center, y);
  y += 15;
  ctx.fillText(`TEL: ${model.store.phone}`, center, y);
  y += 16;

  drawDashedLine(ctx, left, right, y);
  y += 20;

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = "12px 'Courier New', monospace";
  const midCol = left + contentWidth * 0.52;
  const metaPairs = [
    [`DATE: ${model.meta.dateStr}`, `TIME: ${model.meta.timeStr}`],
    [`ORDER: #${model.meta.orderNumber}`, `REG: ${model.meta.registerId}`],
    [`CASHIER: ${model.meta.cashier}`, `AUTH: ${model.meta.authCode}`]
  ];
  for (const [lText, rText] of metaPairs) {
    ctx.textAlign = "left";
    ctx.fillText(lText, left, y);
    ctx.fillText(rText, midCol, y);
    y += 17;
  }

  y += 4;
  drawDashedLine(ctx, left, right, y);
  y += 22;

  ctx.textAlign = "left";
  ctx.font = "bold 14px 'Courier New', monospace";
  ctx.fillStyle = INK_PRIMARY;
  ctx.fillText(`CUST: @${model.customer.username}`, left, y);
  y += 16;
  ctx.font = "11.5px 'Courier New', monospace";
  ctx.fillStyle = INK_SECONDARY;
  ctx.fillText(model.customer.rankTitle, left, y);
  y += 15;
  ctx.fillText(model.customer.statsLine, left, y);

  ctx.save();
  ctx.translate(right - 46, y - 16);
  ctx.rotate(-0.1);
  ctx.strokeStyle = STAMP_RED;
  ctx.lineWidth = 2;
  ctx.strokeRect(-44, -12, 88, 22);
  ctx.fillStyle = STAMP_RED;
  ctx.font = "bold 10px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText(model.customer.stampText, 0, 3);
  ctx.restore();

  y += 16;
  drawDashedLine(ctx, left, right, y, true);
  y += 20;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = "bold 11.5px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.fillText("QTY / DESCRIPTION", left, y);
  ctx.textAlign = "right";
  ctx.fillText("AMOUNT", right, y);
  y += 8;

  ctx.strokeStyle = "#aba696";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();
  y += 18;

  for (const { item, remarkLines } of wrappedItems) {
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = "bold 13px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText(item.name, left, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCurrency(item.amount), right, y);
    y += 16;

    ctx.fillStyle = INK_SECONDARY;
    ctx.font = "11.5px 'Courier New', monospace";
    ctx.textAlign = "left";
    for (const line of remarkLines) {
      ctx.fillText(line, left + 14, y);
      y += 15;
    }
    y += 8;
  }

  drawDashedLine(ctx, left, right, y);
  y += 20;

  const drawSummaryRow = (label, value, color = INK_PRIMARY, bold = false) => {
    ctx.fillStyle = color;
    ctx.font = `${bold ? "bold 15px" : "13px"} 'Courier New', monospace`;
    ctx.textAlign = "left";
    ctx.fillText(label, left, y);
    ctx.textAlign = "right";
    ctx.fillText(formatCurrency(value), right, y);
    y += bold ? 22 : 18;
  };

  drawSummaryRow("SUBTOTAL", model.summary.subtotal);
  drawSummaryRow(model.summary.discount.label, model.summary.discount.amount, DISCOUNT_GREEN);
  drawSummaryRow(model.summary.taxLabel, model.summary.tax);
  drawDashedLine(ctx, left, right, y - 8);
  y += 8;
  drawSummaryRow("TOTAL DUE", model.summary.total, INK_PRIMARY, true);

  drawDashedLine(ctx, left, right, y - 4, true);
  y += 16;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = "11.5px 'Courier New', monospace";
  ctx.textAlign = "left";
  ctx.fillText(`PAID BY: ${model.paymentMethod}`, left, y);
  y += 15;
  ctx.fillText(`APPROVED // TRANS REF ${model.meta.orderNumber}`, left, y);
  y += 14;

  drawDashedLine(ctx, left, right, y);
  y += 18;

  ctx.fillStyle = INK_PRIMARY;
  ctx.font = "italic 12px 'Courier New', monospace";
  ctx.textAlign = "center";
  for (const line of quoteLines) {
    ctx.fillText(line, center, y);
    y += 16;
  }

  y += 8;
  const { bars, totalWidth } = generateBarcodePattern(model.barcodeValue);
  const barScale = 220 / totalWidth;
  const barStartX = center - 110;
  ctx.fillStyle = INK_PRIMARY;
  for (const bar of bars) {
    ctx.fillRect(barStartX + bar.x * barScale, y, bar.width * barScale, 36);
  }
  y += 50;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = "11px 'Courier New', monospace";
  ctx.fillText(model.barcodeValue, center, y);

  return canvas;
}

export function exportReceiptAsPng(receiptModel) {
  const canvas = renderToCanvas(receiptModel);
  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.download = `devreceipt-${receiptModel.customer.username}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}