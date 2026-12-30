import { CONFIG } from "./config.js";
import { formatCurrency, formatDateShort, formatNumber } from "./formatter.js";

function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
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
  return lines;
}

function buildDrawCommands(ctx, receipt, width, padX) {
  const innerW = width - padX * 2;
  const cmds = [];
  let y = CONFIG.CANVAS.PADDING_Y;

  const pushCenter = (text, size = 12, bold = false, color = CONFIG.CANVAS.INK_COLOR, gap = 18) => {
    cmds.push({ type: "center", text, y, size, bold, color });
    y += gap;
  };

  const pushPair = (left, right, size = 12, boldRight = true, gap = 19) => {
    cmds.push({ type: "pair", left, right, y, size, boldRight });
    y += gap;
  };

  const pushDivider = (double = false) => {
    y += 4;
    cmds.push({ type: "divider", y, double });
    y += 14;
  };

  const { stats, roasts, billing } = receipt;

  pushCenter("DEVRECEIPT", 22, true, CONFIG.CANVAS.INK_COLOR, 24);
  pushCenter("GITHUB AUDIT & ROAST TERMINAL", 11, false, CONFIG.CANVAS.MUTED_COLOR, 15);
  pushCenter("POWERED BY ZEROCOMMIT", 11, false, CONFIG.CANVAS.MUTED_COLOR, 16);
  pushDivider(false);

  pushPair("ORDER #", receipt.receiptId, 11.5);
  pushPair("PRINTED", receipt.printedAt, 11.5);
  pushPair("USER", `@${receipt.username}`, 11.5);
  pushPair("NAME", receipt.displayName, 11.5);
  pushDivider(false);

  cmds.push({ type: "left", text: "PROFILE METRICS", y, size: 11, bold: true });
  y += 18;
  pushPair("Public Repos", formatNumber(stats.publicRepos));
  pushPair("Total Stars", formatNumber(stats.totalStars));
  pushPair("Total Forks", formatNumber(stats.totalForks));
  pushPair("Followers / Following", `${formatNumber(stats.followers)} / ${formatNumber(stats.following)}`);
  pushPair("Top Language", stats.topLanguage);
  pushPair("Archived Repos", formatNumber(stats.archivedRepos));
  pushPair("Account Age", `${stats.accountYears} yrs`);
  pushPair("Last Push", stats.daysSinceLastPush === null ? "NEVER" : formatDateShort(stats.latestPush));
  pushDivider(false);

  cmds.push({ type: "left", text: "ROAST LINE ITEMS", y, size: 11, bold: true });
  y += 18;

  ctx.font = `12px ${CONFIG.CANVAS.FONT_FAMILY}`;
  for (const roast of roasts) {
    const wrapped = wrapText(ctx, `* ${roast}`, innerW);
    for (const line of wrapped) {
      cmds.push({ type: "left", text: line, y, size: 11.5, bold: false });
      y += 17;
    }
    y += 4;
  }
  pushDivider(false);

  pushPair("Base Ego Audit", formatCurrency(billing.base));
  if (billing.abandonedFee > 0) pushPair("Archived Repo Fee", formatCurrency(billing.abandonedFee));
  if (billing.noBioFee > 0) pushPair("Empty Bio Surcharge", formatCurrency(billing.noBioFee));
  if (billing.ghostFee > 0) pushPair("Inactivity Penalty", formatCurrency(billing.ghostFee));
  pushDivider(true);

  pushPair("TOTAL DAMAGE", formatCurrency(billing.total), 14, true, 24);
  pushCenter(billing.verdict, 11.5, true, CONFIG.CANVAS.INK_COLOR, 20);
  cmds.push({ type: "barcode", y });
  y += 50;
  pushCenter(receipt.receiptId, 10.5, false, CONFIG.CANVAS.MUTED_COLOR, 15);
  pushCenter("NO REFUNDS ON BAD COMMITS.", 10.5, false, CONFIG.CANVAS.MUTED_COLOR, 26);

  return { cmds, height: y + 18 };
}

export function downloadReceiptPng(receipt) {
  const { WIDTH, PADDING_X, BG_COLOR, INK_COLOR, FONT_FAMILY } = CONFIG.CANVAS;
  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  const { cmds, height } = buildDrawCommands(measureCtx, receipt, WIDTH, PADDING_X);

  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, WIDTH, height);
  ctx.strokeStyle = "#e2e2dd";
  ctx.strokeRect(0.5, 0.5, WIDTH - 1, height - 1);

  ctx.textBaseline = "top";
  for (const cmd of cmds) {
    if (cmd.type === "center") {
      ctx.font = `${cmd.bold ? "700 " : ""}${cmd.size}px ${FONT_FAMILY}`;
      ctx.fillStyle = cmd.color;
      ctx.textAlign = "center";
      ctx.fillText(cmd.text, WIDTH / 2, cmd.y);
    } else if (cmd.type === "left") {
      ctx.font = `${cmd.bold ? "700 " : ""}${cmd.size}px ${FONT_FAMILY}`;
      ctx.fillStyle = INK_COLOR;
      ctx.textAlign = "left";
      ctx.fillText(cmd.text, PADDING_X, cmd.y);
    } else if (cmd.type === "pair") {
      ctx.font = `${cmd.size}px ${FONT_FAMILY}`;
      ctx.fillStyle = INK_COLOR;
      ctx.textAlign = "left";
      ctx.fillText(cmd.left, PADDING_X, cmd.y);
      ctx.font = `${cmd.boldRight ? "700 " : ""}${cmd.size}px ${FONT_FAMILY}`;
      ctx.textAlign = "right";
      ctx.fillText(cmd.right, WIDTH - PADDING_X, cmd.y);
    } else if (cmd.type === "divider") {
      ctx.strokeStyle = "#2c2c2c";
      ctx.lineWidth = 1;
      ctx.setLineDash(cmd.double ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(PADDING_X, cmd.y);
      ctx.lineTo(WIDTH - PADDING_X, cmd.y);
      ctx.stroke();
      if (cmd.double) {
        ctx.beginPath();
        ctx.moveTo(PADDING_X, cmd.y + 3);
        ctx.lineTo(WIDTH - PADDING_X, cmd.y + 3);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    } else if (cmd.type === "barcode") {
      const startX = PADDING_X + 26;
      const barW = WIDTH - (PADDING_X + 26) * 2;
      ctx.fillStyle = INK_COLOR;
      let x = startX;
      let idx = 0;
      while (x < startX + barW) {
        const w = idx % 3 === 0 ? 3 : 1.5;
        const gap = idx % 2 === 0 ? 3 : 2;
        ctx.fillRect(x, cmd.y, w, 40);
        x += w + gap;
        idx += 1;
      }
    }
  }

  const link = document.createElement("a");
  link.download = `devreceipt-${receipt.username}.png`;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
