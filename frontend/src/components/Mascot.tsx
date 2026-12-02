"use client";

import React from "react";
import { motion } from "framer-motion";
import { MascotState } from "@/lib/types";

interface MascotProps {
  state?: MascotState;
  size?: "sm" | "md" | "lg";
  speechBubble?: string;
  onClick?: () => void;
}

export function Mascot({
  state = "idle",
  size = "md",
  speechBubble,
  onClick,
}: MascotProps) {
  const dimensions =
    size === "sm"
      ? "w-16 h-16"
      : size === "lg"
      ? "w-36 h-36 sm:w-44 sm:h-44"
      : "w-24 h-24 sm:w-28 sm:h-28";

  const bodyVariants = {
    idle: {
      y: [0, -5, 0],
      rotate: 0,
      scale: 1,
      transition: { repeat: Infinity, duration: 2.8, ease: "easeInOut" as const },
    },
    happy: {
      y: [0, -10, 0],
      scale: [1, 1.06, 1],
      transition: { repeat: 2, duration: 0.45, ease: "easeOut" as const },
    },
    excited: {
      y: [0, -18, 0, -14, 0],
      rotate: [-4, 4, -4, 0],
      scale: [1, 1.1, 1],
      transition: { duration: 0.9, ease: "easeOut" as const },
    },
    thinking: {
      rotate: [-5, -5],
      y: [0, -2, 0],
      transition: { repeat: Infinity, duration: 2, ease: "easeInOut" as const },
    },
    encouraging: {
      rotate: [0, 5, -5, 0],
      y: [0, -4, 0],
      transition: { duration: 0.8, ease: "easeInOut" as const },
    },
    celebrating: {
      y: [0, -24, 0, -18, 0],
      rotate: [-8, 8, -8, 8, 0],
      scale: [1, 1.12, 1, 1.08, 1],
      transition: { repeat: Infinity, duration: 1.4, ease: "easeInOut" as const },
    },
  };

  const isSmilingWide =
    state === "happy" || state === "excited" || state === "celebrating";

  return (
    <div className="relative inline-flex flex-col items-center">
      {speechBubble && (
        <motion.div
          key={speechBubble}
          initial={{ opacity: 0, y: 8, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-2 max-w-xs sm:max-w-sm rounded-3xl bg-white px-5 py-3 text-center text-base sm:text-lg font-extrabold text-[#2B2D42] shadow-lg border-4 border-amber-300 relative"
        >
          {speechBubble}
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r-4 border-b-4 border-amber-300 rotate-45" />
        </motion.div>
      )}

      <motion.button
        type="button"
        onClick={onClick}
        variants={bodyVariants}
        animate={state}
        whileTap={{ scale: 0.92 }}
        aria-label="Bạn Thỏ Mây"
        className={`relative ${dimensions} cursor-pointer focus:outline-none`}
      >
        {/* Sparkles for excited/celebrating */}
        {(state === "excited" || state === "celebrating") && (
          <>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.8], y: -12 }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="absolute -top-2 -left-2 text-xl sm:text-2xl pointer-events-none"
            >
              ✨
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.8], y: -14 }}
              transition={{ repeat: Infinity, duration: 1, delay: 0.35 }}
              className="absolute -top-2 -right-2 text-xl sm:text-2xl pointer-events-none"
            >
              ⭐
            </motion.span>
          </>
        )}

        <svg
          viewBox="0 0 160 160"
          className="w-full h-full drop-shadow-md"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left Ear */}
          <ellipse cx="56" cy="42" rx="16" ry="34" transform="rotate(-10 56 42)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
          <ellipse cx="57" cy="44" rx="9" ry="22" transform="rotate(-10 57 44)" fill="#FFB3C6" />

          {/* Right Ear */}
          <ellipse cx="104" cy="42" rx="16" ry="34" transform="rotate(10 104 42)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
          <ellipse cx="103" cy="44" rx="9" ry="22" transform="rotate(10 103 44)" fill="#FFB3C6" />

          {/* Celebrating Party Hat */}
          {state === "celebrating" && (
            <g>
              <polygon points="80,14 62,52 98,52" fill="#FF6B8B" stroke="#FFD166" strokeWidth="3" />
              <circle cx="80" cy="14" r="6" fill="#FFD166" />
            </g>
          )}

          {/* Body / Scarf */}
          <ellipse cx="80" cy="130" rx="34" ry="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
          <path d="M52 116 Q80 128 108 116" stroke="#4CC9F0" strokeWidth="10" strokeLinecap="round" />
          <circle cx="80" cy="122" r="6" fill="#FFD166" />

          {/* Head */}
          <ellipse cx="80" cy="86" rx="46" ry="40" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />

          {/* Rosy Cheeks */}
          <ellipse cx="49" cy="95" rx="9" ry="5.5" fill="#FF9EBB" opacity="0.7" />
          <ellipse cx="111" cy="95" rx="9" ry="5.5" fill="#FF9EBB" opacity="0.7" />

          {/* Eyes */}
          {isSmilingWide ? (
            <>
              <path d="M55 82 Q62 74 69 82" stroke="#2B2D42" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M91 82 Q98 74 105 82" stroke="#2B2D42" strokeWidth="4.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="62" cy="81" r="6.5" fill="#2B2D42" />
              <circle cx="60" cy="78.5" r="2.2" fill="#FFFFFF" />
              <circle cx="98" cy="81" r="6.5" fill="#2B2D42" />
              <circle cx="96" cy="78.5" r="2.2" fill="#FFFFFF" />
            </>
          )}

          {/* Cute Pink Nose */}
          <ellipse cx="80" cy="91" rx="5.5" ry="4" fill="#FF758F" />

          {/* Mouth */}
          {isSmilingWide ? (
            <path
              d="M68 98 Q80 112 92 98 Z"
              fill="#FF758F"
              stroke="#2B2D42"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          ) : state === "thinking" ? (
            <circle cx="80" cy="102" r="4" fill="#FF758F" />
          ) : (
            <path
              d="M71 99 Q80 107 89 99"
              stroke="#2B2D42"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </svg>
      </motion.button>
    </div>
  );
}
