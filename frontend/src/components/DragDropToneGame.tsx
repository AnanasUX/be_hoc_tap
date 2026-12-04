"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { audioEngine } from "@/lib/audioEngine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface DragDropToneGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const TONE_ROUNDS = [
  {
    baseWord: "Ma",
    targetWord: "Má",
    correctToneId: "sac",
    prompt: "Kéo dấu Sắc (´) thả lên trên chữ Ma để thành chữ Má!",
    audioPrompt: "Nghe kỹ nhé: Má! Tiếng Má có dấu sắc đi lên. Con hãy chọn chữ Má nhé!",
    praise: "Tuyệt vời! Tiếng Má có dấu sắc đi lên cao!",
  },
  {
    baseWord: "Ba",
    targetWord: "Bà",
    correctToneId: "huyen",
    prompt: "Kéo dấu Huyền (`) thả vào chữ Ba để thành chữ Bà!",
    audioPrompt: "Bờ a ba huyền Bà! Bé hãy chọn đúng chữ Bà có dấu huyền nhé!",
    praise: "Giỏi quá! Bờ a ba huyền Bà chính xác rồi!",
  },
  {
    baseWord: "Me",
    targetWord: "Mẹ",
    correctToneId: "nang",
    prompt: "Kéo dấu Nặng (.) thả vào chữ Me để thành chữ Mẹ!",
    audioPrompt: "Tiếng Mẹ có dấu nặng chấm tròn ở dưới chữ e! Bé chọn chữ Mẹ nhé!",
    praise: "Đúng rồi! Chữ Mẹ có dấu nặng thật ấm áp!",
  },
  {
    baseWord: "Ca",
    targetWord: "Cá",
    correctToneId: "sac",
    prompt: "Kéo dấu Sắc (´) thả vào chữ Ca để thành bạn Cá!",
    audioPrompt: "Con cá",
    praise: "Tuyệt vời! Cờ a ca sắc Cá!",
  },
  {
    baseWord: "Co",
    targetWord: "Cò",
    correctToneId: "huyen",
    prompt: "Kéo dấu Huyền (`) thả vào chữ Co để thành con Cò!",
    audioPrompt: "Chữ O",
    praise: "Giỏi quá! Cờ o co huyền Cò!",
  },
  {
    baseWord: "Tho",
    targetWord: "Thỏ",
    correctToneId: "hoi",
    prompt: "Kéo dấu Hỏi (?) thả vào chữ Tho để thành bạn Thỏ!",
    audioPrompt: "Thỏ Mây",
    praise: "Chính xác! Thờ o tho hỏi Thỏ!",
  },
  {
    baseWord: "Ga",
    targetWord: "Gà",
    correctToneId: "huyen",
    prompt: "Kéo dấu Huyền (`) thả vào chữ Ga để thành bạn Gà!",
    audioPrompt: "Bà",
    praise: "Hoan hô! Gờ a ga huyền Gà!",
  },
  {
    baseWord: "Be",
    targetWord: "Bé",
    correctToneId: "sac",
    prompt: "Kéo dấu Sắc (´) thả vào chữ Be để thành chữ Bé!",
    audioPrompt: "Má",
    praise: "Siêu quá! Bờ e be sắc Bé!",
  },
  {
    baseWord: "Nha",
    targetWord: "Nhà",
    correctToneId: "huyen",
    prompt: "Kéo dấu Huyền (`) thả vào chữ Nha để thành ngôi Nhà!",
    audioPrompt: "Bà",
    praise: "Tuyệt vời! Nhờ a nha huyền Nhà!",
  },
  {
    baseWord: "Bo",
    targetWord: "Bò",
    correctToneId: "huyen",
    prompt: "Kéo dấu Huyền (`) thả vào chữ Bo để thành bạn Bò sữa!",
    audioPrompt: "Chữ B",
    praise: "Đúng rồi! Bờ o bo huyền Bò!",
  },
];

const TONE_PILLS = [
  { id: "sac", symbol: "´", name: "Dấu Sắc", color: "#dff0d7" },
  { id: "huyen", symbol: "`", name: "Dấu Huyền", color: "#dff2fc" },
  { id: "hoi", symbol: "?", name: "Dấu Hỏi", color: "#eae2fa" },
  { id: "nang", symbol: ".", name: "Dấu Nặng", color: "#ffe3d3" },
];

