"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BgKind,
  BrushKind,
  CanvasObject,
  HistorySnapshot,
  LayerItem,
  LineStyle,
  ShapeKind,
  ToolId,
} from "./types";
import {
  blurCanvas,
  drawBackgroundOnCtx,
  drawObjectOnCtx,
  drawShapeOnCtx,
  drawTemplateOutline,
  exportCanvasToPdf,
  floodFill,
  getCanvasPoint,
  Point,
  removeWhiteBg,
  renderCompositeCanvas,
  rgbToHex,
  sharpenCanvas,
  transformCanvas,
} from "./canvasUtils";

interface DrawingStudioProps {
  onBack: () => void;
  onAwardStars?: (stars: number) => void;
}

const STORAGE_KEY = "bvh_drawing_studio_v1";

const PRESET_COLORS = [
  // Đỏ & Hồng
  "#991b1b", "#e74c3c", "#ff6b6b", "#ffb3ba", "#e84393", "#fd79a8",
  // Cam & Vàng
  "#d35400", "#f39c12", "#ffa94d", "#f1c40f", "#ffda69", "#fff3bf",
  // Xanh lá & Ngọc
  "#14532d", "#175e4c", "#27ae60", "#51cf66", "#a9e34b", "#16a085",
  // Xanh dương & Tím
  "#1e3a8a", "#2980b9", "#38bdf8", "#bae6fd", "#6336bf", "#a855f7",
  // Nâu, Xám, Đen & Trắng
  "#5c3d2e", "#8d6e63", "#d4a373", "#64748b", "#183d33", "#ffffff",
];

const STICKERS = ["🌟", "🐰", "🍎", "🌸", "🦋", "🚗", "🌈", "🎈", "🐱", "🐶", "👑", "🚀", "❤️", "⚽", "🍓", "🎵"];

const SHAPES: { id: ShapeKind; label: string; icon: string }[] = [
  { id: "line", label: "Đường thẳng", icon: "╱" },
  { id: "circle", label: "Hình tròn", icon: "◯" },
  { id: "square", label: "Hình vuông", icon: "□" },
  { id: "rect", label: "Chữ nhật", icon: "▭" },
  { id: "triangle", label: "Tam giác", icon: "△" },
  { id: "star", label: "Ngôi sao", icon: "★" },
  { id: "arrow", label: "Mũi tên", icon: "➜" },
];

const TEMPLATES = [
  { id: "none", label: "Trống" },
  { id: "apple", label: "Quả táo" },
  { id: "star", label: "Ngôi sao" },
  { id: "house", label: "Ngôi nhà" },
  { id: "fish", label: "Bạn cá" },
  { id: "car", label: "Xe ô tô" },
];

