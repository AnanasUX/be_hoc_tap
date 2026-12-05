import { BgKind, CanvasObject, LayerItem, ShapeKind } from "./types";

export interface Point {
  x: number;
  y: number;
}

/**
 * Exact pointer-to-canvas coordinate mapper.
 * Accounts for CSS width/height, canvas internal width/height, zoom, scroll, border & padding.
 */
export function getCanvasPoint(
  e: { clientX: number; clientY: number },
  canvasEl: HTMLCanvasElement,
  clamp = true
): Point {
  const rect = canvasEl.getBoundingClientRect();
  const style = window.getComputedStyle(canvasEl);
  const borderLeft = parseFloat(style.borderLeftWidth) || 0;
  const borderTop = parseFloat(style.borderTopWidth) || 0;
  const borderRight = parseFloat(style.borderRightWidth) || 0;
  const borderBottom = parseFloat(style.borderBottomWidth) || 0;
  const padLeft = parseFloat(style.paddingLeft) || 0;
  const padTop = parseFloat(style.paddingTop) || 0;
  const padRight = parseFloat(style.paddingRight) || 0;
  const padBottom = parseFloat(style.paddingBottom) || 0;

  const contentW = Math.max(1, rect.width - borderLeft - borderRight - padLeft - padRight);
  const contentH = Math.max(1, rect.height - borderTop - borderBottom - padTop - padBottom);

  let x = ((e.clientX - rect.left - borderLeft - padLeft) / contentW) * canvasEl.width;
  let y = ((e.clientY - rect.top - borderTop - padTop) / contentH) * canvasEl.height;

  if (clamp) {
    x = Math.max(0, Math.min(canvasEl.width, x));
    y = Math.max(0, Math.min(canvasEl.height, y));
  }
  return { x, y };
}

export function hexToRgba(hex: string, alpha = 255): [number, number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, alpha];
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * Draws coloring template outlines onto any 2D context scaled to (w, h).
 */
