const WIDTH = 380;
const PADDING = 24;
const SCALE = 2;
const TOOTH = 8;
const LINE_HEIGHT = 20;
const DIVIDER_HEIGHT = 28;
const FONT_SIZE = 14;
const TITLE_SIZE = 24;
const DASH = [6, 4];

const styles = getComputedStyle(document.documentElement);
const cssValue = (name) => styles.getPropertyValue(name).trim();

function getFont({ type }) {
  const size = type === "title" ? TITLE_SIZE : FONT_SIZE;
  const weight = type === "title" || type === "total" ? "bold" : "normal";
  return `${weight} ${size}px ${cssValue("--font-receipt")}`;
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
  return rows.map((row) => {
    if (row.type === "divider") {
      return { ...row, height: DIVIDER_HEIGHT };
    }
    context.font = getFont(row);
    const lines = row.type === "item" ? [row.text] : wrapText(context, row.text);
    const lineHeight = row.type === "title" ? TITLE_SIZE + TOOTH : LINE_HEIGHT;
    return { ...row, lines, lineHeight, height: lines.length * lineHeight };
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

function drawRow(context, row, top) {
  if (row.type === "divider") {
    const middle = top + row.height / 2;
    context.setLineDash(DASH);
    context.beginPath();
    context.moveTo(PADDING, middle);
    context.lineTo(WIDTH - PADDING, middle);
    context.stroke();
    return;
  }
  context.font = getFont(row);
  context.fillStyle = cssValue("--color-ink");
  const isLeft = row.type === "item" || row.type === "roast";
  context.textAlign = isLeft ? "left" : "center";
  row.lines.forEach((line, index) => {
    context.fillText(line, isLeft ? PADDING : WIDTH / 2, top + index * row.lineHeight);
  });
  if (row.type === "item") {
    context.textAlign = "right";
    context.fillText(row.value, WIDTH - PADDING, top);
  }
}

export function downloadReceipt({ login, rows }) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const layout = layoutRows(context, rows);
  const height = layout.reduce((total, row) => total + row.height, PADDING * 2 + TOOTH);

  canvas.width = WIDTH * SCALE;
  canvas.height = height * SCALE;
  context.scale(SCALE, SCALE);
  drawPaper(context, height);
  context.textBaseline = "top";
  context.strokeStyle = cssValue("--color-muted");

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