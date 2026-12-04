"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { audioEngine } from "@/lib/audioEngine";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface WordGuessGameProps {
  onBack: () => void;
  onAwardStars: (stars: number) => void;
}

interface WordItem {
  word: string;
  letters: string[];
  distractors: string[];
  emoji: string;
  riddle: string;
  audioPrompt: string;
  praise: string;
}

const WORD_BANK: WordItem[] = [
  {
    word: "CÁ",
    letters: ["C", "Á"],
    distractors: ["B", "O"],
    emoji: "🐟",
    riddle: "Bạn gì bơi lội dưới nước xanh mát nhỉ?",
    audioPrompt: "Bơi dưới nước xanh mát! Con hãy tìm bạn Cá nhé!",
    praise: "Tuyệt vời! Bạn Cá đang bơi tung tăng kìa!",
  },
  {
    word: "BÀ",
    letters: ["B", "À"],
    distractors: ["C", "Á"],
    emoji: "👵",
    riddle: "Bờ a ba huyền gì nào bé ơi?",
    audioPrompt: "Bờ a ba huyền Bà! Bé hãy chọn đúng chữ Bà có dấu huyền nhé!",
    praise: "Giỏi quá! Bờ a ba huyền Bà chính xác rồi!",
  },
  {
    word: "MẸ",
    letters: ["M", "Ẹ"],
    distractors: ["B", "Á"],
    emoji: "👩",
    riddle: "Người luôn yêu thương và chăm sóc bé mỗi ngày?",
    audioPrompt: "Tiếng Mẹ có dấu nặng chấm tròn ở dưới chữ e! Bé chọn chữ Mẹ nhé!",
    praise: "Đúng rồi! Chữ Mẹ có dấu nặng thật ấm áp!",
  },
  {
    word: "TÁO",
    letters: ["T", "Á", "O"],
    distractors: ["B", "C", "M"],
    emoji: "🍎",
    riddle: "Quả gì màu đỏ ngon lành, ăn giòn ngọt?",
    audioPrompt: "Đâu là quả táo đỏ ngon lành nhỉ?",
    praise: "Tuyệt vời! Quả táo đỏ mọng đây rồi!",
  },
  {
    word: "MÈO",
    letters: ["M", "È", "O"],
    distractors: ["C", "Á", "T"],
    emoji: "🐱",
    riddle: "Con gì kêu meo meo, thích bắt chuột?",
    audioPrompt: "Meo meo! Bạn Mèo con ở đâu rồi nhỉ?",
    praise: "Meo meo! Giỏi quá đi mất!",
  },
  {
    word: "CAM",
    letters: ["C", "A", "M"],
    distractors: ["T", "O", "B"],
    emoji: "🍊",
    riddle: "Quả tròn màu cam, vắt nước uống thật mát!",
    audioPrompt: "Quả cam",
    praise: "Hoan hô! Đúng là quả cam rồi!",
  },
  {
    word: "VỊT",
    letters: ["V", "Ị", "T"],
    distractors: ["M", "A", "C"],
    emoji: "🦆",
    riddle: "Bạn gì kêu cạp cạp, thích bơi dưới ao?",
    audioPrompt: "Con vịt",
    praise: "Giỏi quá! Đúng là bạn vịt rồi!",
  },
  {
    word: "HOA",
    letters: ["H", "O", "A"],
    distractors: ["B", "E", "M"],
    emoji: "🌸",
    riddle: "Nở rộ ngoài vườn, tỏa hương thơm ngát?",
    audioPrompt: "Ngoài vườn có bông hoa nhỏ đang khát nước! Bé hãy chọn bình tưới nước giúp cây nhé!",
    praise: "Tuyệt vời! Bông hoa thật xinh đẹp!",
  },
  {
    word: "CHÓ",
    letters: ["C", "H", "Ó"],
    distractors: ["M", "A", "B"],
    emoji: "🐶",
    riddle: "Gâu gâu! Bạn nhỏ giữ nhà rất ngoan?",
    audioPrompt: "Gâu gâu! Bạn Chó con đang ở đâu nhỉ? Con hãy chạm vào bạn Chó con nhé!",
    praise: "Gâu gâu! Con tìm đúng bạn Chó con rồi!",
  },
  {
    word: "VOI",
    letters: ["V", "O", "I"],
    distractors: ["C", "A", "T"],
    emoji: "🐘",
    riddle: "Ò e! Bạn to lớn có chiếc vòi thật dài?",
    audioPrompt: "Ò e! Bạn Voi có chiếc vòi thật dài đang ở đâu nhỉ?",
    praise: "Giỏi quá! Bạn Voi vẫy chiếc vòi chào bé kìa!",
  },
  {
    word: "CUA",
    letters: ["C", "U", "A"],
    distractors: ["R", "O", "M"],
    emoji: "🦀",
    riddle: "Kẹp kẹp! Bạn màu đỏ có hai chiếc càng to?",
    audioPrompt: "Kẹp kẹp! Đâu là bạn Cua đỏ có hai chiếc càng to nhỉ?",
    praise: "Hoan hô! Đúng là bạn Cua đỏ rồi!",
  },
  {
    word: "RÙA",
    letters: ["R", "Ù", "A"],
    distractors: ["C", "O", "B"],
    emoji: "🐢",
    riddle: "Bạn nhỏ mang chiếc mai cứng trên lưng, đi chậm rãi?",
    audioPrompt: "Con rùa",
    praise: "Tuyệt vời! Bạn Rùa con thật dễ thương!",
  },
  {
    word: "DÂU",
    letters: ["D", "Â", "U"],
    distractors: ["T", "O", "C"],
    emoji: "🍓",
    riddle: "Quả màu đỏ nhỏ xinh có nhiều hạt li ti, ăn rất ngọt?",
    audioPrompt: "Bé ơi! Hãy tìm quả dâu tây đỏ ngọt ngào nào!",
    praise: "Ngon tuyệt! Đúng là quả dâu tây rồi!",
  },
  {
    word: "NHO",
    letters: ["N", "H", "O"],
    distractors: ["C", "A", "M"],
    emoji: "🍇",
    riddle: "Chùm quả tròn màu tím mọc thành chùm ngọt lịm?",
    audioPrompt: "Chùm nho",
    praise: "Giỏi quá! Chùm nho tím mọng đây rồi!",
  },
  {
    word: "GÀ",
    letters: ["G", "À"],
    distractors: ["C", "Á", "B"],
    emoji: "🐔",
    riddle: "Ò ó o! Sáng sớm đánh thức cả nhà dậy?",
    audioPrompt: "Bà",
    praise: "Ò ó o! Đúng là bạn Gà trống rồi!",
  },
  {
    word: "BÒ",
    letters: ["B", "Ò"],
    distractors: ["M", "À", "O"],
    emoji: "🐄",
    riddle: "Ụm bò! Bạn cho bé uống sữa tươi mỗi ngày?",
    audioPrompt: "Chữ B",
    praise: "Tuyệt vời! Bạn Bò sữa thật đáng yêu!",
  },
  {
    word: "XE",
    letters: ["X", "E"],
    distractors: ["Ô", "T", "B"],
    emoji: "🚗",
    riddle: "Bíp bíp! Phương tiện có 4 bánh chạy trên đường?",
    audioPrompt: "Ô tô",
    praise: "Bíp bíp! Đúng là chiếc Xe ô tô rồi!",
  },
  {
    word: "NHÀ",
    letters: ["N", "H", "À"],
    distractors: ["B", "C", "O"],
    emoji: "🏠",
    riddle: "Nơi gia đình mình cùng sum họp ấm áp?",
    audioPrompt: "Bà",
    praise: "Hoan hô! Ngôi Nhà ấm áp của bé!",
  },
  {
    word: "CÂY",
    letters: ["C", "Â", "Y"],
    distractors: ["H", "O", "A"],
    emoji: "🌳",
    riddle: "Có thân, cành và tán lá xanh mát che bóng?",
    audioPrompt: "Màu xanh lá",
    praise: "Giỏi quá! Cây xanh tỏa bóng mát!",
  },
  {
    word: "SAO",
    letters: ["S", "A", "O"],
    distractors: ["T", "M", "C"],
    emoji: "⭐",
    riddle: "Lấp lánh trên bầu trời đêm cùng ông trăng?",
    audioPrompt: "Mặt trăng",
    praise: "Lấp lánh quá! Ngôi Sao sáng rực rỡ!",
  },
  {
    word: "MƯA",
    letters: ["M", "Ư", "A"],
    distractors: ["N", "A", "O"],
    emoji: "🌧️",
    riddle: "Tí tách rơi từ đám mây giúp cây cối xanh tươi?",
    audioPrompt: "Bình tưới nước",
    praise: "Tí tách! Bé đoán đúng hạt Mưa rồi!",
  },
  {
    word: "ONG",
    letters: ["O", "N", "G"],
    distractors: ["B", "C", "A"],
    emoji: "🐝",
    riddle: "Vo ve bay tìm hoa làm mật ngọt thơm?",
    audioPrompt: "Chữ O",
    praise: "Vo ve! Bạn Ong chăm chỉ đây rồi!",
  },
  {
    word: "CÚ",
    letters: ["C", "Ú"],
    distractors: ["M", "A", "O"],
    emoji: "🦉",
    riddle: "Bạn chim có đôi mắt to tròn thức vào ban đêm?",
    audioPrompt: "Chữ C",
    praise: "Tuyệt vời! Bạn Cú mèo thông thái!",
  },
  {
    word: "SỮA",
    letters: ["S", "Ữ", "A"],
    distractors: ["B", "O", "C"],
    emoji: "🥛",
    riddle: "Thức uống màu trắng thơm ngon giúp bé mau lớn?",
    audioPrompt: "Quả cam",
    praise: "Tuyệt vời! Uống Sữa mỗi ngày thật khỏe mạnh!",
  },
  {
    word: "MŨ",
    letters: ["M", "Ũ"],
    distractors: ["A", "C", "B"],
    emoji: "👒",
    riddle: "Đội trên đầu che nắng che mưa cho bé?",
    audioPrompt: "Chữ Â",
    praise: "Giỏi quá! Chiếc Mũ xinh xắn đây rồi!",
  },
  {
    word: "VỞ",
    letters: ["V", "Ở"],
    distractors: ["B", "A", "O"],
    emoji: "📓",
    riddle: "Quyển gì có nhiều trang giấy để bé tập viết chữ?",
    audioPrompt: "Chữ O",
    praise: "Chính xác! Quyển Vở sạch chữ đẹp!",
  },
  {
    word: "BÚT",
    letters: ["B", "Ú", "T"],
    distractors: ["C", "A", "M"],
    emoji: "✏️",
    riddle: "Dụng cụ giúp bé vẽ tranh và viết chữ lên giấy?",
    audioPrompt: "Chữ B",
    praise: "Siêu quá! Cây Bút chì xinh của bé!",
  },
  {
    word: "CỜ",
    letters: ["C", "Ờ"],
    distractors: ["H", "O", "A"],
    emoji: "🚩",
    riddle: "Lá gì tung bay phấp phới trên sân trường?",
    audioPrompt: "Chữ C",
    praise: "Hoan hô! Lá Cờ đỏ thắm tung bay!",
  },
  {
    word: "BÓNG",
    letters: ["B", "Ó", "N", "G"],
    distractors: ["C", "A", "M"],
    emoji: "⚽",
    riddle: "Đồ chơi hình tròn lăn trên sân cỏ?",
    audioPrompt: "Đâu là quả bóng tròn lăn trên sân nhỉ?",
    praise: "Hoan hô! Quả Bóng tròn đây rồi!",
  },
];