export function drawTemplateOutline(
  ctx: CanvasRenderingContext2D,
  templateId: string,
  w: number,
  h: number
) {
  if (!templateId || templateId === "none") return;
  ctx.save();
  ctx.strokeStyle = "#183d33";
  ctx.fillStyle = "#183d33";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const scale = Math.min(w / 320, h / 220) * 0.78;
  ctx.translate(w / 2, h / 2);
  ctx.scale(scale, scale);
  ctx.translate(-160, -110);
  ctx.lineWidth = 5;

  if (templateId === "apple") {
    ctx.beginPath();
    ctx.moveTo(160, 58);
    ctx.bezierCurveTo(125, 45, 78, 65, 78, 122);
    ctx.bezierCurveTo(78, 175, 118, 202, 146, 196);
    ctx.bezierCurveTo(155, 194, 158, 190, 160, 190);
    ctx.bezierCurveTo(162, 190, 165, 194, 174, 196);
    ctx.bezierCurveTo(202, 202, 242, 175, 242, 122);
    ctx.bezierCurveTo(242, 65, 195, 45, 160, 58);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(160, 58);
    ctx.quadraticCurveTo(162, 32, 175, 20);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(163, 40);
    ctx.quadraticCurveTo(198, 22, 206, 46);
    ctx.quadraticCurveTo(180, 56, 163, 40);
    ctx.closePath();
    ctx.stroke();
  } else if (templateId === "star") {
    const pts = [
      [160, 22], [188, 82], [254, 90], [206, 136], [218, 200],
      [160, 168], [102, 200], [114, 136], [66, 90], [132, 82],
    ];
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.stroke();
  } else if (templateId === "house") {
    ctx.beginPath();
    ctx.moveTo(160, 26);
    ctx.lineTo(58, 102);
    ctx.lineTo(262, 102);
    ctx.closePath();
    ctx.stroke();

    ctx.strokeRect(78, 102, 164, 98);
    ctx.strokeRect(136, 138, 48, 62);
    ctx.strokeRect(92, 122, 32, 32);
    ctx.strokeRect(196, 122, 32, 32);
  } else if (templateId === "fish") {
    ctx.beginPath();
    ctx.moveTo(72, 110);
    ctx.quadraticCurveTo(140, 40, 224, 110);
    ctx.quadraticCurveTo(140, 180, 72, 110);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(220, 110);
    ctx.lineTo(272, 66);
    ctx.lineTo(272, 154);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(102, 104, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (templateId === "car") {
    ctx.beginPath();
    ctx.moveTo(54, 140);
    ctx.lineTo(72, 95);
    ctx.lineTo(125, 68);
    ctx.lineTo(205, 68);
    ctx.lineTo(248, 98);
    ctx.lineTo(272, 112);
    ctx.lineTo(272, 140);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(105, 148, 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(225, 148, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Scanline Flood Fill with color tolerance & optional template boundary guard.
 * Never leaks outside closed outlines and preserves template outline crispness.
 */
export function floodFill(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string,
  tolerance = 36,
  templateId = "none"
): boolean {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sx >= w || sy < 0 || sy >= h) return false;

  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;

  // Build boundary mask from active coloring template (so fill respects template outlines)
  let boundaryData: Uint8ClampedArray | null = null;
  if (templateId && templateId !== "none") {
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = w;
    maskCanvas.height = h;
    const mctx = maskCanvas.getContext("2d");
    if (mctx) {
      drawTemplateOutline(mctx, templateId, w, h);
      boundaryData = mctx.getImageData(0, 0, w, h).data;
    }
  }

  const startIdx = (sy * w + sx) * 4;
  if (boundaryData && boundaryData[startIdx + 3] > 80) {
    return false; // clicked directly on template outline
  }

  const [tr, tg, tb, ta] = [
    data[startIdx],
    data[startIdx + 1],
    data[startIdx + 2],
    data[startIdx + 3],
  ];
  const [fr, fg, fb, fa] = hexToRgba(fillHex, 255);

  if (
    Math.abs(tr - fr) <= 4 &&
    Math.abs(tg - fg) <= 4 &&
    Math.abs(tb - fb) <= 4 &&
    Math.abs(ta - fa) <= 4
  ) {
    return false;
  }

  const visited = new Uint8Array(w * h);
  const match = (pixelPos: number): boolean => {
    if (visited[pixelPos]) return false;
    const idx = pixelPos * 4;
    if (boundaryData && boundaryData[idx + 3] > 80) return false;
    const dr = Math.abs(data[idx] - tr);
    const dg = Math.abs(data[idx + 1] - tg);
    const db = Math.abs(data[idx + 2] - tb);
    const da = Math.abs(data[idx + 3] - ta);
    return dr <= tolerance && dg <= tolerance && db <= tolerance && da <= tolerance;
  };

  const stack: number[] = [sx, sy];
  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    let lx = x;
    while (lx >= 0 && match(y * w + lx)) lx--;
    lx++;

    let spanAbove = false;
    let spanBelow = false;
    let cx = lx;
    while (cx < w && match(y * w + cx)) {
      const pos = y * w + cx;
      visited[pos] = 1;
      const idx = pos * 4;
      data[idx] = fr;
      data[idx + 1] = fg;
      data[idx + 2] = fb;
      data[idx + 3] = fa;

      if (y > 0) {
        const upMatch = match((y - 1) * w + cx);
        if (!spanAbove && upMatch) {
          stack.push(cx, y - 1);
          spanAbove = true;
        } else if (spanAbove && !upMatch) {
          spanAbove = false;
        }
      }
      if (y < h - 1) {
        const downMatch = match((y + 1) * w + cx);
        if (!spanBelow && downMatch) {
          stack.push(cx, y + 1);
          spanBelow = true;
        } else if (spanBelow && !downMatch) {
          spanBelow = false;
        }
      }
      cx++;
    }
  }

  ctx.putImageData(img, 0, 0);
  return true;
}

export function drawBackgroundOnCtx(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgKind: BgKind,
  bgColor: string,
  bgImageEl?: HTMLImageElement | null
) {
  ctx.save();
  ctx.fillStyle = bgKind === "color" ? bgColor : "#ffffff";
  ctx.fillRect(0, 0, w, h);

  if (bgKind === "grid") {
    ctx.strokeStyle = "#dbeafe";
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (bgKind === "lined") {
    ctx.strokeStyle = "#bfdbfe";
    ctx.lineWidth = 1.5;
    for (let y = 40; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (bgKind === "dots") {
    ctx.fillStyle = "#cbd5e1";
    for (let x = 24; x < w; x += 28) {
      for (let y = 24; y < h; y += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (bgKind === "scenic") {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, "#bae6fd");
    sky.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.65);

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.16, Math.min(w, h) * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#bbf7d0";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.65);
    ctx.quadraticCurveTo(w * 0.3, h * 0.55, w * 0.6, h * 0.64);
    ctx.quadraticCurveTo(w * 0.85, h * 0.7, w, h * 0.6);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
  } else if (bgKind === "image" && bgImageEl) {
    ctx.drawImage(bgImageEl, 0, 0, w, h);
  }
  ctx.restore();
}

export function drawShapeOnCtx(
  ctx: CanvasRenderingContext2D,
  kind: ShapeKind,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor: string,
  fillColor: string,
  strokeWidth: number,
  useFill = true
) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (kind === "line") {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
  } else if (kind === "arrow") {
    const x2 = x + w;
    const y2 = y + h;
    const angle = Math.atan2(y2 - y, x2 - x);
    const headLen = Math.max(14, strokeWidth * 3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  } else if (kind === "circle") {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
    if (useFill && fillColor !== "transparent") ctx.fill();
    ctx.stroke();
  } else if (kind === "square" || kind === "rect") {
    const rx = w < 0 ? x + w : x;
    const ry = h < 0 ? y + h : y;
    const rw = Math.abs(w);
    const rh = kind === "square" ? rw : Math.abs(h);
    if (useFill && fillColor !== "transparent") ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeRect(rx, ry, rw, rh);
  } else if (kind === "triangle") {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    if (useFill && fillColor !== "transparent") ctx.fill();
    ctx.stroke();
  } else if (kind === "star") {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const outerR = Math.min(Math.abs(w), Math.abs(h)) / 2;
    const innerR = outerR * 0.45;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + r * Math.cos(a);
      const py = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (useFill && fillColor !== "transparent") ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawObjectOnCtx(ctx: CanvasRenderingContext2D, obj: CanvasObject) {
  ctx.save();
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((obj.rotation * Math.PI) / 180);

  if (obj.effectShadow) {
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 5;
  }

  let fillVal: string | CanvasGradient = obj.fillColor;
  if (obj.effectGradient && obj.fillColor !== "transparent") {
    const grad = ctx.createLinearGradient(-obj.width / 2, -obj.height / 2, obj.width / 2, obj.height / 2);
    grad.addColorStop(0, obj.fillColor);
    grad.addColorStop(1, "#ffda69");
    fillVal = grad;
  }

  if (obj.type === "shape" && obj.shapeKind) {
    ctx.fillStyle = fillVal;
    drawShapeOnCtx(
      ctx,
      obj.shapeKind,
      -obj.width / 2,
      -obj.height / 2,
      obj.width,
      obj.height,
      obj.strokeColor,
      obj.fillColor,
      obj.strokeWidth,
      obj.fillColor !== "transparent"
    );
  } else if (obj.type === "text" && obj.text) {
    const fSize = obj.fontSize || 36;
    ctx.font = `800 ${fSize}px ${obj.font || "Nunito, sans-serif"}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (obj.effectOutline) {
      ctx.lineWidth = Math.max(3, fSize * 0.12);
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText(obj.text, 0, 0);
    }
    ctx.fillStyle = obj.strokeColor;
    ctx.fillText(obj.text, 0, 0);
  } else if (obj.type === "sticker" && obj.emoji) {
    const size = Math.min(Math.abs(obj.width), Math.abs(obj.height)) * 0.82;
    ctx.font = `${size}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(obj.emoji, 0, 0);
  }
  ctx.restore();
}

/** Image processing operations on active raster canvas */
export function removeWhiteBg(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) {
      d[i + 3] = 0;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export function blurCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const temp = document.createElement("canvas");
  temp.width = canvas.width;
  temp.height = canvas.height;
  temp.getContext("2d")?.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.filter = "blur(2.5px)";
  ctx.drawImage(temp, 0, 0);
  ctx.restore();
}

export function sharpenCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        let k = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += s[((y + ky) * w + (x + kx)) * 4 + c] * kernel[k++];
          }
        }
        d[idx + c] = Math.max(0, Math.min(255, sum));
      }
      d[idx + 3] = s[idx + 3];
    }
  }
  ctx.putImageData(dst, 0, 0);
}

export function transformCanvas(
  canvas: HTMLCanvasElement,
  kind: "rotate90" | "flipH" | "flipV"
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const temp = document.createElement("canvas");
  temp.width = canvas.width;
  temp.height = canvas.height;
  temp.getContext("2d")?.drawImage(canvas, 0, 0);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  if (kind === "rotate90") ctx.rotate(Math.PI / 2);
  else if (kind === "flipH") ctx.scale(-1, 1);
  else if (kind === "flipV") ctx.scale(1, -1);
  ctx.drawImage(temp, -canvas.width / 2, -canvas.height / 2);
  ctx.restore();
}

export function renderCompositeCanvas(
  w: number,
  h: number,
  bgKind: BgKind,
  bgColor: string,
  bgImageEl: HTMLImageElement | null,
  layers: LayerItem[],
  layerCanvases: Record<string, HTMLCanvasElement | null>,
  templateId: string,
  objects: CanvasObject[]
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d")!;

  drawBackgroundOnCtx(ctx, w, h, bgKind, bgColor, bgImageEl);

  for (const layer of layers) {
    if (!layer.visible) continue;
    const lc = layerCanvases[layer.id];
    if (lc) ctx.drawImage(lc, 0, 0, w, h);
  }

  drawTemplateOutline(ctx, templateId, w, h);

  for (const obj of objects) {
    const owner = layers.find((l) => l.id === obj.layerId);
    if (owner && !owner.visible) continue;
    drawObjectOnCtx(ctx, obj);
  }
  return out;
}

/**
 * Pure TypeScript single-page PDF exporter (embeds composite JPEG stream cleanly).
 */
export function exportCanvasToPdf(canvas: HTMLCanvasElement, filename = "be-tap-ve.pdf") {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  const base64 = dataUrl.split(",")[1];
  const binStr = atob(base64);
  const imgBytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) imgBytes[i] = binStr.charCodeAt(i);

  const pageW = 842; // A4 landscape pt
  const pageH = Math.round((canvas.height / canvas.width) * pageW);
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;

  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let totalLen = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s);
    chunks.push(b);
    totalLen += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    totalLen += b.length;
  };

  pushStr("%PDF-1.4\n");

  offsets.push(totalLen);
  pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  offsets.push(totalLen);
  pushStr("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  offsets.push(totalLen);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(totalLen);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushStr("\nendstream\nendobj\n");

  offsets.push(totalLen);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefPos = totalLen;
  pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
  for (const off of offsets) {
    pushStr(off.toString().padStart(10, "0") + " 00000 n \n");
  }
  pushStr(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  const blob = new Blob(chunks as BlobPart[], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
