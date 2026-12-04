"use client";

import React, { useEffect, useState } from "react";
import { audioEngine } from "@/lib/audioEngine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface KaraokeStoryGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

const STORY_SCENES = [
  {
    title: "Bông hoa nhỏ khát nước",
    lyrics: ["Ngoài", "vườn", "có", "bông", "hoa", "nhỏ", "đang", "khát", "nước!"],
    audio: "Ngoài vườn có bông hoa nhỏ đang khát nước! Bé hãy chọn bình tưới nước giúp cây nhé!",
    actionEmoji: "🚿",
    actionLabel: "Tưới nước cho hoa",
    beforeEmoji: "🥀",
    afterEmoji: "🌸✨",
    praise: "Tuyệt vời! Bông hoa được uống nước tươi tỉnh rồi!",
  },
  {
    title: "Thỏ con tìm cà rốt",
    lyrics: ["Bạn", "Thỏ", "con", "bụng", "đói", "meo", "đi", "tìm", "cà", "rốt!"],
    audio: "Ngày xưa ở khu vườn xanh, bạn Thỏ con bụng đói meo đi tìm món ăn yêu thích. Đố bé Thỏ con đang tìm gì?",
    actionEmoji: "🥕",
    actionLabel: "Tặng củ cà rốt",
    beforeEmoji: "🐰💭",
    afterEmoji: "🐰🥕💖",
    praise: "Đúng rồi! Thỏ con thích ăn củ cà rốt giòn tan!",
  },
  {
    title: "Gấu con chia bánh mật ong",
    lyrics: ["Gấu", "con", "có", "chiếc", "bánh", "thơm", "chia", "cho", "bạn", "Sóc!"],
    audio: "Gấu con có một chiếc bánh mật ong thơm phức và gặp bạn Sóc đang đói. Gấu con nên làm gì nhỉ?",
    actionEmoji: "🍯",
    actionLabel: "Chia sẻ cùng bạn",
    beforeEmoji: "🐻🍰🐿️",
    afterEmoji: "🐻🤝🐿️✨",
    praise: "Bé ngoan quá! Biết chia sẻ thật là đáng yêu!",
  },
  {
    title: "Gà trống gọi ông mặt trời",
    lyrics: ["Ò", "ó", "o!", "Gà", "trống", "cất", "tiếng", "gọi", "mặt", "trời", "lên!"],
    audio: "Mặt trời",
    actionEmoji: "☀️",
    actionLabel: "Đánh thức mặt trời",
    beforeEmoji: "🐓🌙",
    afterEmoji: "🐓☀️🌈",
    praise: "Tuyệt vời! Ông mặt trời tỏa nắng ấm áp rồi!",
  },
  {
    title: "Mèo con rửa mặt sạch sẽ",
    lyrics: ["Meo", "meo", "meo!", "Rửa", "mặt", "như", "mèo", "thật", "sạch", "xinh!"],
    audio: "Meo meo! Giỏi quá đi mất!",
    actionEmoji: "🧼",
    actionLabel: "Giúp mèo rửa mặt",
    beforeEmoji: "😿💦",
    afterEmoji: "😺✨🎀",
    praise: "Hoan hô! Bạn Mèo con sạch sẽ đáng yêu quá!",
  },
];

export default function KaraokeStoryGame({ onBack, onAwardStars }: KaraokeStoryGameProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState(0);
  const [actionDone, setActionDone] = useState(false);

  const scene = STORY_SCENES[sceneIdx];

  useEffect(() => {
    setActiveWordIdx(0);
    setActionDone(false);
    audioEngine.speak(scene.audio);

    const timer = setInterval(() => {
      setActiveWordIdx((w) => (w + 1 < scene.lyrics.length ? w + 1 : w));
    }, 450);

    return () => clearInterval(timer);
  }, [sceneIdx, scene.audio, scene.lyrics.length]);

  const handleAction = () => {
    if (actionDone) return;
    setActionDone(true);
    audioEngine.playCorrect();
    audioEngine.speak(scene.praise);
    setTimeout(() => {
      if (sceneIdx + 1 < STORY_SCENES.length) {
        setSceneIdx((s) => s + 1);
      } else {
        audioEngine.playCelebrate();
        onAwardStars(3);
        onBack();
      }
    }, 1700);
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
          🎵 Kể chuyện Karaoke: {scene.title}
        </h2>
        <button
          type="button"
          onClick={() => {
            setActiveWordIdx(0);
            audioEngine.speak(scene.audio);
          }}
          className="bvh-btn-surface px-3"
          style={{ height: "40px", fontSize: "13px" }}
        >
          ♫ Nghe lại
        </button>
      </div>

      {/* Scenic Story Stage */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          borderRadius: "22px",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "16px",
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

        {/* Karaoke Timed Lyrics Strip */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            background: "rgba(255,255,255,0.94)",
            borderRadius: "18px",
            padding: "12px 16px",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            justifyContent: "center",
            boxShadow: "0 6px 16px rgba(24,61,51,0.12)",
          }}
        >
          {scene.lyrics.map((word, idx) => {
            const isActive = idx <= activeWordIdx;
            const isCurrent = idx === activeWordIdx;
            return (
              <span
                key={`${sceneIdx}-${idx}`}
                style={{
                  padding: "3px 8px",
                  borderRadius: "10px",
                  fontSize: "clamp(1.05rem, 2vw, 1.45rem)",
                  fontWeight: 900,
                  background: isCurrent ? "#ffda69" : isActive ? "#dff0d7" : "transparent",
                  color: "#183d33",
                  transform: isCurrent ? "scale(1.08)" : "scale(1)",
                  transition: "all 0.2s ease",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>

        {/* Interactive Story Scene Center */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "24px",
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.92)",
              borderRadius: "24px",
              padding: "16px 28px",
              fontSize: "clamp(3rem, 6vw, 4.5rem)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
            }}
          >
            {actionDone ? scene.afterEmoji : scene.beforeEmoji}
          </div>

          <button
            type="button"
            onClick={handleAction}
            className="bvh-btn-primary"
            style={{
              height: "58px",
              padding: "0 24px",
              fontSize: "16px",
              borderRadius: "18px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: "24px" }}>{scene.actionEmoji}</span>
            <span>{actionDone ? "Tuyệt vời! ★" : scene.actionLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
