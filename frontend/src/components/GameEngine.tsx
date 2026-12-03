"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Volume2 } from "lucide-react";
import { Mascot } from "./Mascot";
import { RewardScreen } from "./RewardScreen";
import { audioEngine } from "@/lib/audioEngine";
import { getRandomCompanionReply } from "@/lib/aiCompanion";
import { AgeGroupCode, Lesson, MascotState, OptionItem } from "@/lib/types";

interface GameEngineProps {
  lesson: Lesson;
  ageGroup: AgeGroupCode | string;
  onComplete: (lessonId: number, starsEarned: number) => void;
  onExit: () => void;
  onPlayNextLesson: () => void;
}

const CARD_STYLES: Record<string, string> = {
  sunny: "bg-amber-100 border-amber-400 text-amber-900 hover:bg-amber-200",
  sky: "bg-sky-100 border-sky-400 text-sky-900 hover:bg-sky-200",
  meadow: "bg-emerald-100 border-emerald-400 text-emerald-900 hover:bg-emerald-200",
  berry: "bg-rose-100 border-rose-400 text-rose-900 hover:bg-rose-200",
  lavender: "bg-violet-100 border-violet-400 text-violet-900 hover:bg-violet-200",
};

export function GameEngine({
  lesson,
  ageGroup,
  onComplete,
  onExit,
  onPlayNextLesson,
}: GameEngineProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [speechBubble, setSpeechBubble] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCorrectLock, setIsCorrectLock] = useState(false);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const questions = lesson.questions;
  const currentQ = questions[currentIndex];

  // Adapt max options gently for 3-4 age group if needed
  const visibleOptions: OptionItem[] = React.useMemo(() => {
    if (!currentQ) return [];
    if (ageGroup === "3-4" && currentQ.options.length > 3) {
      const correct = currentQ.options.find(
        (o) => o.id === currentQ.correct_option_id
      );
      const others = currentQ.options
        .filter((o) => o.id !== currentQ.correct_option_id)
        .slice(0, 2);
      return correct ? [correct, ...others] : currentQ.options.slice(0, 3);
    }
    return currentQ.options;
  }, [currentQ, ageGroup]);

  useEffect(() => {
    if (!currentQ || finished) return;
    setSelectedId(null);
    setIsCorrectLock(false);
    setWobbleId(null);
    setMascotState("happy");
    setSpeechBubble(currentQ.prompt_text);

    const timer = setTimeout(() => {
      audioEngine.speak(currentQ.prompt_audio_text);
      setMascotState("idle");
    }, 250);

    return () => clearTimeout(timer);
  }, [currentIndex, currentQ, finished]);

  if (!questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <Mascot state="encouraging" size="lg" speechBubble="Bài học này đang được chuẩn bị thêm nhé!" />
        <button
          type="button"
          onClick={onExit}
          className="toy-btn mt-6 rounded-3xl bg-sky-400 text-white font-black text-xl px-8 py-4 border-b-[6px] border-sky-600 cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  if (finished) {
    return (
      <RewardScreen
        lesson={lesson}
        starsEarned={questions.length}
        onPlayNext={onPlayNextLesson}
        onGoHome={onExit}
      />
    );
  }

  const handleReplayAudio = () => {
    audioEngine.playTap();
    setMascotState("happy");
    audioEngine.speak(currentQ.prompt_audio_text, () => setMascotState("idle"));
  };

  const handleOptionTap = (option: OptionItem) => {
    if (isCorrectLock) return;
    setSelectedId(option.id);

    if (option.id === currentQ.correct_option_id) {
      // Positive Reinforcement (mix lesson praise with playful random praise)
      const praise =
        Math.random() < 0.45
          ? getRandomCompanionReply({ mode: "praise", ageGroup: String(ageGroup) })
          : currentQ.praise_text;
      setIsCorrectLock(true);
      setMascotState("excited");
      setSpeechBubble(praise);
      audioEngine.playCorrect();
      audioEngine.speak(praise);

      setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setFinished(true);
          onComplete(lesson.id, questions.length);
        }
      }, 1700);
    } else {
      // Gentle Encouragement (never a harsh X or penalty!)
      const encourage =
        Math.random() < 0.45
          ? getRandomCompanionReply({ mode: "encourage", ageGroup: String(ageGroup) })
          : currentQ.encourage_text;
      setWobbleId(option.id);
      setMascotState("encouraging");
      setSpeechBubble(encourage);
      audioEngine.playEncourage();
      audioEngine.speak(encourage);

      setTimeout(() => {
        setWobbleId(null);
        setMascotState("idle");
      }, 900);
    }
  };

  const isBubbleGame = currentQ.activity_type === "bubble_pop";

  return (
    <div className="container-fluid px-3 px-md-4 py-2 py-md-3 d-flex flex-column justify-content-between flex-grow-1 overflow-hidden">
      {/* Top Bar */}
      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
        <button
          type="button"
          onClick={() => {
            audioEngine.playTap();
            audioEngine.stopSpeaking();
            onExit();
          }}
          aria-label="Quay lại"
          className="toy-btn flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-lg font-extrabold text-[#2B2D42] border-2 border-slate-200 border-b-[5px] shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6 text-sky-500" />
          <span className="hidden sm:inline">Quay lại</span>
        </button>

        {/* Star Progress Bar */}
        <div className="flex items-center gap-2 bg-white/90 rounded-full px-5 py-2.5 border-2 border-amber-200 shadow-sm">
          {questions.map((q, idx) => {
            const done = idx < currentIndex || (idx === currentIndex && isCorrectLock);
            const active = idx === currentIndex && !isCorrectLock;
            return (
              <motion.span
                key={q.id}
                animate={active ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                transition={{ repeat: active ? Infinity : 0, duration: 1.5 }}
                className={`text-2xl sm:text-3xl transition-all ${
                  done
                    ? "opacity-100 drop-shadow"
                    : active
                    ? "opacity-90"
                    : "opacity-30 grayscale"
                }`}
              >
                ⭐
              </motion.span>
            );
          })}
        </div>

        {/* Replay Voice Button */}
        <button
          type="button"
          onClick={handleReplayAudio}
          aria-label="Nghe lại"
          className="toy-btn flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 px-4 py-3 text-lg font-black border-b-[5px] border-amber-600 shadow-sm cursor-pointer"
        >
          <Volume2 className="w-6 h-6" />
          <span className="hidden sm:inline">Nghe lại</span>
        </button>
      </div>

      {/* 2-Column Landscape Game Stage (Left: Mascot + Prompt Audio, Right: Options) */}
      <div className="row g-2 g-md-3 align-items-center flex-grow-1 min-h-0">
        {/* Left Column: Mascot + Center Target Audio */}
        <div className="col-12 col-sm-5 d-flex flex-column align-items-center justify-content-center gap-2">
          <Mascot
            state={mascotState}
            size="sm"
            speechBubble={speechBubble}
            onClick={handleReplayAudio}
          />
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              audioEngine.playTap();
              audioEngine.speak(
                currentQ.sample_audio_text || currentQ.prompt_audio_text
              );
            }}
            className="ds-toy-btn d-inline-flex align-items-center gap-2 bg-white px-4 py-2 shadow-sm border-3 border-sky-200 cursor-pointer"
          >
            <span className="d-flex align-items-center justify-center w-8 h-8 rounded-full bg-sky-400 text-white shadow-inner shrink-0">
              <Volume2 className="w-4 h-4" />
            </span>
            <span className="text-xl sm:text-2xl lg:text-3xl font-black text-[#2B2D42] tracking-wide">
              {currentQ.target_display || currentQ.prompt_text}
            </span>
          </motion.button>
        </div>

        {/* Right Column: Options Grid */}
        <div className="col-12 col-sm-7 d-flex align-items-center justify-content-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="row g-2 g-md-3 justify-content-center w-100"
            >
              {visibleOptions.map((option, idx) => {
                const colorClass =
                  CARD_STYLES[option.color || "sunny"] || CARD_STYLES.sunny;
                const isSelectedCorrect =
                  isCorrectLock && option.id === currentQ.correct_option_id;
                const isWobbling = wobbleId === option.id;
                const colClass =
                  visibleOptions.length === 2
                    ? "col-6"
                    : visibleOptions.length === 3
                    ? "col-4"
                    : "col-6 col-md-3";

                return (
                  <div key={option.id} className={colClass}>
                    <motion.button
                      type="button"
                      onClick={() => handleOptionTap(option)}
                      animate={
                        isSelectedCorrect
                          ? { scale: [1, 1.1, 1.04], rotate: [0, -3, 3, 0] }
                          : isWobbling
                          ? { x: [0, -10, 10, -8, 8, 0] }
                          : isBubbleGame
                          ? { y: [0, -8, 0] }
                          : {}
                      }
                      transition={
                        isBubbleGame && !isSelectedCorrect && !isWobbling
                          ? {
                              repeat: Infinity,
                              duration: 2.4 + idx * 0.4,
                              ease: "easeInOut",
                            }
                          : { duration: 0.45 }
                      }
                      className={`ds-toy-btn ds-option-card position-relative ${
                        isBubbleGame
                          ? "rounded-circle ratio ratio-1x1 mx-auto"
                          : ""
                      } ${colorClass} ${
                        isSelectedCorrect
                          ? "ring-4 ring-emerald-300 border-emerald-500"
                          : ""
                      }`}
                      style={isBubbleGame ? { maxWidth: "145px" } : undefined}
                    >
                      {/* Star burst on correct */}
                      {isSelectedCorrect && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1.4, opacity: 1 }}
                          className="position-absolute top-0 end-0 m-1 text-2xl sm:text-3xl pointer-events-none"
                        >
                          🌟
                        </motion.span>
                      )}

                      {option.emoji && !isBubbleGame && (
                        <span className="text-4xl sm:text-5xl mb-1 drop-shadow-sm">
                          {option.emoji}
                        </span>
                      )}

                      {isBubbleGame ? (
                        <span className="text-4xl sm:text-5xl font-black drop-shadow-sm d-flex align-items-center justify-content-center">
                          {option.label}
                        </span>
                      ) : (
                        <div className="d-flex align-items-baseline gap-1.5">
                          <span
                            className={`font-black ${
                              option.emoji ? "text-lg sm:text-2xl" : "text-4xl sm:text-5xl"
                            }`}
                          >
                            {option.label}
                          </span>
                          {option.sublabel && (
                            <span className="text-xl sm:text-2xl font-extrabold opacity-75">
                              {option.sublabel}
                            </span>
                          )}
                        </div>
                      )}
                    </motion.button>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
