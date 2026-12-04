"use client";

import React, { useState, useEffect } from "react";
import { audioEngine } from "@/lib/audioEngine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export type MiniGameMode = "match_case" | "sort_basket";

interface MiniGameStageProps {
  mode: MiniGameMode;
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const MATCH_ROUNDS = [
  {
    upper: ["A", "Ă"],
    lower: ["ă", "a"],
    pairs: { A: "a", Ă: "ă" } as Record<string, string>,
  },
  {
    upper: ["Â", "B"],
    lower: ["b", "â"],
    pairs: { Â: "â", B: "b" } as Record<string, string>,
  },
  {
    upper: ["O", "Ô"],
    lower: ["ô", "o"],
    pairs: { O: "o", Ô: "ô" } as Record<string, string>,
  },
  {
    upper: ["C", "D"],
    lower: ["d", "c"],
    pairs: { C: "c", D: "d" } as Record<string, string>,
  },
  {
    upper: ["Đ", "E"],
    lower: ["e", "đ"],
    pairs: { Đ: "đ", E: "e" } as Record<string, string>,
  },
  {
    upper: ["G", "H"],
    lower: ["h", "g"],
    pairs: { G: "g", H: "h" } as Record<string, string>,
  },
  {
    upper: ["M", "N"],
    lower: ["n", "m"],
    pairs: { M: "m", N: "n" } as Record<string, string>,
  },
];

const SORT_ITEMS = [
  { id: "strawberry", emoji: "🍓", label: "Quả dâu", group: "fruit" },
  { id: "teddy", emoji: "🧸", label: "Gấu bông", group: "toy" },
  { id: "apple", emoji: "🍎", label: "Quả táo", group: "fruit" },
  { id: "car", emoji: "🚗", label: "Ô tô", group: "toy" },
  { id: "orange", emoji: "🍊", label: "Quả cam", group: "fruit" },
  { id: "ball", emoji: "⚽", label: "Quả bóng", group: "toy" },
  { id: "banana", emoji: "🍌", label: "Quả chuối", group: "fruit" },
  { id: "robot", emoji: "🤖", label: "Rô-bốt", group: "toy" },
  { id: "grape", emoji: "🍇", label: "Chùm nho", group: "fruit" },
  { id: "puzzle", emoji: "🧩", label: "Xếp hình", group: "toy" },
];

export default function MiniGameStage({ mode, onBack, onAwardStars }: MiniGameStageProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedUpper, setSelectedUpper] = useState<string | null>(null);
  const [matchedUpper, setMatchedUpper] = useState<string[]>([]);
  const [sortIdx, setSortIdx] = useState(0);
  const [itemPicked, setItemPicked] = useState(false);
  const [feedback, setFeedback] = useState("Ví dụ: A đi với a.");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setRoundIdx(0);
    setSelectedUpper(null);
    setMatchedUpper([]);
    setSortIdx(0);
    setItemPicked(false);
    setCompleted(false);

