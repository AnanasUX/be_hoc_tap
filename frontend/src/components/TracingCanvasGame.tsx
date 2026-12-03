"use client";

import React, { useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

interface TracingCanvasGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const TRACE_ITEMS = [
  { char: "A", label: "Chữ A", audio: "Chữ A", hint: "Kéo 2 nét xiên xuống rồi 1 nét ngang ở giữa nhé!" },
  { char: "O", label: "Chữ O", audio: "Chữ O", hint: "Vẽ một vòng tròn khép kín như quả trứng gà!" },
  { char: "B", label: "Chữ B", audio: "Chữ B", hint: "1 nét thẳng đứng và 2 vòng cong bên phải!" },
  { char: "3", label: "Số 3", audio: "Số 3", hint: "Hai nét cong nối tiếp nhau thật tròn nhé!" },
  { char: "Ă", label: "Chữ Ă", audio: "Chữ Ă", hint: "Viết chữ A rồi thêm chiếc mũ trăng khuyết ở trên!" },
];

const PEN_COLORS = [
  { name: "Xanh ngọc", hex: "#175e4c" },
  { name: "Tím mộng mơ", hex: "#6336bf" },
  { name: "Cam rực rỡ", hex: "#e67e22" },
  { name: "Hồng dâu", hex: "#e84393" },
];

export default function TracingCanvasGame({ onBack, onAwardStars }: TracingCanvasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [idx, setIdx] = useState(0);
  const [penColor, setPenColor] = useState(PEN_COLORS[0].hex);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokeCount, setStrokeCount] = useState(0);
  const [inkPoints, setInkPoints] = useState(0);
  const [doneRound, setDoneRound] = useState(false);

  const item = TRACE_ITEMS[idx];
  const progressPct = Math.min(100, Math.round((inkPoints / 45) * 100));

  useEffect(() => {
    setStrokeCount(0);
    setInkPoints(0);
    setDoneRound(false);
    clearCanvas();
    audioEngine.speak(item.audio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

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

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setIsDrawing(true);
    setStrokeCount((s) => s + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setInkPoints((p) => {
      const next = p + 1;
      if (next === 45 && !doneRound) {
        setDoneRound(true);
        audioEngine.playCorrect();
      }
      return next;
    });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleNext = () => {
    audioEngine.playTap();
    if (idx + 1 < TRACE_ITEMS.length) {
      setIdx((i) => i + 1);
    } else {
      audioEngine.playCelebrate();
      onAwardStars(3);
      onBack();
    }
  };

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "12px 16px",
        background: "#fff9ea",
        overflow: "hidden",
      }}
    >
      {/* Top Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={onBack}
          className="bvh-btn-surface"
          style={{ width: "44px", height: "44px", borderRadius: "14px", fontWeight: 800 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, flex: 1, fontSize: "clamp(1rem, 2vw, 1.35rem)", fontWeight: 800, color: "#183d33" }}>
          ✏️ Tập tô nét: {item.label}
        </h2>
        <div
          style={{
            background: "#dff0d7",
            color: "#175e4c",
            borderRadius: "12px",
            padding: "6px 12px",
            fontWeight: 800,
            fontSize: "13px",
          }}
        >
          Chữ {idx + 1} / {TRACE_ITEMS.length}
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playTap();
            audioEngine.speak(item.audio);
          }}
          className="bvh-btn-surface px-3"
          style={{ height: "40px", fontSize: "13px" }}
        >
          ♫ Nghe lại
        </button>
      </div>

      {/* Main Arena */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", gap: "12px" }}>
        {/* Left Controls */}
        <div
          style={{
            width: "215px",
            flexShrink: 0,
            background: "#ffffff",
            border: "1px solid #cdddce",
            borderRadius: "20px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf" }}>CHỌN MÀU BÚT</span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {PEN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-label={c.name}
                  onClick={() => {
                    audioEngine.playTap();
                    setPenColor(c.hex);
                  }}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "999px",
                    background: c.hex,
                    border: penColor === c.hex ? "3px solid #ffda69" : "2px solid #ffffff",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>

            <div style={{ marginTop: "6px" }}>
              <div style={{ fontSize: "12px", fontWeight: 800, color: "#183d33", marginBottom: "4px" }}>
                Độ hoàn thành nét: {progressPct}%
              </div>
              <div style={{ height: "10px", background: "#f3edff", borderRadius: "999px", overflow: "hidden" }}>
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

            <p style={{ margin: "4px 0 0", fontSize: "12px", fontWeight: 700, color: "#486357" }}>
              {item.hint}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                clearCanvas();
              }}
              className="bvh-btn-surface"
              style={{ height: "40px", fontSize: "13px" }}
            >
              🧹 Xóa tô lại
            </button>
            <button
              type="button"
              disabled={strokeCount === 0}
              onClick={handleNext}
              className="bvh-btn-teal"
              style={{
                height: "44px",
                fontSize: "14px",
                opacity: strokeCount === 0 ? 0.5 : 1,
                cursor: strokeCount === 0 ? "not-allowed" : "pointer",
              }}
            >
              {idx + 1 < TRACE_ITEMS.length ? "Chữ tiếp theo →" : "Nhận 3 sao ★"}
            </button>
          </div>
        </div>

        {/* Right Interactive Canvas */}
        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: "#ffffff",
            border: "2px dashed #cdddce",
            borderRadius: "22px",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Dashed Guide Letter behind canvas */}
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
              color: "rgba(99, 54, 191, 0.14)",
              WebkitTextStroke: "3px rgba(99, 54, 191, 0.35)",
              userSelect: "none",
              pointerEvents: "none",
            }}
          >
            {item.char}
          </div>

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
                zIndex: 3,
                boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
              }}
            >
              ★ Tô đẹp quá! Bấm &quot;Chữ tiếp theo →&quot; nhé!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
