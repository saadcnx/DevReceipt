(function (root) {
  const ns = (root.DevReceipt = root.DevReceipt || {});
  const SVG_NS = "http://www.w3.org/2000/svg";

  function generateBarcodePattern(code) {
    const input = String(code || "DEVRECEIPT");
    const bars = [];
    let x = 2;

    bars.push({ x, width: 2 });
    x += 4;
    bars.push({ x, width: 1 });
    x += 3;

    for (let i = 0; i < input.length; i += 1) {
      const charCode = input.charCodeAt(i);
      for (let bit = 0; bit < 4; bit += 1) {
        const isWide = ((charCode >> bit) & 1) === 1;
        const width = isWide ? 3 : 1.5;
        bars.push({ x, width });
        x += width + (((charCode >> (bit + 2)) & 1) ? 2.5 : 1.5);
      }
    }

    bars.push({ x, width: 1 });
    x += 3;
    bars.push({ x, width: 2 });
    x += 4;

    return { bars, totalWidth: x };
  }

  function createBarcodeSvg(code) {
    const { bars, totalWidth } = generateBarcodePattern(code);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${totalWidth} 40`);
    svg.setAttribute("class", "receipt-barcode-svg");
    svg.setAttribute("aria-hidden", "true");

    for (const bar of bars) {
      const rect = document.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", String(bar.x));
      rect.setAttribute("y", "0");
      rect.setAttribute("width", String(bar.width));
      rect.setAttribute("height", "40");
      rect.setAttribute("fill", "#18181b");
      svg.appendChild(rect);
    }

    return svg;
  }

  ns.ui = Object.assign(ns.ui || {}, { generateBarcodePattern, createBarcodeSvg });
})(window);