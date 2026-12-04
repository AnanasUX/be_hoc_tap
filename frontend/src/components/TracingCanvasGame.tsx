"use client";

import React, { useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

interface TracingCanvasGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

type TraceMode = "letter" | "coloring";

const TRACE_ITEMS = [
  { char: "A", label: "Chữ A", audio: "Chữ A", hint: "Kéo 2 nét xiên xuống rồi 1 nét ngang ở giữa nhé!" },
  { char: "Ă", label: "Chữ Ă", audio: "Chữ Ă", hint: "Viết chữ A rồi thêm chiếc mũ trăng khuyết ở trên!" },
  { char: "Â", label: "Chữ Â", audio: "Chữ Â", hint: "Viết chữ A rồi đội chiếc nón xinh ở trên đầu!" },
  { char: "B", label: "Chữ B", audio: "Chữ B", hint: "1 nét thẳng đứng và 2 vòng cong bên phải!" },
  { char: "C", label: "Chữ C", audio: "Chữ C", hint: "Vẽ một nét cong hở sang bên phải như vầng trăng khuyết!" },
  { char: "D", label: "Chữ D", audio: "Chữ D", hint: "1 nét thẳng đứng rồi 1 vòng cong lớn bên phải!" },
  { char: "Đ", label: "Chữ Đ", audio: "Chữ Đ", hint: "Viết chữ D rồi thêm nét ngang nhỏ ở giữa nhé!" },
  { char: "E", label: "Chữ E", audio: "Chữ E", hint: "1 nét thẳng đứng và 3 nét ngang đều nhau!" },
  { char: "G", label: "Chữ G", audio: "Chữ G", hint: "Vẽ nét cong tròn như chữ C rồi gạt ngang vào trong!" },
  { char: "H", label: "Chữ H", audio: "Chữ H", hint: "2 nét thẳng song song nối bằng 1 nét ngang ở giữa!" },
  { char: "M", label: "Chữ M", audio: "Chữ M", hint: "Lên núi, xuống thung lũng, lên núi rồi xuống nhé!" },
  { char: "O", label: "Chữ O", audio: "Chữ O", hint: "Vẽ một vòng tròn khép kín như quả trứng gà!" },
  { char: "Ô", label: "Chữ Ô", audio: "Chữ Ô", hint: "Chữ O tròn rồi đội thêm chiếc mũ nhỏ xinh nhé!" },
  { char: "1", label: "Số 1", audio: "Số 1", hint: "1 nét xiên ngắn rồi 1 nét thẳng đứng xuống!" },
  { char: "2", label: "Số 2", audio: "Số 2", hint: "Nét cong trên đầu rồi kéo ngang ở chân số 2!" },
  { char: "3", label: "Số 3", audio: "Số 3", hint: "Hai nét cong nối tiếp nhau thật tròn nhé!" },
  { char: "4", label: "Số 4", audio: "Số 4", hint: "Nét xiên, nét ngang rồi 1 nét thẳng đứng!" },
  { char: "5", label: "Số 5", audio: "Số 5", hint: "Nét ngang trên, nét thẳng ngắn rồi bụng tròn!" },
  { char: "6", label: "Số 6", audio: "Số 6", hint: "Kéo cong từ trên xuống rồi cuộn tròn ở dưới!" },
  { char: "7", label: "Số 7", audio: "Số 7", hint: "1 nét ngang trên đầu rồi kéo xiên xuống nhé!" },
  { char: "8", label: "Số 8", audio: "Số 8", hint: "Hai vòng tròn nối tiếp nhau như người tuyết nhé!" },
  { char: "9", label: "Số 9", audio: "Số 9", hint: "Vẽ vòng tròn trên đầu rồi kéo cong xuống!" },
  { char: "0", label: "Số 0", audio: "Chữ O", hint: "Vẽ một vòng tròn khép kín thật đều tay!" },
  { char: "Ê", label: "Chữ Ê", audio: "Chữ E", hint: "Viết chữ E rồi đội chiếc mũ xinh ở trên!" },
  { char: "L", label: "Chữ L", audio: "Chữ A", hint: "1 nét thẳng xuống rồi gạt ngang sang phải!" },
  { char: "N", label: "Chữ N", audio: "Chữ M", hint: "Lên thẳng, kéo xiên xuống rồi lại lên thẳng!" },
];

interface ColoringItem {
  id: string;
  label: string;
  audio: string;
  hint: string;
  renderOutline: () => React.ReactNode;
}

const COLORING_ITEMS: ColoringItem[] = [
  {
    id: "apple",
    label: "Quả táo",
    audio: "Quả táo",
    hint: "Bé tô quả táo màu đỏ hoặc xanh lá thật ngon nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <path
          d="M160 58 C125 45, 78 65, 78 122 C78 175, 118 202, 146 196 C155 194, 158 190, 160 190 C162 190, 165 194, 174 196 C202 202, 242 175, 242 122 C242 65, 195 45, 160 58 Z"
          fill="none"
          stroke="#183d33"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M160 58 Q162 32 175 20" fill="none" stroke="#183d33" strokeWidth="6" strokeLinecap="round" />
        <path d="M163 40 Q198 22 206 46 Q180 56 163 40 Z" fill="none" stroke="#183d33" strokeWidth="5" />
      </svg>
    ),
  },
  {
    id: "star",
    label: "Ngôi sao",
    audio: "Ngôi sao",
    hint: "Bé tô ngôi sao màu vàng rực rỡ lấp lánh nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <polygon
          points="160,22 188,82 254,90 206,136 218,200 160,168 102,200 114,136 66,90 132,82"
          fill="none"
          stroke="#183d33"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <circle cx="142" cy="112" r="5" fill="#183d33" />
        <circle cx="178" cy="112" r="5" fill="#183d33" />
        <path d="M148 130 Q160 142 172 130" fill="none" stroke="#183d33" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "fish",
    label: "Bạn cá",
    audio: "Con cá",
    hint: "Tô màu sắc sặc sỡ cho bạn cá bơi tung tăng nào!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <path
          d="M72 110 Q140 42 224 110 Q140 178 72 110 Z"
          fill="none"
          stroke="#183d33"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <polygon points="220,110 272,66 272,154" fill="none" stroke="#183d33" strokeWidth="6" strokeLinejoin="round" />
        <path d="M122 86 Q128 110 122 134" fill="none" stroke="#183d33" strokeWidth="4" />
        <circle cx="102" cy="104" r="6" fill="#183d33" />
      </svg>
    ),
  },
  {
    id: "flower",
    label: "Bông hoa",
    audio: "Bông hoa",
    hint: "Tô nhụy hoa màu vàng và các cánh hoa thật xinh nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <circle cx="160" cy="52" r="28" fill="none" stroke="#183d33" strokeWidth="5" />
        <circle cx="204" cy="84" r="28" fill="none" stroke="#183d33" strokeWidth="5" />
        <circle cx="188" cy="134" r="28" fill="none" stroke="#183d33" strokeWidth="5" />
        <circle cx="132" cy="134" r="28" fill="none" stroke="#183d33" strokeWidth="5" />
        <circle cx="116" cy="84" r="28" fill="none" stroke="#183d33" strokeWidth="5" />
        <circle cx="160" cy="96" r="24" fill="#ffffff" stroke="#183d33" strokeWidth="5" />
        <line x1="160" y1="158" x2="160" y2="208" stroke="#183d33" strokeWidth="6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "car",
    label: "Xe ô tô",
    audio: "Ô tô",
    hint: "Tô thân xe thật rực rỡ và hai bánh xe màu đen nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <path d="M56 140 L72 95 L125 70 L205 70 L248 100 L270 112 L270 140 Z" fill="none" stroke="#183d33" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="105" cy="148" r="24" fill="#ffffff" stroke="#183d33" strokeWidth="6" />
        <circle cx="225" cy="148" r="24" fill="#ffffff" stroke="#183d33" strokeWidth="6" />
        <line x1="160" y1="74" x2="160" y2="106" stroke="#183d33" strokeWidth="4" />
      </svg>
    ),
  },
  {
    id: "house",
    label: "Ngôi nhà",
    audio: "Bà",
    hint: "Tô mái nhà màu đỏ và bức tường màu vàng ấm áp nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <polygon points="160,30 62,102 258,102" fill="none" stroke="#183d33" strokeWidth="6" strokeLinejoin="round" />
        <rect x="82" y="102" width="156" height="96" fill="none" stroke="#183d33" strokeWidth="6" />
        <rect x="138" y="138" width="44" height="60" fill="none" stroke="#183d33" strokeWidth="5" />
      </svg>
    ),
  },
  {
    id: "butterfly",
    label: "Bạn bướm",
    audio: "Con mèo",
    hint: "Tô đôi cánh bướm thật nhiều màu sắc cầu vồng nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <ellipse cx="160" cy="116" rx="12" ry="52" fill="none" stroke="#183d33" strokeWidth="5" />
        <path d="M148 92 C86 34, 48 96, 114 122 C72 146, 98 192, 148 144" fill="none" stroke="#183d33" strokeWidth="5" />
        <path d="M172 92 C234 34, 272 96, 206 122 C248 146, 222 192, 172 144" fill="none" stroke="#183d33" strokeWidth="5" />
      </svg>
    ),
  },
  {
    id: "icecream",
    label: "Cây kem",
    audio: "Quả dâu tây",
    hint: "Tô viên kem vị dâu hồng hoặc socola thật mát lạnh nhé!",
    renderOutline: () => (
      <svg viewBox="0 0 320 220" style={{ width: "85%", height: "85%" }}>
        <polygon points="114,104 206,104 160,202" fill="none" stroke="#183d33" strokeWidth="6" strokeLinejoin="round" />
        <circle cx="160" cy="76" r="42" fill="none" stroke="#183d33" strokeWidth="6" />
        <circle cx="160" cy="28" r="10" fill="none" stroke="#183d33" strokeWidth="4" />
      </svg>
    ),
  },
];

