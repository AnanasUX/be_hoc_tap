"use client";

import React, { useEffect, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

interface ClockGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const CLOCK_ROUNDS = [
  { targetHour: 3, prompt: "Bé hãy xoay kim ngắn chỉ đúng 3 giờ nhé!", audio: "Bé hãy tìm chiếc đồng hồ chỉ 3 giờ đúng nhé!" },
  { targetHour: 6, prompt: "Bé hãy xoay kim ngắn chỉ đúng 6 giờ nhé!", audio: "6 giờ" },
  { targetHour: 9, prompt: "Bé hãy xoay kim ngắn chỉ đúng 9 giờ nhé!", audio: "9 giờ" },
  { targetHour: 12, prompt: "Bé hãy xoay kim ngắn chỉ đúng 12 giờ trưa nhé!", audio: "Giỏi quá! Đồng hồ chỉ 3 giờ đúng đây rồi!" },
  { targetHour: 2, prompt: "Bé hãy xoay kim ngắn chỉ đúng 2 giờ chiều nhé!", audio: "Hai!" },
  { targetHour: 4, prompt: "Bé hãy xoay kim ngắn chỉ đúng 4 giờ nhé!", audio: "Bốn!" },
  { targetHour: 8, prompt: "Bé hãy xoay kim ngắn chỉ đúng 8 giờ tối nhé!", audio: "Bé hãy tìm chiếc đồng hồ chỉ 3 giờ đúng nhé!" },
  { targetHour: 10, prompt: "Bé hãy xoay kim ngắn chỉ đúng 10 giờ nhé!", audio: "Kim ngắn chỉ số 3, kim dài chỉ số 12 nha bé!" },
];

export default function ClockGame({ onBack, onAwardStars }: ClockGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [hour, setHour] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [solved, setSolved] = useState(false);

  const round = CLOCK_ROUNDS[roundIdx];

  useEffect(() => {
    setSolved(false);
    setHour(round.targetHour === 1 ? 4 : 1);
    setFeedback(round.prompt);
    if (roundIdx === 0) {
      audioEngine.speak(round.audio);
    }
  }, [roundIdx, round.prompt, round.audio, round.targetHour]);

  const handleCheck = () => {
    if (solved) return;
    if (hour === round.targetHour) {
      setSolved(true);
      audioEngine.playCorrect();
      setFeedback(`Tuyệt vời! Đồng hồ đang chỉ đúng ${round.targetHour} giờ!`);
      if (round.targetHour === 3) {
        audioEngine.speak("Giỏi quá! Đồng hồ chỉ 3 giờ đúng đây rồi!");
      }
      setTimeout(() => {
        if (roundIdx + 1 < CLOCK_ROUNDS.length) {
          setRoundIdx((r) => r + 1);
        } else {
          audioEngine.playCelebrate();
          onAwardStars(3);
          onBack();
        }
      }, 1500);
    } else {
      audioEngine.playEncourage();
      setFeedback(`Kim ngắn đang chỉ số ${hour}. Bé xoay tới số ${round.targetHour} nha!`);
      audioEngine.speak("Kim ngắn chỉ số 3, kim dài chỉ số 12 nha bé!");
    }
  };

  // Angle for hour hand (12 o'clock = 0 deg)
  const hourAngle = (hour % 12) * 30;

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
          🕰️ Đồng hồ kỳ diệu
        </h2>
        <span
          style={{
            background: "#dff2fc",
            color: "#183d33",
            borderRadius: "12px",
            padding: "6px 12px",
            fontWeight: 800,
            fontSize: "13px",
          }}
        >
          Vòng {roundIdx + 1} / {CLOCK_ROUNDS.length}
        </span>
      </div>

      {/* Main Arena */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          background: "#f3edff",
          borderRadius: "22px",
          padding: "14px",
          display: "flex",
          gap: "14px",
          alignItems: "center",
        }}
      >
        {/* Left Instruction + Hour Picker */}
        <div
          style={{
            flex: 1,
            height: "100%",
            background: "#ffffff",
            borderRadius: "18px",
            padding: "14px 18px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <span style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf" }}>TOÁN XEM GIỜ</span>
            <h3 style={{ margin: "4px 0", fontSize: "clamp(1.2rem, 2.2vw, 1.7rem)", fontWeight: 800, color: "#25183d" }}>
              Chỉ đúng {round.targetHour} giờ
            </h3>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: solved ? "#175e4c" : "#60546f" }}>
              {feedback}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                setHour((h) => (h === 1 ? 12 : h - 1));
              }}
              className="bvh-btn-surface"
              style={{ width: "48px", height: "48px", fontSize: "20px" }}
            >
              ◀
            </button>
            <div
              style={{
                flex: 1,
                textAlign: "center",
                background: "#fff2cc",
                borderRadius: "14px",
                padding: "8px",
                fontSize: "20px",
                fontWeight: 900,
                color: "#25183d",
              }}
            >
              {hour}:00
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                setHour((h) => (h === 12 ? 1 : h + 1));
              }}
              className="bvh-btn-surface"
              style={{ width: "48px", height: "48px", fontSize: "20px" }}
            >
              ▶
            </button>
          </div>

          <button
            type="button"
            onClick={handleCheck}
            className="bvh-btn-primary"
            style={{ height: "46px", fontSize: "15px", width: "100%" }}
          >
            {solved ? "Chính xác ★" : "Kiểm tra giờ ✓"}
          </button>
        </div>

        {/* Right Interactive SVG Analog Clock */}
        <div
          style={{
            width: "clamp(210px, 34vw, 320px)",
            height: "100%",
            background: "#ffffff",
            borderRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px",
            flexShrink: 0,
          }}
        >
          <svg viewBox="0 0 220 220" style={{ width: "100%", height: "100%", maxHeight: "250px" }}>
            <circle cx="110" cy="110" r="98" fill="#fff9ea" stroke="#6336bf" strokeWidth="6" />
            <circle cx="110" cy="110" r="88" fill="#ffffff" stroke="#ebe2f8" strokeWidth="2" />

            {/* Clickable hour numbers 1..12 */}
            {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
              const rad = ((num * 30 - 90) * Math.PI) / 180;
              const x = 110 + Math.cos(rad) * 72;
              const y = 110 + Math.sin(rad) * 72;
              const isSelected = hour === num;
              return (
                <g
                  key={num}
                  onClick={() => {
                    audioEngine.playTap();
                    setHour(num);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r="13"
                    fill={isSelected ? "#ffda69" : "transparent"}
                  />
                  <text
                    x={x}
                    y={y + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill={isSelected ? "#25183d" : "#486357"}
                  >
                    {num}
                  </text>
                </g>
              );
            })}

            {/* Minute hand (fixed at 12) */}
            <line
              x1="110"
              y1="110"
              x2="110"
              y2="46"
              stroke="#175e4c"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Hour hand (rotates smoothly) */}
            <line
              x1="110"
              y1="110"
              x2="110"
              y2="62"
              stroke="#6336bf"
              strokeWidth="7"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 110 110)`}
              style={{ transition: "transform 0.25s ease" }}
            />
            <circle cx="110" cy="110" r="7" fill="#25183d" />
          </svg>
        </div>
      </div>
    </div>
  );
}
