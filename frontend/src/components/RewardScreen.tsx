"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Home, Play } from "lucide-react";
import { Mascot } from "./Mascot";
import { audioEngine } from "@/lib/audioEngine";
import { Lesson } from "@/lib/types";

interface RewardScreenProps {
  lesson: Lesson;
  starsEarned: number;
  onPlayNext: () => void;
  onGoHome: () => void;
}

const CONFETTI_ITEMS = ["⭐", "🌟", "🎉", "✨", "🌸", "🎈", "💛", "🦋"];

export function RewardScreen({
  lesson,
  starsEarned,
  onPlayNext,
  onGoHome,
}: RewardScreenProps) {
  useEffect(() => {
    audioEngine.playCelebrate();
    audioEngine.speak(`Wow! Con đã khám phá xong ${lesson.title} rồi! Giỏi quá!`);
  }, [lesson.title]);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[78vh] px-4 py-8 overflow-hidden">
      {/* Floating Confetti */}
      {CONFETTI_ITEMS.map((item, idx) => (
        <motion.div
          key={idx}
          initial={{
            opacity: 0,
            y: 60,
            x: (idx - 3.5) * 45,
            scale: 0.5,
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            y: [-20, -180 - (idx % 3) * 40],
            x: (idx - 3.5) * 65,
            rotate: [0, idx % 2 === 0 ? 180 : -180],
            scale: [0.6, 1.3, 1],
          }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            repeatDelay: 0.6,
            delay: idx * 0.12,
          }}
          className="absolute top-1/2 text-3xl sm:text-4xl pointer-events-none select-none"
        >
          {item}
        </motion.div>
      ))}

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="relative z-10 flex flex-col items-center bg-white/95 rounded-[2.5rem] p-6 sm:p-10 shadow-2xl border-4 border-amber-300 max-w-lg w-full text-center"
      >
        <Mascot state="celebrating" size="lg" />

        {/* Stars Earned */}
        <div className="flex items-center justify-center gap-3 mt-4 mb-2">
          {Array.from({ length: Math.max(1, starsEarned) }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2 + i * 0.15, type: "spring", bounce: 0.6 }}
              className="text-4xl sm:text-5xl drop-shadow"
            >
              ⭐
            </motion.span>
          ))}
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-[#2B2D42] mt-2">
          Tuyệt vời quá bé ơi!
        </h2>
        <p className="text-lg sm:text-xl font-bold text-amber-600 mt-1">
          Con đã khám phá xong {lesson.title}!
        </p>

        {/* Badge Pill */}
        <div className="mt-5 inline-flex items-center gap-3 rounded-full bg-amber-100 border-2 border-amber-300 px-6 py-3">
          <span className="text-3xl">{lesson.icon_emoji}</span>
          <span className="text-lg font-extrabold text-amber-800">
            Huy hiệu {lesson.badge_label || lesson.title}
          </span>
        </div>

        {/* Big Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-8">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              onGoHome();
            }}
            className="toy-btn flex items-center justify-center gap-3 rounded-3xl bg-sky-400 hover:bg-sky-300 text-white font-black text-xl py-4 px-6 border-b-[6px] border-sky-600 shadow-lg cursor-pointer"
          >
            <Home className="w-7 h-7" />
            Về nhà
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              onPlayNext();
            }}
            className="toy-btn flex items-center justify-center gap-3 rounded-3xl bg-emerald-400 hover:bg-emerald-300 text-white font-black text-xl py-4 px-6 border-b-[6px] border-emerald-600 shadow-lg cursor-pointer"
          >
            <Play className="w-7 h-7 fill-current" />
            Chơi tiếp
          </button>
        </div>
      </motion.div>
    </div>
  );
}
