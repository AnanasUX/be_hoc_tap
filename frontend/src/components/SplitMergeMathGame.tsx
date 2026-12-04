"use client";

import React, { useEffect, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

interface SplitMergeMathGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const ROUNDS = [
  { total: 5, leftCount: 2, emoji: "🍎", itemLabel: "quả táo", audio: "Hai quả táo cộng thêm ba quả táo bằng mấy quả táo nhỉ?" },
  { total: 6, leftCount: 4, emoji: "🍓", itemLabel: "quả dâu", audio: "Toán tách gộp: Gộp 4 và 2 được mấy nhỉ?" },
  { total: 7, leftCount: 3, emoji: "🍊", itemLabel: "quả cam", audio: "Bé hãy thêm quả cam vào giỏ bên phải để gộp lại đủ 7 quả nhé!" },
  { total: 8, leftCount: 5, emoji: "🍌", itemLabel: "quả chuối", audio: "Gộp 5 quả chuối với mấy quả chuối để được 8 quả nhỉ?" },
  { total: 9, leftCount: 4, emoji: "🍉", itemLabel: "miếng dưa", audio: "Gộp 4 với mấy để được 9 nhỉ?" },
  { total: 10, leftCount: 6, emoji: "🍇", itemLabel: "chùm nho", audio: "Gộp 6 với mấy để tròn 10 nào bé ơi!" },
  { total: 5, leftCount: 1, emoji: "⭐", itemLabel: "ngôi sao", audio: "1 cộng mấy bằng 5 nhỉ?" },
  { total: 6, leftCount: 3, emoji: "🌸", itemLabel: "bông hoa", audio: "3 thêm mấy để đủ 6 bông hoa?" },
  { total: 8, leftCount: 2, emoji: "🐚", itemLabel: "vỏ sò", audio: "2 vỏ sò thêm mấy vỏ sò để thành 8?" },
  { total: 10, leftCount: 5, emoji: "🦋", itemLabel: "bạn bướm", audio: "5 cộng 5 bằng mấy nhỉ? Bé thêm đủ 10 bạn bướm nhé!" },
];

export default function SplitMergeMathGame({ onBack, onAwardStars }: SplitMergeMathGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [rightCount, setRightCount] = useState(1);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState("");

  const round = ROUNDS[roundIdx];
  const needRight = round.total - round.leftCount;

  useEffect(() => {
    setSolved(false);
    setRightCount(1);
    setFeedback(`Gộp ${round.leftCount} ${round.itemLabel} với mấy ${round.itemLabel} để được ${round.total}?`);
    audioEngine.speak(round.audio);
  }, [roundIdx, round.leftCount, round.itemLabel, round.total, round.audio]);

  const handleCheck = () => {
    if (solved) return;
    if (rightCount === needRight) {
      setSolved(true);
      audioEngine.playCorrect();
      setFeedback(`Tuyệt vời! ${round.leftCount} + ${rightCount} = ${round.total}!`);
      setTimeout(() => {
        if (roundIdx + 1 < ROUNDS.length) {
          setRoundIdx((r) => r + 1);
        } else {
          audioEngine.playCelebrate();
          onAwardStars(3);
          onBack();
        }
      }, 1500);
    } else {
      audioEngine.playEncourage();
      setFeedback(
        rightCount < needRight
          ? `Đang có ${round.leftCount + rightCount} thôi, bé thêm ${round.itemLabel} nhé!`
          : `Hơi nhiều rồi (${round.leftCount + rightCount}), bé bớt đi nhé!`
      );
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
          🍎 Toán tách gộp vui (Mục tiêu: {round.total})
        </h2>
        <span
          style={{
            background: "#dff0d7",
            color: "#175e4c",
            borderRadius: "12px",
            padding: "6px 12px",
            fontWeight: 800,
            fontSize: "13px",
          }}
        >
          Vòng {roundIdx + 1} / {ROUNDS.length}
        </span>
      </div>

      {/* Main Split-Merge Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          background: "#dff0d7",
          borderRadius: "22px",
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {/* Formula Banner */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "16px",
            padding: "8px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 800, color: solved ? "#175e4c" : "#183d33" }}>
            {feedback}
          </span>
          <span style={{ fontSize: "20px", fontWeight: 900, color: "#6336bf", whiteSpace: "nowrap" }}>
            {round.leftCount} + {rightCount} = {round.leftCount + rightCount}
          </span>
        </div>

        {/* Two Baskets */}
        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {/* Fixed Left Basket */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#486357" }}>GIỎ TRÁI (CÓ SẴN)</span>
            <div style={{ fontSize: "clamp(1.8rem, 3.8vw, 2.8rem)", display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
              {Array.from({ length: round.leftCount }, (_, i) => (
                <span key={i}>{round.emoji}</span>
              ))}
            </div>
            <span style={{ fontSize: "22px", fontWeight: 900, color: "#175e4c" }}>{round.leftCount}</span>
          </div>

          {/* Interactive Right Basket */}
          <div
            style={{
              background: "#ffffff",
              border: "2px dashed #6336bf",
              borderRadius: "20px",
              padding: "12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf" }}>GIỎ PHẢI (BÉ TỰ CHỌN)</span>
            <div style={{ fontSize: "clamp(1.8rem, 3.8vw, 2.8rem)", display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
              {Array.from({ length: rightCount }, (_, i) => (
                <span key={i}>{round.emoji}</span>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setRightCount((c) => Math.max(0, c - 1));
                }}
                className="bvh-btn-surface"
                style={{ width: "40px", height: "40px", fontSize: "20px" }}
              >
                −
              </button>
              <span style={{ fontSize: "22px", fontWeight: 900, color: "#6336bf", minWidth: "28px", textAlign: "center" }}>
                {rightCount}
              </span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setRightCount((c) => Math.min(8, c + 1));
                }}
                className="bvh-btn-surface"
                style={{ width: "40px", height: "40px", fontSize: "20px" }}
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Check Button */}
        <button
          type="button"
          onClick={handleCheck}
          className="bvh-btn-primary"
          style={{ height: "46px", fontSize: "15px", width: "100%", flexShrink: 0 }}
        >
          {solved ? "Đúng rồi! ★" : `Kiểm tra gộp đủ ${round.total} ${round.itemLabel} ✓`}
        </button>
      </div>
    </div>
  );
}
