"use client";

import React, { useEffect, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface BubbleCatchGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

interface FloatingBubble {
  id: number;
  label: string;
  x: number; // % 8..88
  y: number; // % 0..105 (starts at 105, floats to -15)
  speed: number;
  bg: string;
}

const TARGETS = [
  { char: "A", audio: "Bong bóng bay lên rồi! Con hãy chạm vào bong bóng có chữ A nhé!" },
  { char: "Ă", audio: "Chữ Ă" },
  { char: "Â", audio: "Chữ Â" },
  { char: "B", audio: "Chữ B" },
  { char: "C", audio: "Chữ C" },
  { char: "O", audio: "Chữ O" },
  { char: "Ô", audio: "Bong bóng bay lên rồi! Con hãy chạm vào bong bóng chữ Ô đội mũ nhé!" },
  { char: "3", audio: "Số 3" },
];

const DISTRACTORS = ["A", "Ă", "Â", "B", "O", "Ô", "C", "E", "3"];
const BUBBLE_COLORS = [
  "radial-gradient(circle at 30% 30%, #ffffff 0%, #dff2fc 65%, #93c5fd 100%)",
  "radial-gradient(circle at 30% 30%, #ffffff 0%, #eae2fa 65%, #c4b5fd 100%)",
  "radial-gradient(circle at 30% 30%, #ffffff 0%, #ffe3d3 65%, #fdba74 100%)",
  "radial-gradient(circle at 30% 30%, #ffffff 0%, #fff2cc 65%, #fde047 100%)",
];

export default function BubbleCatchGame({ onBack, onAwardStars }: BubbleCatchGameProps) {
  const [targetIdx, setTargetIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([]);
  const [completed, setCompleted] = useState(false);

  const target = TARGETS[targetIdx];
  const goal = 5;

  useEffect(() => {
    audioEngine.speak(target.audio);
  }, [targetIdx, target.audio]);

  // Spawn & animate bubbles smoothly
  useEffect(() => {
    if (completed) return;
    let nextId = 1;

    const makeBubble = (startY = 102): FloatingBubble => {
      const isTarget = Math.random() < 0.45;
      const label = isTarget
        ? target.char
        : DISTRACTORS.filter((d) => d !== target.char)[
            Math.floor(Math.random() * (DISTRACTORS.length - 1))
          ];
      return {
        id: nextId++,
        label,
        x: 8 + Math.random() * 78,
        y: startY,
        speed: 0.45 + Math.random() * 0.45,
        bg: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      };
    };

    // Initial 6 bubbles staggered vertically
    setBubbles([
      makeBubble(82),
      makeBubble(62),
      makeBubble(42),
      makeBubble(92),
      makeBubble(52),
      makeBubble(72),
    ]);

    const interval = setInterval(() => {
      setBubbles((prev) => {
        const moved = prev
          .map((b) => ({ ...b, y: b.y - b.speed }))
          .filter((b) => b.y > -16);
        while (moved.length < 7) {
          moved.push(makeBubble(102));
        }
        return moved;
      });
    }, 45);

    return () => clearInterval(interval);
  }, [target.char, completed]);

  const handlePop = (b: FloatingBubble) => {
    if (completed) return;
    if (b.label === target.char) {
      audioEngine.playCorrect();
      setBubbles((prev) => prev.filter((item) => item.id !== b.id));
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore >= goal) {
        if (targetIdx + 1 < TARGETS.length) {
          setTimeout(() => {
            setScore(0);
            setTargetIdx((t) => t + 1);
          }, 500);
        } else {
          setCompleted(true);
          audioEngine.playCelebrate();
          onAwardStars(3);
        }
      }
    } else {
      audioEngine.playEncourage();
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
          🫧 Bắt bong bóng chữ: <span style={{ color: "#6336bf", fontSize: "1.25em" }}>{target.char}</span>
        </h2>
        <div
          style={{
            background: "#fff2cc",
            border: "1px solid #ffda69",
            borderRadius: "14px",
            padding: "6px 14px",
            fontWeight: 800,
            fontSize: "14px",
            color: "#183d33",
          }}
        >
          Đã bắt: {score} / {goal}
        </div>
      </div>

      {/* Scenic Sky Arena */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          borderRadius: "22px",
          position: "relative",
          overflow: "hidden",
          border: "2px solid #cdddce",
        }}
      >
        <img
          src={`${BASE_PATH}/figma/san-choi-chu-cai.png`}
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            pointerEvents: "none",
          }}
        />

        {completed ? (
          <div
            style={{
              position: "relative",
              zIndex: 5,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255, 249, 234, 0.9)",
              gap: "10px",
            }}
          >
            <span style={{ fontSize: "46px" }}>🎉</span>
            <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 800, color: "#183d33" }}>
              Siêu quá! Bé bắt hết bong bóng rồi! (+3 sao)
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="bvh-btn-teal px-4 py-2"
            >
              Về trang chủ
            </button>
          </div>
        ) : (
          bubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => handlePop(b)}
              style={{
                position: "absolute",
                left: `${b.x}%`,
                top: `${b.y}%`,
                width: "clamp(64px, 9vw, 88px)",
                height: "clamp(64px, 9vw, 88px)",
                borderRadius: "999px",
                background: b.bg,
                border: "2px solid rgba(255,255,255,0.95)",
                boxShadow: "0 8px 18px rgba(37, 24, 61, 0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(1.6rem, 3vw, 2.3rem)",
                fontWeight: 900,
                color: "#183d33",
                cursor: "pointer",
                zIndex: 3,
                userSelect: "none",
              }}
            >
              {b.label}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
