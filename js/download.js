import { getBars } from "./barcode.js";

const WIDTH = 380;
const PADDING = 24;
const SCALE = 2;
const TOOTH = 8;
const LINE_HEIGHT = 20;
const DIVIDER_HEIGHT = 28;
const BARCODE_HEIGHT = 48;
const STAMP_HEIGHT = 96;
const STAMP_BOX_HEIGHT = 40;
const STAMP_ANGLE = (-6 * Math.PI) / 180;
const FONT_SIZE = 13;
const TITLE_SIZE = 24;
const STAMP_SIZE = 16;
const DASH = [6, 4];

const styles = getComputedStyle(document.documentElement);
const cssValue = (name) => styles.getPropertyValue(name).trim();

function getFont({ type }) {
  if (type === "title" || type === "stamp") {
    const size = type === "title" ? TITLE_SIZE : STAMP_SIZE;
    return `${size}px ${cssValue("--font-display")}`;
  }
  const weight = type === "total" ? "bold" : "normal";
  return `${weight} ${FONT_SIZE}px ${cssValue("--font-receipt")}`;
}

function wrapText(context, text) {
  const maxWidth = WIDTH - PADDING * 2;
  const lines = [""];
  for (const word of text.split(" ")) {
    const current = lines.at(-1);
    const candidate = current ? `${current} ${word}` : word;
    if (current && context.measureText(candidate).width > maxWidth) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = candidate;
    }
  }
  return lines;
}

function layoutRows(context, rows) {
  const fixedHeights = { divider: DIVIDER_HEIGHT, barcode: BARCODE_HEIGHT, stamp: STAMP_HEIGHT };
  return rows.map((row) => {
    if (row.type in fixedHeights) {
      return { ...row, height: fixedHeights[row.type] };
    }
    context.font = getFont(row);
    const lines = row.value === undefined ? wrapText(context, row.text) : [row.text];
    const lineHeight = row.type === "title" ? TITLE_SIZE + TOOTH : LINE_HEIGHT;
    // Extra space after a roast separates it from the next charge
    const gap = row.type === "roast" ? TOOTH : 0;
    return { ...row, lines, lineHeight, height: lines.length * lineHeight + gap };
  });
}

function drawPaper(context, height) {
  context.fillStyle = cssValue("--color-paper");
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(WIDTH, 0);
  context.lineTo(WIDTH, height - TOOTH);
  const teeth = Math.ceil(WIDTH / (TOOTH * 2));
  const toothWidth = WIDTH / teeth;
  for (let index = teeth; index > 0; index -= 1) {
    context.lineTo((index - 0.5) * toothWidth, height);
    context.lineTo((index - 1) * toothWidth, height - TOOTH);
  }
  context.fill();
}

function drawDivider(context, top) {
  const middle = top + DIVIDER_HEIGHT / 2;
  context.save();
  context.strokeStyle = cssValue("--color-muted");
  context.setLineDash(DASH);
  context.beginPath();
  context.moveTo(PADDING, middle);
  context.lineTo(WIDTH - PADDING, middle);
  context.stroke();
  context.restore();
}

function drawBarcode(context, text, top) {
  const bars = getBars(text);
  const unit = (WIDTH - PADDING * 2) / bars.reduce((sum, width) => sum + width, 0);
  context.fillStyle = cssValue("--color-ink");
  let left = PADDING;
  bars.forEach((width, index) => {
    if (index % 2 === 0) {
      context.fillRect(left, top, width * unit, BARCODE_HEIGHT);
    }
    left += width * unit;
  });
}

function drawStamp(context, row, top) {
  context.save();
  context.translate(WIDTH / 2, top + STAMP_HEIGHT / 2);
  context.rotate(STAMP_ANGLE);
  context.font = getFont(row);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = cssValue("--color-stamp");
  context.strokeStyle = cssValue("--color-stamp");
  context.lineWidth = 3;
  const boxWidth = context.measureText(row.text).width + PADDING;
  context.strokeRect(-boxWidth / 2, -STAMP_BOX_HEIGHT / 2, boxWidth, STAMP_BOX_HEIGHT);
  context.fillText(row.text, 0, 0);
  context.restore();
}

function drawText(context, row, top) {
  const hasValue = row.value !== undefined;
  const isLeft = hasValue || row.type === "roast";
  context.font = getFont(row);
  context.fillStyle = cssValue(row.type === "roast" ? "--color-muted" : "--color-ink");
  context.textAlign = isLeft ? "left" : "center";
  row.lines.forEach((line, index) => {
    context.fillText(line, isLeft ? PADDING : WIDTH / 2, top + index * row.lineHeight);
  });
  if (hasValue) {
    context.textAlign = "right";
    context.fillText(row.value, WIDTH - PADDING, top);
  }
}

function drawRow(context, row, top) {
  if (row.type === "divider") {
    drawDivider(context, top);
  } else if (row.type === "barcode") {
    drawBarcode(context, row.text, top);
  } else if (row.type === "stamp") {
    drawStamp(context, row, top);
  } else {
    drawText(context, row, top);
  }
}

export async function downloadReceipt({ login, rows }) {
  // Canvas silently falls back to another font unless each web font is loaded first
  await Promise.all(rows.map((row) => document.fonts.load(getFont(row))));

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const layout = layoutRows(context, rows);
  const height = layout.reduce((total, row) => total + row.height, PADDING * 2 + TOOTH);

  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  context.scale(SCALE, SCALE);
  drawPaper(context, height);
  context.textBaseline = "top";

  let top = PADDING;
  for (const row of layout) {
    drawRow(context, row, top);
    top += row.height;
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("PNG export failed"));
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `devreceipt-${login}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      resolve();
    }, "image/png");
  });
}