    if (mode === "match_case") {
      setFeedback("Ví dụ: A đi với a.");
      audioEngine.speak("Ghép hoa và thường! Bé hãy chọn một chữ hoa và một chữ thường giống nhau nhé!");
    } else {
      setFeedback("Chạm đồ vật, rồi chạm một giỏ.");
      audioEngine.speak("Phân loại vào giỏ! Bé hãy chạm vào đồ vật rồi chạm vào giỏ đúng nhóm nhé!");
    }
  }, [mode]);

  const currentMatch = MATCH_ROUNDS[roundIdx];
  const currentSort = SORT_ITEMS[sortIdx];

  const handleLowerPick = (low: string) => {
    if (!selectedUpper) {
      setFeedback("Bé hãy chọn 1 chữ hoa ở cột bên trái trước nhé!");
      audioEngine.playTap();
      return;
    }
    if (currentMatch.pairs[selectedUpper] === low) {
      audioEngine.playCorrect();
      audioEngine.speak("Đúng cặp rồi! Bé giỏi quá!");
      const nextMatched = [...matchedUpper, selectedUpper];
      setMatchedUpper(nextMatched);
      setSelectedUpper(null);
      setFeedback(`Tuyệt vời! ${selectedUpper} đi với ${low}!`);
      if (nextMatched.length === currentMatch.upper.length) {
        if (roundIdx + 1 < MATCH_ROUNDS.length) {
          setTimeout(() => {
            setRoundIdx((r) => r + 1);
            setMatchedUpper([]);
            setFeedback("Tiếp tục ghép cặp mới nhé!");
          }, 800);
        } else {
          setTimeout(() => {
            setCompleted(true);
            audioEngine.playCelebrate();
            onAwardStars(2);
          }, 700);
        }
      }
    } else {
      audioEngine.playEncourage();
      audioEngine.speak("Chưa đúng cặp rồi! Bé nhìn kỹ lại chữ hoa và chữ thường nhé!");
      setFeedback(`Chưa đúng rồi! Bé thử tìm chữ thường của ${selectedUpper} nha.`);
    }
  };

  const handleBasketPick = (group: "fruit" | "toy") => {
    if (!itemPicked) {
      setItemPicked(true);
    }
    if (currentSort.group === group) {
      audioEngine.playCorrect();
      audioEngine.speak("Đúng giỏ rồi! Bé thật thông minh!");
      setFeedback(`Chính xác! ${currentSort.label} đã vào đúng giỏ!`);
      if (sortIdx + 1 < SORT_ITEMS.length) {
        setTimeout(() => {
          setSortIdx((s) => s + 1);
          setItemPicked(false);
        }, 750);
      } else {
        setTimeout(() => {
          setCompleted(true);
          audioEngine.playCelebrate();
          onAwardStars(2);
        }, 700);
      }
    } else {
      audioEngine.playEncourage();
      audioEngine.speak("Ồ chưa đúng giỏ rồi! Bé nghĩ xem đồ vật này thuộc nhóm nào nhé!");
      setFeedback(`Chưa đúng giỏ rồi! ${currentSort.label} thuộc nhóm nào nhỉ?`);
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
        padding: "12px 18px",
        background: "#fff9ea",
        overflow: "hidden",
      }}
    >
      {/* Top Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        <button
          onClick={onBack}
          className="bvh-btn-surface"
          style={{
            width: "44px",
            height: "44px",
            borderRadius: "14px",
            fontSize: "16px",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, flex: 1, fontSize: "18px", fontWeight: 800, color: "#183d33" }}>
          {mode === "match_case" ? "Ghép hoa và thường" : "Phân loại vào giỏ"}
        </h2>
        <span
          style={{
            background: "#ffffff",
            border: "1px solid #cdddce",
            borderRadius: "12px",
            padding: "6px 12px",
            fontSize: "13px",
            fontWeight: 800,
            color: "#175e4c",
          }}
        >
          {mode === "match_case"
            ? `Vòng ${roundIdx + 1}/${MATCH_ROUNDS.length}`
            : `Món ${sortIdx + 1}/${SORT_ITEMS.length}`}
        </span>
      </div>

      {/* Main Playground */}
      {completed ? (
        <div
          style={{
            flex: 1,
            background: "#dff0d7",
            borderRadius: "22px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "20px",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: "42px" }}>🌟</span>
          <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 800, color: "#183d33" }}>
            Hoàn thành xuất sắc! (+2 sao)
          </h2>
          <p style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#486357" }}>
            Bé đã hoàn thành trò chơi cùng Thỏ Mây rồi!
          </p>
          <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
            <button
              onClick={onBack}
              className="bvh-btn-teal"
              style={{ height: "44px", padding: "0 20px", borderRadius: "14px", fontWeight: 800, cursor: "pointer" }}
            >
              Về bài học
            </button>
          </div>
        </div>
      ) : mode === "match_case" ? (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#eae2fa",
            borderRadius: "22px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "24px", fontWeight: 800, color: "#183d33" }}>Ghép hoa và thường</h3>
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#486357" }}>
              Chọn một chữ ở mỗi bên.
            </p>
          </div>

          <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {/* Uppercase Column */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "15px",
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#175e4c" }}>Chữ hoa</span>
              <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                {currentMatch.upper.map((u) => {
                  const isMatched = matchedUpper.includes(u);
                  const isSelected = selectedUpper === u;
                  return (
                    <button
                      key={u}
                      disabled={isMatched}
                      onClick={() => {
                        audioEngine.playTap();
                        setSelectedUpper(u);
                        setFeedback(`Bé đã chọn chữ hoa ${u}. Giờ chạm chữ thường tương ứng nhé!`);
                      }}
                      style={{
                        background: isMatched ? "#dff0d7" : isSelected ? "#ffda69" : "#ffffff",
                        border: isSelected ? "2px solid #175e4c" : "1px solid #cdddce",
                        borderRadius: "14px",
                        fontSize: "clamp(2rem, 4.5vw, 3rem)",
                        fontWeight: 800,
                        color: "#183d33",
                        cursor: isMatched ? "default" : "pointer",
                        opacity: isMatched ? 0.55 : 1,
                        boxShadow: "0 3px 0 rgba(23,71,54,0.15)",
                      }}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lowercase Column */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "15px",
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#175e4c" }}>Chữ thường</span>
              <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                {currentMatch.lower.map((l) => {
                  const matchedForLower = Object.entries(currentMatch.pairs).some(
                    ([u, low]) => low === l && matchedUpper.includes(u)
                  );
                  return (
                    <button
                      key={l}
                      disabled={matchedForLower}
                      onClick={() => handleLowerPick(l)}
                      style={{
                        background: matchedForLower ? "#dff0d7" : "#ffffff",
                        border: "1px solid #cdddce",
                        borderRadius: "14px",
                        fontSize: "clamp(2rem, 4.5vw, 3rem)",
                        fontWeight: 800,
                        color: "#183d33",
                        cursor: matchedForLower ? "default" : "pointer",
                        opacity: matchedForLower ? 0.55 : 1,
                        boxShadow: "0 3px 0 rgba(23,71,54,0.15)",
                      }}
                    >
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            background: "#ffe3d3",
            borderRadius: "22px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: "24px", fontWeight: 800, color: "#183d33" }}>Phân loại vào giỏ</h3>
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#486357" }}>
              Bé đưa {currentSort.label.toLowerCase()} về đúng nhóm.
            </p>
          </div>

          <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
            <button
              onClick={() => {
                audioEngine.playTap();
                setItemPicked(true);
                setFeedback(`Bé đang cầm ${currentSort.label}. Hãy chạm vào giỏ đúng nhóm!`);
              }}
              style={{
                background: "#ffda69",
                border: itemPicked ? "3px solid #175e4c" : "1px solid transparent",
                borderRadius: "18px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                cursor: "pointer",
              }}
            >
              <span style={{ fontSize: "clamp(2.2rem, 5vw, 3rem)" }}>{currentSort.emoji}</span>
              <span style={{ fontSize: "17px", fontWeight: 800, color: "#183d33" }}>{currentSort.label}</span>
              <span style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>Đồ vật cần xếp</span>
            </button>

            <button
              onClick={() => handleBasketPick("fruit")}
              style={{
                background: "#ffffff",
                border: "1px solid #cdddce",
                borderRadius: "18px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                cursor: "pointer",
                boxShadow: "0 3px 0 rgba(23,71,54,0.12)",
              }}
            >
              <span style={{ fontSize: "clamp(2.2rem, 5vw, 3rem)" }}>🍎</span>
              <span style={{ fontSize: "17px", fontWeight: 800, color: "#183d33" }}>Trái cây</span>
              <span style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>Giỏ 1</span>
            </button>

            <button
              onClick={() => handleBasketPick("toy")}
              style={{
                background: "#ffffff",
                border: "1px solid #cdddce",
                borderRadius: "18px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "4px",
                cursor: "pointer",
                boxShadow: "0 3px 0 rgba(23,71,54,0.12)",
              }}
            >
              <span style={{ fontSize: "clamp(2.2rem, 5vw, 3rem)" }}>🧸</span>
              <span style={{ fontSize: "17px", fontWeight: 800, color: "#183d33" }}>Đồ chơi</span>
              <span style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>Giỏ 2</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Mascot Bar */}
      <div
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "6px 12px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          flexShrink: 0,
        }}
      >
        <img
          src={`${BASE_PATH}/figma/tho-may-avatar.svg`}
          alt="Thỏ Mây"
          style={{ width: "42px", height: "42px", objectFit: "contain" }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "#183d33" }}>Thỏ Mây nhắc bé</div>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>{feedback}</div>
        </div>
      </div>
    </div>
  );
}
