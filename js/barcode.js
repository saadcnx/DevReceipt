const GAP = 1;

// Alternates bar and space widths, so each username prints its own barcode
export function getBars(text) {
  return [...text].flatMap((char) => {
    const code = char.charCodeAt(0);
    return [1 + (code % 2), GAP, 1 + (code % 3), GAP];
  });
}