export default function DrawingStudio({ onBack }: DrawingStudioProps) {
  // Canvas dimensions & zoom
  const [canvasW, setCanvasW] = useState(1280);
  const [canvasH, setCanvasH] = useState(720);
  const [customW, setCustomW] = useState(1280);
  const [customH, setCustomH] = useState(720);
  const [keepAspect, setKeepAspect] = useState(true);
  const [zoom, setZoom] = useState(0.65);

  // Panels (responsive mobile toggle)
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  // Active Tool & Settings
  const [tool, setTool] = useState<ToolId>("draw");
  const [brushKind, setBrushKind] = useState<BrushKind>("brush");
  const [lineStyle, setLineStyle] = useState<LineStyle>("solid");
  const [brushSize, setBrushSize] = useState(14);
  const [opacity, setOpacity] = useState(1);
  const [strokeColor, setStrokeColor] = useState("#e74c3c");
  const [fillColor, setFillColor] = useState("#ffda69");
  const [recentColors, setRecentColors] = useState<string[]>(["#e74c3c", "#2980b9", "#27ae60"]);
  const [favColors, setFavColors] = useState<string[]>(["#6336bf", "#ffda69"]);

  // Shape / Text / Sticker tool options
  const [shapeKind, setShapeKind] = useState<ShapeKind>("star");
  const [textDraft, setTextDraft] = useState("Bé Vui Học");
  const [textFont, setTextFont] = useState("Nunito, sans-serif");
  const [textSize, setTextSize] = useState(44);
  const [selectedSticker, setSelectedSticker] = useState("🌟");
  const [effectShadow, setEffectShadow] = useState(false);
  const [effectOutline, setEffectOutline] = useState(false);
  const [effectGradient, setEffectGradient] = useState(false);

  // Layers & Objects
  const [layers, setLayers] = useState<LayerItem[]>([
    { id: "layer-1", name: "Lớp vẽ 1", visible: true, locked: false },
  ]);
  const [activeLayerId, setActiveLayerId] = useState("layer-1");
  const [objects, setObjects] = useState<CanvasObject[]>([]);
  const [selectedObjId, setSelectedObjId] = useState<string | null>(null);

  // Background & Template
  const [bgKind, setBgKind] = useState<BgKind>("white");
  const [bgColor, setBgColor] = useState("#fff9ea");
  const [templateId, setTemplateId] = useState("apple");
  const bgImageElRef = useRef<HTMLImageElement | null>(null);
  const [bgImageVersion, setBgImageVersion] = useState(0);

  // Status toast
  const [statusMsg, setStatusMsg] = useState("Sẵn sàng vẽ! Chọn công cụ hoặc tô màu hình.");

  // Refs for canvases & pointer tracking
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const templateCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const layerCanvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});
  const stageViewportRef = useRef<HTMLDivElement | null>(null);

  const activePointerIdRef = useRef<number | null>(null);
  const lastPtRef = useRef<Point | null>(null);
  const shapeStartRef = useRef<Point | null>(null);
  const wavePhaseRef = useRef(0);

  // Object drag/resize/rotate state
  const objActionRef = useRef<{
    mode: "move" | "resize" | "rotate";
    objId: string;
    startPt: Point;
    origObj: CanvasObject;
  } | null>(null);

  // Undo / Redo Stacks
  const historyRef = useRef<HistorySnapshot[]>([]);
  const historyIdxRef = useRef(-1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Auto-fit zoom on initial mount
  useEffect(() => {
    const updateFitZoom = () => {
      if (window.innerWidth < 768) {
        setShowLeftPanel(false);
        setShowRightPanel(false);
        setZoom(Math.max(0.24, Math.min(0.5, (window.innerWidth - 36) / canvasW)));
      } else {
        setShowLeftPanel(true);
        setShowRightPanel(true);
        const availW = window.innerWidth - Math.min(640, window.innerWidth * 0.38) - 48;
        const availH = window.innerHeight - 120;
        const fit = Math.min(availW / canvasW, availH / canvasH, 1.35);
        setZoom(Math.max(0.35, Number(fit.toFixed(2))));
      }
    };
    updateFitZoom();
  }, [canvasW, canvasH]);

  const pickColor = (hex: string) => {
    setStrokeColor(hex);
    setRecentColors((prev) => [hex, ...prev.filter((c) => c !== hex)].slice(0, 6));
  };

  // Snapshot & Auto-save
  const captureSnapshot = useCallback((): HistorySnapshot => {
    const layerDataUrls: Record<string, string> = {};
    for (const l of layers) {
      const c = layerCanvasRefs.current[l.id];
      if (c) layerDataUrls[l.id] = c.toDataURL("image/png");
    }
    return {
      layerDataUrls,
      layers: JSON.parse(JSON.stringify(layers)),
      objects: JSON.parse(JSON.stringify(objects)),
      bgKind,
      bgColor,
      templateId,
    };
  }, [layers, objects, bgKind, bgColor, templateId]);

  const pushHistory = useCallback(() => {
    const snap = captureSnapshot();
    const nextStack = historyRef.current.slice(0, historyIdxRef.current + 1);
    nextStack.push(snap);
    if (nextStack.length > 25) nextStack.shift();
    historyRef.current = nextStack;
    historyIdxRef.current = nextStack.length - 1;
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...snap, canvasW, canvasH }));
    } catch {
      // ignore quota errors
    }
  }, [captureSnapshot, canvasW, canvasH]);

  const restoreSnapshot = useCallback((snap: HistorySnapshot) => {
    setLayers(snap.layers);
    setObjects(snap.objects);
    setBgKind(snap.bgKind);
    setBgColor(snap.bgColor);
    setTemplateId(snap.templateId);
    setTimeout(() => {
      for (const l of snap.layers) {
        const c = layerCanvasRefs.current[l.id];
        const url = snap.layerDataUrls[l.id];
        if (c && url) {
          const img = new Image();
          img.onload = () => {
            const ctx = c.getContext("2d");
            if (ctx) {
              ctx.clearRect(0, 0, c.width, c.height);
              ctx.drawImage(img, 0, 0, c.width, c.height);
            }
          };
          img.src = url;
        }
      }
    }, 30);
  }, []);

  const handleUndo = useCallback(() => {
    if (historyIdxRef.current <= 0) return;
    historyIdxRef.current -= 1;
    restoreSnapshot(historyRef.current[historyIdxRef.current]);
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
    setStatusMsg("Đã hoàn tác (Undo)");
  }, [restoreSnapshot]);

  const handleRedo = useCallback(() => {
    if (historyIdxRef.current >= historyRef.current.length - 1) return;
    historyIdxRef.current += 1;
    restoreSnapshot(historyRef.current[historyIdxRef.current]);
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
    setStatusMsg("Đã làm lại (Redo)");
  }, [restoreSnapshot]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y / Delete
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if (e.key === "Delete" && selectedObjId) {
        setObjects((prev) => prev.filter((o) => o.id !== selectedObjId));
        setSelectedObjId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, selectedObjId]);

  // Restore auto-saved project on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.layers && parsed.layerDataUrls) {
          if (parsed.canvasW && parsed.canvasH) {
            setCanvasW(parsed.canvasW);
            setCanvasH(parsed.canvasH);
          }
          restoreSnapshot(parsed);
          historyRef.current = [parsed];
          historyIdxRef.current = 0;
          return;
        }
      }
    } catch {
      // ignore
    }
    setTimeout(() => pushHistory(), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw background canvas
  useEffect(() => {
    const bgc = bgCanvasRef.current;
    if (!bgc) return;
    const ctx = bgc.getContext("2d");
    if (!ctx) return;
    drawBackgroundOnCtx(ctx, canvasW, canvasH, bgKind, bgColor, bgImageElRef.current);
  }, [canvasW, canvasH, bgKind, bgColor, bgImageVersion]);

  // Redraw template canvas
  useEffect(() => {
    const tc = templateCanvasRef.current;
    if (!tc) return;
    const ctx = tc.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvasW, canvasH);
    drawTemplateOutline(ctx, templateId, canvasW, canvasH);
  }, [canvasW, canvasH, templateId]);

  const getActiveLayer = () => layers.find((l) => l.id === activeLayerId);

  const drawSegment = (
    ctx: CanvasRenderingContext2D,
    p1: Point,
    p2: Point,
    isEraser: boolean
  ) => {
    ctx.save();
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
      ctx.lineWidth = brushSize * 1.5;
      ctx.globalAlpha = 1;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = strokeColor;
      ctx.globalAlpha = brushKind === "marker" ? Math.min(0.65, opacity) : opacity;
      ctx.lineWidth =
        brushKind === "pencil"
          ? Math.max(2, brushSize * 0.45)
          : brushKind === "marker"
            ? brushSize * 1.5
            : brushSize;
    }
    ctx.lineCap = brushKind === "marker" ? "square" : "round";
    ctx.lineJoin = "round";

    if (!isEraser && lineStyle === "dashed") {
      ctx.setLineDash([brushSize * 1.6, brushSize * 1.1]);
    } else if (!isEraser && lineStyle === "dotted") {
      ctx.setLineDash([2, brushSize * 1.3]);
    } else {
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    if (!isEraser && lineStyle === "wavy") {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(2, Math.ceil(dist / 4));
      const nx = dist > 0 ? -dy / dist : 0;
      const ny = dist > 0 ? dx / dist : 0;
      ctx.moveTo(p1.x, p1.y);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        wavePhaseRef.current += 0.6;
        const amp = Math.sin(wavePhaseRef.current) * Math.max(4, brushSize * 0.45);
        ctx.lineTo(p1.x + dx * t + nx * amp, p1.y + dy * t + ny * amp);
      }
    } else {
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Unified Pointer Handlers on Interactive Stage Canvas
  const handleStagePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== null) return;
    if (e.pointerType === "touch" && (e.width > 48 || e.height > 48)) return;

    const preview = previewCanvasRef.current;
    if (!preview) return;
    const pt = getCanvasPoint(e, preview, true);

    // Eyedropper tool works even on locked layers
    if (tool === "eyedropper") {
      const comp = renderCompositeCanvas(
        canvasW,
        canvasH,
        bgKind,
        bgColor,
        bgImageElRef.current,
        layers,
        layerCanvasRefs.current,
        templateId,
        objects
      );
      const px = comp.getContext("2d")?.getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data;
      if (px) {
        const hex = rgbToHex(px[0], px[1], px[2]);
        pickColor(hex);
        setTool("draw");
        setStatusMsg(`Đã lấy màu ${hex}`);
      }
      return;
    }

    // Object selection / placement
    if (tool === "select") {
      setSelectedObjId(null);
      return;
    }

    if (tool === "text") {
      const newObj: CanvasObject = {
        id: `obj-${Date.now()}`,
        type: "text",
        layerId: activeLayerId,
        x: Math.max(20, Math.min(canvasW - 220, pt.x - 100)),
        y: Math.max(20, Math.min(canvasH - 70, pt.y - 30)),
        width: 220,
        height: 64,
        rotation: 0,
        strokeColor,
        fillColor,
        strokeWidth: 2,
        text: textDraft || "Bé Vui Học",
        font: textFont,
        fontSize: textSize,
        effectShadow,
        effectOutline,
      };
      setObjects((prev) => [...prev, newObj]);
      setSelectedObjId(newObj.id);
      setTool("select");
      setTimeout(() => pushHistory(), 30);
      setStatusMsg("Đã chèn chữ! Kéo để di chuyển hoặc bấm đúp để sửa.");
      return;
    }

    if (tool === "sticker") {
      const newObj: CanvasObject = {
        id: `obj-${Date.now()}`,
        type: "sticker",
        layerId: activeLayerId,
        x: Math.max(10, Math.min(canvasW - 100, pt.x - 48)),
        y: Math.max(10, Math.min(canvasH - 100, pt.y - 48)),
        width: 96,
        height: 96,
        rotation: 0,
        strokeColor,
        fillColor,
        strokeWidth: 2,
        emoji: selectedSticker,
        effectShadow,
      };
      setObjects((prev) => [...prev, newObj]);
      setSelectedObjId(newObj.id);
      setTool("select");
      setTimeout(() => pushHistory(), 30);
      setStatusMsg("Đã dán sticker! Kéo góc để phóng to/thu nhỏ.");
      return;
    }

    const activeLayer = getActiveLayer();
    if (!activeLayer || activeLayer.locked || !activeLayer.visible) {
      setStatusMsg("Lớp đang bị khóa hoặc ẩn! Hãy mở khóa/hiện lớp ở bảng bên phải.");
      return;
    }
    const targetCanvas = layerCanvasRefs.current[activeLayerId];
    const targetCtx = targetCanvas?.getContext("2d");
    if (!targetCanvas || !targetCtx) return;

    // Flood Fill
    if (tool === "fill") {
      const filled = floodFill(targetCtx, pt.x, pt.y, strokeColor, 36, templateId);
      if (filled) {
        pushHistory();
        setStatusMsg("Đã tô màu vùng kín!");
      } else {
        setStatusMsg("Hãy chạm vào bên trong vùng cần tô màu nhé!");
      }
      return;
    }

    // Draw / Eraser / Shape start
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === "shape") {
      shapeStartRef.current = pt;
    } else if (tool === "draw" || tool === "eraser") {
      lastPtRef.current = pt;
      drawSegment(targetCtx, pt, { x: pt.x + 0.01, y: pt.y + 0.01 }, tool === "eraser");
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointerIdRef.current) return;
    const preview = previewCanvasRef.current;
    if (!preview) return;
    const pt = getCanvasPoint(e, preview, true);

    if (tool === "shape" && shapeStartRef.current) {
      const pctx = preview.getContext("2d");
      if (!pctx) return;
      pctx.clearRect(0, 0, canvasW, canvasH);
      const s = shapeStartRef.current;
      drawShapeOnCtx(
        pctx,
        shapeKind,
        s.x,
        s.y,
        pt.x - s.x,
        pt.y - s.y,
        strokeColor,
        fillColor,
        Math.max(3, brushSize * 0.45),
        true
      );
      return;
    }

    if ((tool === "draw" || tool === "eraser") && lastPtRef.current) {
      const targetCanvas = layerCanvasRefs.current[activeLayerId];
      const targetCtx = targetCanvas?.getContext("2d");
      if (!targetCtx) return;
      drawSegment(targetCtx, lastPtRef.current, pt, tool === "eraser");
      lastPtRef.current = pt;
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointerIdRef.current) return;
    activePointerIdRef.current = null;

    const preview = previewCanvasRef.current;
    if (tool === "shape" && shapeStartRef.current && preview) {
      const pt = getCanvasPoint(e, preview, true);
      const s = shapeStartRef.current;
      preview.getContext("2d")?.clearRect(0, 0, canvasW, canvasH);
      const w = pt.x - s.x;
      const h = pt.y - s.y;
      if (Math.hypot(w, h) > 6) {
        const newShape: CanvasObject = {
          id: `obj-${Date.now()}`,
          type: "shape",
          layerId: activeLayerId,
          x: Math.min(s.x, pt.x),
          y: Math.min(s.y, pt.y),
          width: Math.max(20, Math.abs(w)),
          height: shapeKind === "square" ? Math.max(20, Math.abs(w)) : Math.max(20, Math.abs(h)),
          rotation: 0,
          strokeColor,
          fillColor,
          strokeWidth: Math.max(3, brushSize * 0.45),
          shapeKind,
          effectShadow,
          effectOutline,
          effectGradient,
        };
        setObjects((prev) => [...prev, newShape]);
        setSelectedObjId(newShape.id);
      }
      shapeStartRef.current = null;
      setTimeout(() => pushHistory(), 30);
    } else if (tool === "draw" || tool === "eraser") {
      lastPtRef.current = null;
      pushHistory();
    }
  };

  // Vector Object Manipulation (Select / Move / Resize / Rotate)
  const handleObjPointerDown = (
    e: React.PointerEvent,
    obj: CanvasObject,
    mode: "move" | "resize" | "rotate"
  ) => {
    e.stopPropagation();
    setSelectedObjId(obj.id);
    const preview = previewCanvasRef.current;
    if (!preview) return;
    const pt = getCanvasPoint(e, preview, false);
    objActionRef.current = {
      mode,
      objId: obj.id,
      startPt: pt,
      origObj: { ...obj },
    };
  };

  const handleGlobalObjPointerMove = (e: React.PointerEvent) => {
    const act = objActionRef.current;
    const preview = previewCanvasRef.current;
    if (!act || !preview) return;
    const pt = getCanvasPoint(e, preview, false);
    const dx = pt.x - act.startPt.x;
    const dy = pt.y - act.startPt.y;

    setObjects((prev) =>
      prev.map((o) => {
        if (o.id !== act.objId) return o;
        if (act.mode === "move") {
          return {
            ...o,
            x: Math.max(0, Math.min(canvasW - o.width, act.origObj.x + dx)),
            y: Math.max(0, Math.min(canvasH - o.height, act.origObj.y + dy)),
          };
        }
        if (act.mode === "resize") {
          return {
            ...o,
            width: Math.max(32, act.origObj.width + dx),
            height: Math.max(32, act.origObj.height + dy),
          };
        }
        if (act.mode === "rotate") {
          const cx = act.origObj.x + act.origObj.width / 2;
          const cy = act.origObj.y + act.origObj.height / 2;
          const angle = (Math.atan2(pt.y - cy, pt.x - cx) * 180) / Math.PI + 90;
          return { ...o, rotation: Math.round(angle) };
        }
        return o;
      })
    );
  };

  const handleGlobalObjPointerUp = () => {
    if (objActionRef.current) {
      objActionRef.current = null;
      pushHistory();
    }
  };

  // Layer Actions
  const addLayer = () => {
    const id = `layer-${Date.now()}`;
    setLayers((prev) => [...prev, { id, name: `Lớp vẽ ${prev.length + 1}`, visible: true, locked: false }]);
    setActiveLayerId(id);
    setTimeout(() => pushHistory(), 40);
  };

  const deleteLayer = (id: string) => {
    if (layers.length <= 1) return;
    const next = layers.filter((l) => l.id !== id);
    setLayers(next);
    setObjects((prev) => prev.filter((o) => o.layerId !== id));
    if (activeLayerId === id) setActiveLayerId(next[next.length - 1].id);
    setTimeout(() => pushHistory(), 40);
  };

  const moveLayer = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= layers.length) return;
    const copy = [...layers];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setLayers(copy);
    setTimeout(() => pushHistory(), 40);
  };

  // Image Processing on Active Layer
  const applyLayerFilter = (kind: "rmbg" | "blur" | "sharpen" | "rot90" | "flipH" | "flipV") => {
    const c = layerCanvasRefs.current[activeLayerId];
    if (!c) return;
    if (kind === "rmbg") removeWhiteBg(c);
    else if (kind === "blur") blurCanvas(c);
    else if (kind === "sharpen") sharpenCanvas(c);
    else if (kind === "rot90") transformCanvas(c, "rotate90");
    else if (kind === "flipH") transformCanvas(c, "flipH");
    else if (kind === "flipV") transformCanvas(c, "flipV");
    pushHistory();
    setStatusMsg("Đã áp dụng xử lý ảnh lên lớp đang chọn!");
  };

  // Export & Save
  const getComposite = () =>
    renderCompositeCanvas(
      canvasW,
      canvasH,
      bgKind,
      bgColor,
      bgImageElRef.current,
      layers,
      layerCanvasRefs.current,
      templateId,
      objects
    );

  const handleExportPng = () => {
    const comp = getComposite();
    const url = comp.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `be-tap-ve-${Date.now()}.png`;
    a.click();
    setStatusMsg("Đã tải xuống ảnh PNG chất lượng cao!");
  };

  const handleExportPdf = () => {
    const comp = getComposite();
    exportCanvasToPdf(comp, `be-tap-ve-${Date.now()}.pdf`);
    setStatusMsg("Đã xuất file PDF!");
  };

  const handlePrint = () => {
    const comp = getComposite();
    const url = comp.toDataURL("image/png");
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(
        `<html><head><title>In tranh Bé Tập Vẽ</title></head><body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;"><img src="${url}" style="max-width:100%;max-height:100%;" onload="window.print();"/></body></html>`
      );
      win.document.close();
    }
  };

  const handleSaveProjectJson = () => {
    const snap = { ...captureSnapshot(), canvasW, canvasH };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `du-an-be-tap-ve-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMsg("Đã lưu tệp dự án (.json)!");
  };

  const handleLoadProjectJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.canvasW && parsed.canvasH) {
          setCanvasW(parsed.canvasW);
          setCanvasH(parsed.canvasH);
        }
        restoreSnapshot(parsed);
        setStatusMsg("Đã mở lại dự án thành công!");
      } catch {
        setStatusMsg("Tệp dự án không hợp lệ!");
      }
    };
    reader.readAsText(file);
  };

  const handleUploadBgImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        bgImageElRef.current = img;
        setBgKind("image");
        setBgImageVersion((v) => v + 1);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleClearActiveLayer = () => {
    if (!window.confirm("Bé có chắc muốn xóa toàn bộ nét vẽ trên lớp hiện tại không?")) return;
    const c = layerCanvasRefs.current[activeLayerId];
    c?.getContext("2d")?.clearRect(0, 0, canvasW, canvasH);
    setObjects((prev) => prev.filter((o) => o.layerId !== activeLayerId));
    pushHistory();
    setStatusMsg("Đã làm sạch lớp đang chọn.");
  };

  const applyCanvasSize = (w: number, h: number) => {
    const snap = captureSnapshot();
    setCanvasW(w);
    setCanvasH(h);
    setCustomW(w);
    setCustomH(h);
    setTimeout(() => restoreSnapshot(snap), 40);
    setStatusMsg(`Đã đổi kích thước canvas: ${w} × ${h}`);
  };

  const TOP_TOOLS: { id: ToolId; icon: string; label: string }[] = [
    { id: "select", icon: "👆", label: "Chọn" },
    { id: "draw", icon: "✏️", label: "Vẽ" },
    { id: "fill", icon: "💧", label: "Tô màu" },
    { id: "eraser", icon: "🧼", label: "Tẩy" },
    { id: "shape", icon: "⭐", label: "Hình dạng" },
    { id: "text", icon: "🔤", label: "Chữ" },
    { id: "sticker", icon: "🎭", label: "Sticker" },
    { id: "eyedropper", icon: "💉", label: "Lấy màu" },
  ];

  return (
    <div
      onPointerMove={handleGlobalObjPointerMove}
      onPointerUp={handleGlobalObjPointerUp}
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#f3edff",
        userSelect: "none",
        WebkitUserSelect: "none",
        overflow: "hidden",
      }}
    >
      {/* II. TOP TOOLBAR */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "6px 10px",
          background: "#ffffff",
          borderBottom: "2px solid #e2d4fa",
          flexWrap: "wrap",
          flexShrink: 0,
          zIndex: 20,
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="bvh-btn-surface px-2.5 py-1 text-xs"
          style={{ height: "34px" }}
        >
          ← Quay lại
        </button>

        {/* Primary 8 Tools */}
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {TOP_TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTool(t.id);
                setStatusMsg(`Đang chọn công cụ: ${t.label}`);
              }}
              className={tool === t.id ? "bvh-btn-primary px-2.5 py-1 text-xs" : "bvh-btn-surface px-2.5 py-1 text-xs"}
              style={{ height: "34px" }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Undo / Redo */}
        <div style={{ display: "flex", gap: "4px", marginLeft: "auto" }}>
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            title="Hoàn tác (Ctrl+Z)"
            className="bvh-btn-surface px-2 py-1 text-xs"
            style={{ height: "34px", opacity: canUndo ? 1 : 0.45 }}
          >
            ↩ Hoàn tác
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={handleRedo}
            title="Làm lại (Ctrl+Y)"
            className="bvh-btn-surface px-2 py-1 text-xs"
            style={{ height: "34px", opacity: canRedo ? 1 : 0.45 }}
          >
            ↪ Làm lại
          </button>

          {/* Zoom Controls */}
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.1).toFixed(2))))}
            className="bvh-btn-surface px-2 py-1 text-xs"
            style={{ height: "34px" }}
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              const fit = Math.min(
                (window.innerWidth - 500) / canvasW,
                (window.innerHeight - 130) / canvasH,
                1
              );
              setZoom(Math.max(0.3, Number(fit.toFixed(2))));
            }}
            title="Đưa về trung tâm"
            className="bvh-btn-surface px-2 py-1 text-xs"
            style={{ height: "34px" }}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
            className="bvh-btn-surface px-2 py-1 text-xs"
            style={{ height: "34px" }}
          >
            +
          </button>

          {/* Mobile Panel Toggles (hidden on desktop >= 1024px) */}
          <button
            type="button"
            onClick={() => setShowLeftPanel((v) => !v)}
            className="bvh-btn-surface px-2 py-1 text-xs d-lg-none"
            style={{ height: "34px" }}
          >
            🎨 Bút/Màu
          </button>
          <button
            type="button"
            onClick={() => setShowRightPanel((v) => !v)}
            className="bvh-btn-surface px-2 py-1 text-xs d-lg-none"
            style={{ height: "34px" }}
          >
            📑 Lớp/Lưu
          </button>
        </div>
      </div>

      {/* BODY: LEFT PANEL + CENTER CANVAS + RIGHT PANEL */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", overflow: "hidden", position: "relative" }}>
        {/* III. LEFT PANEL */}
        {showLeftPanel && (
          <aside
            style={{
              width: "clamp(260px, 19vw, 330px)",
              boxSizing: "border-box",
              flexShrink: 0,
              background: "#ffffff",
              borderRight: "2px solid #e2d4fa",
              padding: "12px",
              overflowY: "auto",
              overflowX: "hidden",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              fontSize: "0.82rem",
              zIndex: 15,
            }}
          >
            {/* Hình mẫu tô */}
            <div>
              <div style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf", marginBottom: "4px" }}>
                HÌNH MẪU TÔ MÀU
              </div>
              <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                {TEMPLATES.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => {
                      setTemplateId(tp.id);
                      setStatusMsg(`Hình mẫu: ${tp.label}`);
                    }}
                    className={templateId === tp.id ? "bvh-btn-teal px-2 py-1 text-[11px]" : "bvh-btn-surface px-2 py-1 text-[11px]"}
                  >
                    {tp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bảng màu */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "6px" }}>
                DẢI MÀU PHONG PHÚ ({PRESET_COLORS.length} MÀU)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "5px" }}>
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Màu ${c}`}
                    onClick={() => pickColor(c)}
                    style={{
                      width: "100%",
                      aspectRatio: "1 / 1",
                      maxWidth: "32px",
                      borderRadius: "999px",
                      background: c,
                      border: strokeColor === c ? "3px solid #6336bf" : "1.5px solid #cbd5e1",
                      boxShadow: strokeColor === c ? "0 0 0 2px #ffda69" : "none",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
              {/* Dải màu cầu vồng liên tục + Custom Color Picker */}
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px" }}>
                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    const hue = Math.round(ratio * 360);
                    // Convert HSL(hue, 90%, 50%) to hex
                    const s = 0.9, l = 0.5;
                    const a = s * Math.min(l, 1 - l);
                    const f = (n: number) => {
                      const k = (n + hue / 30) % 12;
                      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
                      return Math.round(255 * color).toString(16).padStart(2, "0");
                    };
                    pickColor(`#${f(0)}${f(8)}${f(4)}`);
                  }}
                  title="Chạm vào dải cầu vồng để chọn màu bất kỳ"
                  style={{
                    flex: 1,
                    height: "22px",
                    borderRadius: "999px",
                    background: "linear-gradient(90deg, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)",
                    border: "1.5px solid #cbd5e1",
                    cursor: "crosshair",
                  }}
                />
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => pickColor(e.target.value)}
                  title="Chọn màu tùy chỉnh"
                  style={{ width: "30px", height: "26px", border: "none", padding: 0, cursor: "pointer" }}
                />
              </div>

              {/* Màu gần đây & Yêu thích */}
              <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "6px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "10px", fontWeight: 700, color: "#60546f" }}>Gần đây:</span>
                {recentColors.map((c) => (
                  <button
                    key={`rec-${c}`}
                    type="button"
                    onClick={() => setStrokeColor(c)}
                    style={{ width: "16px", height: "16px", borderRadius: "4px", background: c, border: "1px solid #cbd5e1" }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setFavColors((prev) => Array.from(new Set([strokeColor, ...prev])).slice(0, 6))}
                  style={{ fontSize: "10px", fontWeight: 800, color: "#6336bf", background: "#f3edff", borderRadius: "6px", border: "none", padding: "2px 6px", cursor: "pointer" }}
                >
                  + Lưu màu
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                <span style={{ fontSize: "10px", fontWeight: 700, color: "#60546f" }}>Yêu thích:</span>
                {favColors.map((c) => (
                  <button
                    key={`fav-${c}`}
                    type="button"
                    onClick={() => setStrokeColor(c)}
                    style={{ width: "16px", height: "16px", borderRadius: "4px", background: c, border: "1px solid #6336bf" }}
                  />
                ))}
              </div>
            </div>

            {/* Cỡ bút & Độ mờ */}
            <div>
              <div style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf", marginBottom: "4px" }}>
                CỠ BÚT ({brushSize}px) &amp; ĐỘ MỜ ({Math.round(opacity * 100)}%)
              </div>
              <div style={{ display: "flex", gap: "4px", marginBottom: "4px" }}>
                {[4, 10, 18, 30].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setBrushSize(sz)}
                    className="bvh-btn-surface"
                    style={{ flex: 1, fontSize: "11px", padding: "3px", background: brushSize === sz ? "#ffda69" : "#fff" }}
                  >
                    {sz}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Math.max(1, Math.min(80, Number(e.target.value) || 4)))}
                  style={{ width: "44px", fontSize: "11px", border: "1px solid #cbd5e1", borderRadius: "6px", textAlign: "center" }}
                />
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                style={{ width: "100%" }}
              />
            </div>

            {/* Loại bút & Kiểu nét */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "5px" }}>
                LOẠI BÚT &amp; KIỂU NÉT
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "5px", marginBottom: "5px" }}>
                {(
                  [
                    ["pencil", "Chì"],
                    ["brush", "Lông"],
                    ["marker", "Dạ"],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBrushKind(id)}
                    className="bvh-btn-surface"
                    style={{ fontSize: "0.78rem", padding: "5px 4px", background: brushKind === id ? "#dff0d7" : "#fff" }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "5px" }}>
                {(
                  [
                    ["solid", "Nét liền"],
                    ["dashed", "Nét đứt"],
                    ["dotted", "Nét chấm"],
                    ["wavy", "Lượn sóng"],
                  ] as const
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLineStyle(id)}
                    className="bvh-btn-surface"
                    style={{ fontSize: "0.76rem", padding: "5px 4px", background: lineStyle === id ? "#dff2fc" : "#fff" }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-options for Shape / Text / Sticker */}
            {tool === "shape" && (
              <div>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf", marginBottom: "4px" }}>
                  CHỌN HÌNH DẠNG &amp; MÀU NỀN
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "4px" }}>
                  {SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShapeKind(s.id)}
                      className="bvh-btn-surface"
                      style={{ fontSize: "11px", padding: "4px", background: shapeKind === s.id ? "#ffda69" : "#fff" }}
                    >
                      {s.icon} {s.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px", fontSize: "11px", fontWeight: 700 }}>
                  <span>Màu nền hình:</span>
                  <input type="color" value={fillColor === "transparent" ? "#ffda69" : fillColor} onChange={(e) => setFillColor(e.target.value)} />
                  <button type="button" onClick={() => setFillColor("transparent")} style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "6px", border: "1px solid #cbd5e1" }}>
                    Trong suốt
                  </button>
                </div>
              </div>
            )}

            {tool === "text" && (
              <div>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf", marginBottom: "4px" }}>
                  NHẬP VĂN BẢN (CHẠM LÊN CANVAS)
                </div>
                <input
                  type="text"
                  value={textDraft}
                  onChange={(e) => setTextDraft(e.target.value)}
                  style={{ width: "100%", padding: "5px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "12px", marginBottom: "4px" }}
                />
                <select
                  value={textFont}
                  onChange={(e) => setTextFont(e.target.value)}
                  style={{ width: "100%", padding: "4px", borderRadius: "8px", fontSize: "11px", marginBottom: "4px" }}
                >
                  <option value="Nunito, sans-serif">Nunito (Tròn đáng yêu)</option>
                  <option value="Georgia, serif">Georgia (Cổ điển)</option>
                  <option value="monospace">Monospace (Hiện đại)</option>
                </select>
                <input
                  type="number"
                  min={16}
                  max={120}
                  value={textSize}
                  onChange={(e) => setTextSize(Number(e.target.value) || 36)}
                  style={{ width: "100%", padding: "4px", borderRadius: "8px", border: "1px solid #cbd5e1", fontSize: "11px" }}
                />
              </div>
            )}

            {tool === "sticker" && (
              <div>
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf", marginBottom: "4px" }}>
                  STICKER &amp; BIỂU TƯỢNG (CHẠM CANVAS)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px" }}>
                  {STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSelectedSticker(st)}
                      style={{
                        fontSize: "20px",
                        padding: "4px",
                        borderRadius: "8px",
                        border: selectedSticker === st ? "2px solid #6336bf" : "1px solid #e2e8f0",
                        background: selectedSticker === st ? "#f3edff" : "#fff",
                        cursor: "pointer",
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Hiệu ứng & Xử lý ảnh */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "5px" }}>
                HIỆU ỨNG &amp; XỬ LÝ ẢNH
              </div>
              <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", marginBottom: "6px" }}>
                <button type="button" onClick={() => setEffectShadow((v) => !v)} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "4px 8px", background: effectShadow ? "#ffda69" : "#fff" }}>
                  Bóng đổ
                </button>
                <button type="button" onClick={() => setEffectOutline((v) => !v)} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "4px 8px", background: effectOutline ? "#ffda69" : "#fff" }}>
                  Viền ngoài
                </button>
                <button type="button" onClick={() => setEffectGradient((v) => !v)} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "4px 8px", background: effectGradient ? "#ffda69" : "#fff" }}>
                  Gradient
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "5px" }}>
                <button type="button" onClick={() => applyLayerFilter("rmbg")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Xóa nền</button>
                <button type="button" onClick={() => applyLayerFilter("blur")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Làm mờ</button>
                <button type="button" onClick={() => applyLayerFilter("sharpen")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Làm nét</button>
                <button type="button" onClick={() => applyLayerFilter("rot90")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Xoay 90°</button>
                <button type="button" onClick={() => applyLayerFilter("flipH")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Lật ngang</button>
                <button type="button" onClick={() => applyLayerFilter("flipV")} className="bvh-btn-surface" style={{ fontSize: "0.72rem", padding: "5px 4px" }}>Lật dọc</button>
              </div>
            </div>
          </aside>
        )}

        {/* CENTER MULTI-LAYER CANVAS STAGE */}
        <main
          ref={stageViewportRef}
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            background: "#e9e2f8",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "relative",
              width: `${canvasW * zoom}px`,
              height: `${canvasH * zoom}px`,
              flexShrink: 0,
              boxShadow: "0 12px 32px rgba(37, 24, 61, 0.2)",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#ffffff",
            }}
          >
            {/* 1. Background Layer */}
            <canvas
              ref={bgCanvasRef}
              width={canvasW}
              height={canvasH}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
            />

            {/* 2. Raster Layers */}
            {layers.map((layer) => (
              <canvas
                key={layer.id}
                ref={(el) => {
                  layerCanvasRefs.current[layer.id] = el;
                }}
                width={canvasW}
                height={canvasH}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  display: layer.visible ? "block" : "none",
                  pointerEvents: "none",
                }}
              />
            ))}

            {/* 3. Template Outline Layer */}
            <canvas
              ref={templateCanvasRef}
              width={canvasW}
              height={canvasH}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
            />

            {/* 4. Interactive Preview & Drawing Input Layer */}
            <canvas
              ref={previewCanvasRef}
              width={canvasW}
              height={canvasH}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                touchAction: "none",
                cursor:
                  tool === "fill"
                    ? "cell"
                    : tool === "eyedropper"
                      ? "crosshair"
                      : tool === "select"
                        ? "default"
                        : "crosshair",
              }}
            />

            {/* 5. Vector Objects Layer (Shapes, Text, Stickers with Select/Move/Resize/Rotate) */}
            {objects.map((obj) => {
              const owner = layers.find((l) => l.id === obj.layerId);
              if (owner && !owner.visible) return null;
              const isSelected = selectedObjId === obj.id;
              return (
                <div
                  key={obj.id}
                  onPointerDown={(e) => handleObjPointerDown(e, obj, "move")}
                  onDoubleClick={() => {
                    if (obj.type === "text") {
                      const edited = window.prompt("Chỉnh sửa chữ:", obj.text || "");
                      if (edited !== null) {
                        setObjects((prev) => prev.map((o) => (o.id === obj.id ? { ...o, text: edited } : o)));
                        pushHistory();
                      }
                    }
                  }}
                  style={{
                    position: "absolute",
                    left: `${obj.x * zoom}px`,
                    top: `${obj.y * zoom}px`,
                    width: `${obj.width * zoom}px`,
                    height: `${obj.height * zoom}px`,
                    transform: `rotate(${obj.rotation}deg)`,
                    border: isSelected ? "2px dashed #6336bf" : "none",
                    pointerEvents: tool === "select" || isSelected ? "auto" : "none",
                    cursor: "move",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {/* Render Object SVG/Content */}
                  {obj.type === "text" && (
                    <span
                      style={{
                        fontFamily: obj.font,
                        fontSize: `${(obj.fontSize || 36) * zoom}px`,
                        fontWeight: 800,
                        color: obj.strokeColor,
                        textShadow: obj.effectShadow ? "2px 3px 6px rgba(0,0,0,0.3)" : "none",
                        WebkitTextStroke: obj.effectOutline ? "2px #ffffff" : "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {obj.text}
                    </span>
                  )}
                  {obj.type === "sticker" && (
                    <span
                      style={{
                        fontSize: `${Math.min(obj.width, obj.height) * 0.78 * zoom}px`,
                        lineHeight: 1,
                        filter: obj.effectShadow ? "drop-shadow(2px 4px 4px rgba(0,0,0,0.3))" : "none",
                      }}
                    >
                      {obj.emoji}
                    </span>
                  )}
                  {obj.type === "shape" && (
                    <canvas
                      width={Math.max(20, Math.round(obj.width))}
                      height={Math.max(20, Math.round(obj.height))}
                      ref={(c) => {
                        if (!c) return;
                        const ctx = c.getContext("2d");
                        if (!ctx) return;
                        ctx.clearRect(0, 0, c.width, c.height);
                        drawObjectOnCtx(ctx, { ...obj, x: 0, y: 0, rotation: 0 });
                      }}
                      style={{ width: "100%", height: "100%", pointerEvents: "none" }}
                    />
                  )}

                  {/* Selection Handles */}
                  {isSelected && (
                    <>
                      <div
                        onPointerDown={(e) => handleObjPointerDown(e, obj, "rotate")}
                        title="Xoay"
                        style={{
                          position: "absolute",
                          top: "-22px",
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: "16px",
                          height: "16px",
                          borderRadius: "999px",
                          background: "#ffda69",
                          border: "2px solid #6336bf",
                          cursor: "grab",
                        }}
                      />
                      <div
                        onPointerDown={(e) => handleObjPointerDown(e, obj, "resize")}
                        title="Phóng to / Thu nhỏ"
                        style={{
                          position: "absolute",
                          right: "-7px",
                          bottom: "-7px",
                          width: "14px",
                          height: "14px",
                          background: "#6336bf",
                          border: "2px solid #ffffff",
                          cursor: "nwse-resize",
                        }}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setObjects((prev) => prev.filter((o) => o.id !== obj.id));
                          setSelectedObjId(null);
                          pushHistory();
                        }}
                        title="Xóa đối tượng"
                        style={{
                          position: "absolute",
                          top: "-10px",
                          right: "-10px",
                          width: "20px",
                          height: "20px",
                          borderRadius: "999px",
                          background: "#e74c3c",
                          color: "#fff",
                          border: "none",
                          fontSize: "11px",
                          fontWeight: 800,
                          cursor: "pointer",
                        }}
                      >
                        ×
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div
            style={{
              marginTop: "8px",
              fontSize: "11px",
              fontWeight: 700,
              color: "#486357",
              background: "rgba(255,255,255,0.85)",
              padding: "3px 12px",
              borderRadius: "999px",
            }}
          >
            {statusMsg}
          </div>
        </main>

        {/* IV. RIGHT PANEL */}
        {showRightPanel && (
          <aside
            style={{
              width: "clamp(265px, 19vw, 335px)",
              boxSizing: "border-box",
              flexShrink: 0,
              background: "#ffffff",
              borderLeft: "2px solid #e2d4fa",
              padding: "12px",
              overflowY: "auto",
              overflowX: "hidden",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              fontSize: "0.82rem",
              zIndex: 15,
            }}
          >
            {/* Quản lý lớp (Layers) */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", flexWrap: "wrap", marginBottom: "6px" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf" }}>QUẢN LÝ LỚP</span>
                <button type="button" onClick={addLayer} className="bvh-btn-primary" style={{ fontSize: "0.72rem", padding: "4px 10px" }}>
                  + Thêm lớp
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {layers.map((l, idx) => (
                  <div
                    key={l.id}
                    onClick={() => setActiveLayerId(l.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "4px 6px",
                      borderRadius: "10px",
                      background: activeLayerId === l.id ? "#f3edff" : "#f8fafc",
                      border: activeLayerId === l.id ? "1.5px solid #6336bf" : "1px solid #e2e8f0",
                      cursor: "pointer",
                      fontSize: "11px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLayers((prev) => prev.map((x) => (x.id === l.id ? { ...x, visible: !x.visible } : x)));
                      }}
                      style={{ border: "none", background: "transparent", cursor: "pointer" }}
                    >
                      {l.visible ? "👁" : "🚫"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLayers((prev) => prev.map((x) => (x.id === l.id ? { ...x, locked: !x.locked } : x)));
                      }}
                      style={{ border: "none", background: "transparent", cursor: "pointer" }}
                    >
                      {l.locked ? "🔒" : "🔓"}
                    </button>
                    <span
                      onDoubleClick={() => {
                        const nm = window.prompt("Đổi tên lớp:", l.name);
                        if (nm) setLayers((prev) => prev.map((x) => (x.id === l.id ? { ...x, name: nm } : x)));
                      }}
                      style={{ flex: 1, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    >
                      {l.name}
                    </span>
                    <button type="button" onClick={(e) => { e.stopPropagation(); moveLayer(idx, -1); }} style={{ border: "none", background: "transparent", cursor: "pointer" }}>↑</button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); moveLayer(idx, 1); }} style={{ border: "none", background: "transparent", cursor: "pointer" }}>↓</button>
                    {layers.length > 1 && (
                      <button type="button" onClick={(e) => { e.stopPropagation(); deleteLayer(l.id); }} style={{ border: "none", background: "transparent", color: "#e74c3c", cursor: "pointer" }}>×</button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={handleClearActiveLayer} className="bvh-btn-surface w-100 mt-1" style={{ fontSize: "11px", padding: "4px" }}>
                🧹 Xóa lớp đang chọn
              </button>
            </div>

            {/* Nền Canvas */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "5px" }}>NỀN CANVAS</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "5px" }}>
                {(
                  [
                    ["white", "Trắng"],
                    ["color", "Màu"],
                    ["grid", "Ô ly"],
                    ["lined", "Kẻ ngang"],
                    ["dots", "Chấm"],
                    ["scenic", "Cảnh"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setBgKind(k)}
                    className="bvh-btn-surface"
                    style={{ fontSize: "0.74rem", padding: "5px 4px", background: bgKind === k ? "#dff0d7" : "#fff" }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "6px" }}>
                <input type="color" value={bgColor} onChange={(e) => { setBgColor(e.target.value); setBgKind("color"); }} title="Màu nền" />
                <label style={{ fontSize: "0.74rem", fontWeight: 700, cursor: "pointer", background: "#f3edff", padding: "4px 10px", borderRadius: "8px" }}>
                  📷 Tải ảnh nền
                  <input type="file" accept="image/*" onChange={handleUploadBgImage} style={{ display: "none" }} />
                </label>
              </div>
            </div>

            {/* Kích thước Canvas */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "5px" }}>KÍCH THƯỚC CANVAS</div>
              <div style={{ display: "flex", gap: "5px", marginBottom: "5px" }}>
                <button type="button" onClick={() => applyCanvasSize(1280, 720)} className="bvh-btn-surface" style={{ flex: 1, fontSize: "0.74rem", padding: "5px 4px" }}>1280×720</button>
                <button type="button" onClick={() => applyCanvasSize(1920, 1080)} className="bvh-btn-surface" style={{ flex: 1, fontSize: "0.74rem", padding: "5px 4px" }}>1920×1080</button>
              </div>
              <div style={{ display: "flex", gap: "4px", alignItems: "center", flexWrap: "wrap" }}>
                <input
                  type="number"
                  value={customW}
                  onChange={(e) => {
                    const nw = Number(e.target.value) || 800;
                    setCustomW(nw);
                    if (keepAspect) setCustomH(Math.round((nw * canvasH) / canvasW));
                  }}
                  style={{ width: "62px", fontSize: "0.75rem", padding: "4px", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                />
                <span>×</span>
                <input
                  type="number"
                  value={customH}
                  onChange={(e) => setCustomH(Number(e.target.value) || 600)}
                  style={{ width: "62px", fontSize: "0.75rem", padding: "4px", border: "1px solid #cbd5e1", borderRadius: "6px" }}
                />
                <button type="button" onClick={() => applyCanvasSize(customW, customH)} className="bvh-btn-teal" style={{ fontSize: "0.74rem", padding: "5px 8px" }}>Áp dụng</button>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.74rem", marginTop: "4px" }}>
                <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />
                Giữ tỷ lệ khung hình
              </label>
            </div>

            {/* Lưu và Xuất */}
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 800, color: "#6336bf", marginBottom: "5px" }}>LƯU &amp; XUẤT TRANH</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "6px" }}>
                <button type="button" onClick={handleExportPng} className="bvh-btn-teal" style={{ fontSize: "0.78rem", padding: "7px 4px" }}>💾 Tải PNG</button>
                <button type="button" onClick={handleExportPdf} className="bvh-btn-primary" style={{ fontSize: "0.78rem", padding: "7px 4px" }}>📄 Xuất PDF</button>
                <button type="button" onClick={handlePrint} className="bvh-btn-surface" style={{ fontSize: "0.75rem", padding: "6px 4px" }}>🖨️ In tranh</button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    setStatusMsg("Đã sao chép liên kết chia sẻ!");
                  }}
                  className="bvh-btn-surface"
                  style={{ fontSize: "0.75rem", padding: "6px 4px" }}
                >
                  🔗 Chia sẻ
                </button>
                <button type="button" onClick={handleSaveProjectJson} className="bvh-btn-surface" style={{ fontSize: "0.74rem", padding: "6px 4px" }}>📦 Lưu dự án</button>
                <label className="bvh-btn-surface" style={{ fontSize: "0.74rem", padding: "6px 4px", textAlign: "center", cursor: "pointer" }}>
                  📂 Mở dự án
                  <input type="file" accept=".json" onChange={handleLoadProjectJson} style={{ display: "none" }} />
                </label>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