const PEN_COLORS = [
  { name: "Xanh ngọc", hex: "#175e4c" },
  { name: "Tím", hex: "#6336bf" },
  { name: "Đỏ", hex: "#e74c3c" },
  { name: "Vàng cam", hex: "#f39c12" },
  { name: "Xanh biển", hex: "#2980b9" },
  { name: "Cầu vồng", hex: "rainbow" },
];

const BRUSH_SIZES = [
  { label: "Nhỏ", size: 12 },
  { label: "Vừa", size: 20 },
  { label: "To", size: 30 },
];

export default function TracingCanvasGame({ onBack, onAwardStars }: TracingCanvasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hueRef = useRef(0);
  const activePointerIdRef = useRef<number | null>(null);
  const [mode, setMode] = useState<TraceMode>("letter");
  const [idx, setIdx] = useState(0);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState<number>(20);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [inkPoints, setInkPoints] = useState(0);
  const [doneRound, setDoneRound] = useState(false);

  const totalInMode = mode === "letter" ? TRACE_ITEMS.length : COLORING_ITEMS.length;
  const activeLetter = TRACE_ITEMS[idx % TRACE_ITEMS.length];
  const activeColoring = COLORING_ITEMS[idx % COLORING_ITEMS.length];
  const activeLabel = mode === "letter" ? activeLetter.label : activeColoring.label;
  const activeAudio = mode === "letter" ? activeLetter.audio : activeColoring.audio;
  const activeHint = mode === "letter" ? activeLetter.hint : activeColoring.hint;
  const progressPct = Math.min(100, Math.round((inkPoints / (mode === "letter" ? 42 : 65)) * 100));

  useEffect(() => {
    clearCanvas();
    audioEngine.speak(activeAudio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, mode]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
    setInkPoints(0);
    setDoneRound(false);
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const getActiveColor = () => {
    if (penColor === "rainbow") {
      hueRef.current = (hueRef.current + 12) % 360;
      return `hsl(${hueRef.current}, 85%, 52%)`;
    }
    return penColor;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    // Tablet single-pointer lock & palm rejection:
    // 1) Ignore extra fingers/palm if a primary stroke is already active
    if (activePointerIdRef.current !== null) return;
    // 2) Reject wide palm/wrist contacts (>48px) on touchscreens
    if (e.pointerType === "touch" && (e.width > 48 || e.height > 48)) return;

    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = getActiveColor();
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setIsDrawing(true);
    setStrokeCount((s) => s + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || e.pointerId !== activePointerIdRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    if (penColor === "rainbow") {
      ctx.strokeStyle = getActiveColor();
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    const targetPts = mode === "letter" ? 42 : 65;
    setInkPoints((p) => {
      const next = p + 1;
      if (next === targetPts && !doneRound) {
        setDoneRound(true);
        audioEngine.playCorrect();
      }
      return next;
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerId !== activePointerIdRef.current) return;
    activePointerIdRef.current = null;
    setIsDrawing(false);
  };

  const handleNext = () => {
    audioEngine.playTap();
    if (idx + 1 < totalInMode) {
      setIdx((i) => i + 1);
    } else {
      audioEngine.playCelebrate();
      onAwardStars(3);
      setIdx(0);
    }
  };

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "10px 16px",
        background: "#fff9ea",
        overflow: "hidden",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
      }}
    >
      {/* Top Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={onBack}
          className="bvh-btn-surface"
          style={{ width: "42px", height: "42px", borderRadius: "14px", fontWeight: 800 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: "clamp(1rem, 1.9vw, 1.3rem)", fontWeight: 800, color: "#183d33" }}>
          ✏️ Bài tô của bé: <span style={{ color: "#6336bf" }}>{activeLabel}</span>
        </h2>

        {/* Mode Switcher */}
        <div style={{ display: "flex", gap: "6px", marginLeft: "auto" }}>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              setMode("letter");
              setIdx(0);
            }}
            className={mode === "letter" ? "bvh-btn-teal px-3" : "bvh-btn-surface px-3"}
            style={{ height: "38px", fontSize: "12px" }}
          >
            ✏️ Tô chữ &amp; số
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              setMode("coloring");
              setIdx(0);
            }}
            className={mode === "coloring" ? "bvh-btn-primary px-3" : "bvh-btn-surface px-3"}
            style={{ height: "38px", fontSize: "12px" }}
          >
            🎨 Tô màu hình
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              audioEngine.speak(activeAudio);
            }}
            className="bvh-btn-surface px-3"
            style={{ height: "38px", fontSize: "12px" }}
          >
            ♫ Nghe
          </button>
        </div>
      </div>

      {/* Main Arena */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", gap: "10px" }}>
        {/* Left Controls */}
        <div
          style={{
            width: "215px",
            flexShrink: 0,
            background: "linear-gradient(180deg, #ffffff 0%, #f9f6ff 100%)",
            border: "2px solid #dfd3f6",
            borderRadius: "22px",
            boxShadow: "0 5px 0 #d6c6f2, 0 10px 20px rgba(83, 49, 120, 0.1)",
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div>
              <span style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf" }}>MÀU BÚT ({idx + 1}/{totalInMode})</span>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" }}>
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => {
                      audioEngine.playTap();
                      setPenColor(c.hex);
                    }}
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "999px",
                      background:
                        c.hex === "rainbow"
                          ? "conic-gradient(red, orange, yellow, green, cyan, blue, violet, red)"
                          : c.hex,
                      border: penColor === c.hex ? "3px solid #ffda69" : "2px solid #ffffff",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <span style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf" }}>CỠ BÚT</span>
              <div style={{ display: "flex", gap: "4px", marginTop: "4px" }}>
                {BRUSH_SIZES.map((b) => (
                  <button
                    key={b.size}
                    type="button"
                    onClick={() => {
                      audioEngine.playTap();
                      setBrushSize(b.size);
                    }}
                    className="bvh-btn-surface"
                    style={{
                      flex: 1,
                      height: "30px",
                      fontSize: "11px",
                      background: brushSize === b.size ? "#ffda69" : "#ffffff",
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "12px", fontWeight: 800, color: "#183d33", marginBottom: "4px" }}>
                Hoàn thành: {progressPct}%
              </div>
              <div style={{ height: "8px", background: "#f3edff", borderRadius: "999px", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: "100%",
                    background: doneRound ? "#175e4c" : "#6336bf",
                    transition: "width 0.15s ease",
                  }}
                />
              </div>
            </div>

            <p style={{ margin: 0, fontSize: "11px", fontWeight: 700, color: "#486357" }}>
              {activeHint}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                clearCanvas();
              }}
              className="bvh-btn-surface"
              style={{ height: "36px", fontSize: "12px" }}
            >
              🧹 Xóa tô lại
            </button>
            <button
              type="button"
              disabled={strokeCount === 0}
              onClick={handleNext}
              className="bvh-btn-teal"
              style={{
                height: "40px",
                fontSize: "13px",
                opacity: strokeCount === 0 ? 0.5 : 1,
                cursor: strokeCount === 0 ? "not-allowed" : "pointer",
              }}
            >
              {idx + 1 < totalInMode ? "Bài tiếp theo →" : "Nhận 3 sao ★"}
            </button>
          </div>
        </div>

        {/* Right Interactive Canvas (Storybook Easel Frame) */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: "radial-gradient(circle at 50% 45%, #ffffff 0%, #fffdf5 100%)",
            border: "4px solid #ebc06d",
            borderRadius: "24px",
            boxShadow: "inset 0 3px 12px rgba(235, 192, 109, 0.16), 0 6px 0 #d5a349, 0 12px 24px rgba(83, 49, 120, 0.1)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Letter Guide OR Coloring SVG Outline */}
          {mode === "letter" ? (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(9rem, 26vh, 15rem)",
                fontWeight: 900,
                color: "rgba(99, 54, 191, 0.12)",
                WebkitTextStroke: "3px rgba(99, 54, 191, 0.35)",
                userSelect: "none",
                pointerEvents: "none",
              }}
            >
              {activeLetter.char}
            </div>
          ) : (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                userSelect: "none",
                pointerEvents: "none",
                zIndex: 3,
              }}
            >
              {activeColoring.renderOutline()}
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              width: "100%",
              height: "100%",
              touchAction: "none",
              cursor: "crosshair",
              position: "relative",
              zIndex: 2,
            }}
          />

          {doneRound && (
            <div
              style={{
                position: "absolute",
                top: "12px",
                right: "12px",
                background: "#ffda69",
                color: "#183d33",
                padding: "6px 14px",
                borderRadius: "999px",
                fontWeight: 800,
                fontSize: "13px",
                zIndex: 4,
                boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
              }}
            >
              ★ Tô đẹp quá! Bấm &quot;Bài tiếp theo →&quot; nhé!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