export default function DragDropToneGame({ onBack, onAwardStars }: DragDropToneGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const dropZoneRef = useRef<HTMLDivElement | null>(null);

  const round = TONE_ROUNDS[roundIdx];

  useEffect(() => {
    setSolved(false);
    setFeedback(round.prompt);
    audioEngine.speak(round.audioPrompt);
  }, [roundIdx, round.prompt, round.audioPrompt]);

  const tryPlaceTone = (toneId: string) => {
    if (solved) return;
    if (toneId === round.correctToneId) {
      setSolved(true);
      setFeedback(round.praise);
      audioEngine.playCorrect();
      audioEngine.speak(round.praise);
      setTimeout(() => {
        if (roundIdx + 1 < TONE_ROUNDS.length) {
          setRoundIdx((r) => r + 1);
        } else {
          audioEngine.playCelebrate();
          onAwardStars(3);
          onBack();
        }
      }, 1700);
    } else {
      audioEngine.playEncourage();
      setFeedback("Chưa đúng dấu thanh rồi! Bé kéo dấu khác thử xem nhé!");
    }
  };

  const handleDragEnd = (
    toneId: string,
    info: { point: { x: number; y: number } }
  ) => {
    const zone = dropZoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const pad = 42;
    const inside =
      info.point.x >= rect.left - pad &&
      info.point.x <= rect.right + pad &&
      info.point.y >= rect.top - pad &&
      info.point.y <= rect.bottom + pad;
    if (inside) {
      tryPlaceTone(toneId);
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
          type="button"
          onClick={onBack}
          className="bvh-btn-surface"
          style={{ width: "44px", height: "44px", borderRadius: "14px", fontWeight: 800 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, flex: 1, fontSize: "18px", fontWeight: 800, color: "#183d33" }}>
          🧲 Kéo thả ghép dấu thanh
        </h2>
        <span
          style={{
            background: "#eae2fa",
            color: "#6336bf",
            borderRadius: "12px",
            padding: "6px 12px",
            fontSize: "13px",
            fontWeight: 800,
          }}
        >
          Vòng {roundIdx + 1} / {TONE_ROUNDS.length}
        </span>
        <button
          type="button"
          onClick={() => audioEngine.speak(round.audioPrompt)}
          className="bvh-btn-surface px-3"
          style={{ height: "40px", fontSize: "13px" }}
        >
          ♫ Nghe mẫu
        </button>
      </div>

      {/* Drag & Drop Arena */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          background: "#dff2fc",
          borderRadius: "22px",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Drop Zone */}
        <div
          ref={dropZoneRef}
          style={{
            background: solved ? "#dff0d7" : "#ffffff",
            border: solved ? "3px solid #175e4c" : "3px dashed #6336bf",
            borderRadius: "24px",
            padding: "14px 40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minWidth: "240px",
            boxShadow: "0 8px 20px rgba(37, 24, 61, 0.08)",
            transition: "all 0.2s ease",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 800, color: "#6336bf" }}>
            {solved ? "★ GHÉP THÀNH CÔNG!" : "THẢ DẤU VÀO ĐÂY"}
          </span>
          <div
            style={{
              fontSize: "clamp(3rem, 7vw, 4.8rem)",
              fontWeight: 900,
              color: "#183d33",
              lineHeight: 1.1,
            }}
          >
            {solved ? round.targetWord : round.baseWord}
          </div>
        </div>

        {/* Draggable Tone Pills */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(90px, 150px))",
            gap: "12px",
            width: "100%",
            justifyContent: "center",
          }}
        >
          {TONE_PILLS.map((pill) => (
            <motion.div
              key={`${roundIdx}-${pill.id}`}
              drag={!solved}
              dragSnapToOrigin
              whileDrag={{ scale: 1.12, zIndex: 30, boxShadow: "0 12px 24px rgba(0,0,0,0.18)" }}
              whileHover={{ scale: 1.04 }}
              onDragEnd={(_, info) => handleDragEnd(pill.id, info)}
              onClick={() => tryPlaceTone(pill.id)}
              style={{
                background: pill.color,
                border: "2px solid #ffffff",
                borderRadius: "18px",
                padding: "10px 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: solved ? "default" : "grab",
                userSelect: "none",
                touchAction: "none",
                boxShadow: "0 4px 0 rgba(23,71,54,0.14)",
              }}
            >
              <span style={{ fontSize: "28px", fontWeight: 900, color: "#183d33", lineHeight: 1 }}>
                {pill.symbol}
              </span>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#486357", marginTop: "4px" }}>
                {pill.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mascot Bottom Bar */}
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
        <img src={`${BASE_PATH}/figma/tho-may-avatar.svg`} alt="Thỏ Mây" width={40} height={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "14px", fontWeight: 800, color: "#183d33" }}>Thỏ Mây hướng dẫn</div>
          <div style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>{feedback}</div>
        </div>
      </div>
    </div>
  );
}
