import { CONFIG } from "./config.js";
import { formatMoney } from "./receiptFormatter.js";

export function renderReceiptToCanvas(receipt) {
  const width = 440;
  const lineHeight = 18;
  let y = 36;

  const canvas = document.createElement("canvas");
  const estimatedHeight = 260 + receipt.items.length * 68;
  canvas.width = width * CONFIG.EXPORT_SCALE;
  canvas.height = estimatedHeight * CONFIG.EXPORT_SCALE;

  const ctx = canvas.getContext("2d");
  ctx.scale(CONFIG.EXPORT_SCALE, CONFIG.EXPORT_SCALE);

  ctx.fillStyle = CONFIG.EXPORT_BG_COLOR;
  ctx.fillRect(0, 0, width, estimatedHeight);

  ctx.fillStyle = "#1c1917";
  ctx.textAlign = "center";
  ctx.font = "bold 20px 'Courier New', monospace";
  ctx.fillText("DEVRECEIPT STORE", width / 2, y);
  y += 20;

  ctx.font = "12px 'Courier New', monospace";
  ctx.fillStyle = "#57534e";
  ctx.fillText(`@${receipt.username} · ${receipt.date}`, width / 2, y);
  y += 22;

  ctx.textAlign = "left";
  ctx.fillStyle = "#1c1917";

  for (const item of receipt.items) {
    ctx.font = "bold 13px 'Courier New', monospace";
    const leftLabel = `${item.qty}x ${item.name}`;
    const rightPrice = formatMoney(item.price);
    ctx.fillText(leftLabel, 24, y);
    ctx.textAlign = "right";
    ctx.fillText(rightPrice, width - 24, y);
    ctx.textAlign = "left";
    y += lineHeight;

    ctx.font = "11px 'Courier New', monospace";
    ctx.fillStyle = "#57534e";
    const words = item.roast.split(" ");
    let currentLine = "";
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(testLine).width > width - 48) {
        ctx.fillText(currentLine, 24, y);
        y += 15;
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      ctx.fillText(currentLine, 24, y);
      y += 22;
    }
    ctx.fillStyle = "#1c1917";
  }

  y += 6;
  ctx.font = "bold 15px 'Courier New', monospace";
  ctx.fillText("TOTAL ROAST", 24, y);
  ctx.textAlign = "right";
  ctx.fillText(formatMoney(receipt.total), width - 24, y);
  ctx.textAlign = "left";
  y += 28;

  ctx.font = "bold 12px 'Courier New', monospace";
  ctx.fillText(receipt.verdict, 24, y);

  return canvas;
}