interface Tile {
  uid: string;
  char: string;
}

export default function WordGuessGame({ onBack, onAwardStars }: WordGuessGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [slots, setSlots] = useState<(Tile | null)[]>([]);
  const [solved, setSolved] = useState(false);
  const [wrongShake, setWrongShake] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);

  const item = WORD_BANK[roundIdx];

  const shuffledTiles: Tile[] = useMemo(() => {
    const all = [...item.letters, ...item.distractors].map((char, i) => ({
      uid: `${roundIdx}-${i}-${char}`,
      char,
    }));
    // Deterministic-ish shuffle per round
    return all.sort((a, b) => a.char.localeCompare(b.char) - ((roundIdx % 2) * 2 - 1));
  }, [item, roundIdx]);

  useEffect(() => {
    setSlots(Array(item.letters.length).fill(null));
    setSolved(false);
    setWrongShake(false);
    setFeedback(item.riddle);
    audioEngine.speak(item.audioPrompt);
  }, [roundIdx, item]);

  const usedUids = new Set(slots.filter((s): s is Tile => s !== null).map((s) => s.uid));

  const checkWord = (nextSlots: (Tile | null)[]) => {
    if (nextSlots.some((s) => s === null)) return;
    const formed = nextSlots.map((s) => s!.char).join("");
    if (formed === item.word) {
      setSolved(true);
      setFeedback(item.praise);
      audioEngine.playCorrect();
      audioEngine.speak(item.praise);
      setTimeout(() => {
        if (roundIdx + 1 < WORD_BANK.length) {
          setRoundIdx((r) => r + 1);
        } else {
          setCompleted(true);
          audioEngine.playCelebrate();
          onAwardStars(4);
        }
      }, 1500);
    } else {
      setWrongShake(true);
      audioEngine.playEncourage();
      setFeedback(`Chữ "${formed}" chưa đúng rồi! Chạm vào ô chữ để đổi lại nhé!`);
      setTimeout(() => setWrongShake(false), 600);
    }
  };

  const handleTilePick = (tile: Tile) => {
    if (solved || usedUids.has(tile.uid)) return;
    audioEngine.playTap();
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const nextSlots = [...slots];
    nextSlots[emptyIdx] = tile;
    setSlots(nextSlots);
    checkWord(nextSlots);
  };

  const handleSlotClear = (slotIdx: number) => {
    if (solved || !slots[slotIdx]) return;
    audioEngine.playTap();
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
  };

  const handleHintLetter = () => {
    if (solved) return;
    audioEngine.playTap();
    const targetIdx = slots.findIndex((s, i) => s?.char !== item.letters[i]);
    if (targetIdx === -1) return;
    const neededChar = item.letters[targetIdx];
    const available = shuffledTiles.find((t) => t.char === neededChar && !usedUids.has(t.uid));
    if (!available) return;
    const nextSlots = [...slots];
    nextSlots[targetIdx] = available;
    setSlots(nextSlots);
    setFeedback(`Thỏ Mây gợi ý chữ "${neededChar}" ở ô số ${targetIdx + 1} nhé!`);
    checkWord(nextSlots);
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
          🔤 Đoán từ vui cùng Thỏ Mây
        </h2>
        <span
          style={{
            background: "#eae2fa",
            color: "#6336bf",
            borderRadius: "12px",
            padding: "6px 12px",
            fontWeight: 800,
            fontSize: "13px",
          }}
        >
          Từ {roundIdx + 1} / {WORD_BANK.length}
        </span>
        <button
          type="button"
          onClick={() => audioEngine.speak(item.audioPrompt)}
          className="bvh-btn-surface px-3"
          style={{ height: "40px", fontSize: "13px" }}
        >
          ♫ Nghe gợi ý
        </button>
      </div>

      {/* Main Arena */}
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
            textAlign: "center",
            padding: "20px",
          }}
        >
          <span style={{ fontSize: "48px" }}>🏆</span>
          <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 800, color: "#183d33" }}>
            Bé đoán đúng hết {WORD_BANK.length} từ rồi! (+4 sao)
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
        <div
          style={{
            flex: 1,
            minHeight: 0,
            borderRadius: "24px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "10px",
            position: "relative",
            overflow: "hidden",
            border: "3px solid #d7c7f7",
            boxShadow: "inset 0 2px 0 rgba(255,255,255,0.6)",
          }}
        >
          <img
            src={`${BASE_PATH}/figma/san-choi-tim-chu.png`}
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

          {/* Clue + Picture */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              background: "rgba(255, 255, 255, 0.94)",
              backdropFilter: "blur(6px)",
              borderRadius: "20px",
              border: "2px solid #ebe2f8",
              padding: "10px 16px",
              display: "flex",
              alignItems: "center",
              gap: "14px",
              boxShadow: "0 6px 16px rgba(37, 24, 61, 0.12)",
            }}
          >
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "16px",
                background: "#fff2cc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "42px",
                flexShrink: 0,
              }}
            >
              {item.emoji}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: "11px", fontWeight: 800, color: "#6336bf" }}>CÂU ĐỐ ĐOÁN TỪ</span>
              <div style={{ fontSize: "clamp(0.95rem, 1.6vw, 1.15rem)", fontWeight: 800, color: "#183d33" }}>
                {feedback}
              </div>
            </div>
            <button
              type="button"
              onClick={handleHintLetter}
              className="bvh-btn-surface px-3 shrink-0"
              style={{ height: "38px", fontSize: "12px", background: "#fff2cc", borderColor: "#ffda69" }}
            >
              💡 Gợi ý 1 chữ
            </button>
          </div>

          {/* Word Slots */}
          <motion.div
            animate={wrongShake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
            transition={{ duration: 0.35 }}
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "center",
              gap: "14px",
            }}
          >
            {slots.map((slot, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSlotClear(i)}
                style={{
                  width: "clamp(66px, 9vw, 88px)",
                  height: "clamp(66px, 9vw, 88px)",
                  borderRadius: "20px",
                  background: solved
                    ? "linear-gradient(180deg, #dcfce7 0%, #bbf7d0 100%)"
                    : slot
                      ? "linear-gradient(180deg, #fff8dc 0%, #ffda69 100%)"
                      : "rgba(255, 255, 255, 0.92)",
                  border: solved
                    ? "3px solid #175e4c"
                    : slot
                      ? "3px solid #d99b00"
                      : "3px dashed #6336bf",
                  fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)",
                  fontWeight: 900,
                  color: "#183d33",
                  cursor: slot && !solved ? "pointer" : "default",
                  boxShadow: slot
                    ? "0 5px 0 #c98a00, 0 10px 18px rgba(37, 24, 61, 0.16)"
                    : "0 6px 14px rgba(37, 24, 61, 0.12)",
                }}
              >
                {slot ? slot.char : ""}
              </button>
            ))}
          </motion.div>

          {/* Letter Keyboard / Tray */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            {shuffledTiles.map((tile) => {
              const isUsed = usedUids.has(tile.uid);
              return (
                <button
                  key={tile.uid}
                  type="button"
                  disabled={isUsed || solved}
                  onClick={() => handleTilePick(tile)}
                  style={{
                    width: "clamp(58px, 7.8vw, 76px)",
                    height: "clamp(58px, 7.8vw, 76px)",
                    borderRadius: "18px",
                    background: "linear-gradient(180deg, #ffffff 0%, #fff4d6 100%)",
                    border: "2px solid #f0c965",
                    color: "#25183d",
                    fontSize: "clamp(1.45rem, 2.5vw, 2.05rem)",
                    fontWeight: 900,
                    opacity: isUsed ? 0.3 : 1,
                    cursor: isUsed ? "default" : "pointer",
                    boxShadow: isUsed
                      ? "none"
                      : "inset 0 2px 0 #ffffff, 0 5px 0 #dfb13c, 0 8px 14px rgba(37, 24, 61, 0.15)",
                    transition: "transform 0.12s ease",
                  }}
                >
                  {tile.char}
                </button>
              );
            })}
          </div>
        </div>
      )}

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
        <img src={`${BASE_PATH}/figma/tho-may-avatar.svg`} alt="Thỏ Mây" width={38} height={38} />
        <div style={{ fontSize: "12px", fontWeight: 700, color: "#486357" }}>
          Chạm vào các chữ cái bên dưới để ghép thành từ đúng với bức tranh nha!
        </div>
      </div>
    </div>
  );
}
