"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mascot } from "./Mascot";
import { RewardScreen } from "./RewardScreen";
import { getRandomCompanionReply } from "@/lib/aiCompanion";
import { audioEngine } from "@/lib/audioEngine";
import { AgeGroupCode, Lesson, MascotState, OptionItem } from "@/lib/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

interface GameEngineProps {
  lesson: Lesson;
  ageGroup: AgeGroupCode | string;
  onComplete: (lessonId: number, starsEarned: number) => void;
  onExit: () => void;
  onPlayNextLesson: () => void;
}

export function GameEngine({
  lesson,
  ageGroup,
  onComplete,
  onExit,
  onPlayNextLesson,
}: GameEngineProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [speechBubble, setSpeechBubble] = useState<string>("");
  const [isCorrectLock, setIsCorrectLock] = useState(false);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setShowIntro(true);
    setFinished(false);
    setIsCorrectLock(false);
    setWobbleId(null);
  }, [lesson.id]);

  const questions = lesson.questions;
  const currentQ = questions[currentIndex];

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
    if (!currentQ || finished || showIntro) return;
    setIsCorrectLock(false);
    setWobbleId(null);
    setMascotState("happy");
    setSpeechBubble(currentQ.prompt_text);

    const timer = setTimeout(() => {
      audioEngine.speak(currentQ.prompt_audio_text);
      setMascotState("idle");
    }, 250);

    return () => clearTimeout(timer);
  }, [currentIndex, currentQ, finished, showIntro]);

  if (!questions || questions.length === 0) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center flex-grow-1 p-4 text-center">
        <Mascot
          state="encouraging"
          size="md"
          speechBubble="Bài học này đang được chuẩn bị thêm nhé!"
        />
        <button
          type="button"
          onClick={onExit}
          className="bvh-btn-teal mt-4 px-5 py-2.5 text-base"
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

  if (showIntro) {
    return (
      <div className="container-fluid px-3 px-md-4 py-2 d-flex flex-column justify-content-between flex-grow-1 min-h-0 gap-2">
        <div className="d-flex align-items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              onExit();
            }}
            aria-label="Quay lại"
            className="bvh-btn-surface d-flex align-items-center justify-content-center shrink-0"
            style={{ width: "42px", height: "42px", fontSize: "16px" }}
          >
            ←
          </button>
          <span className="font-black" style={{ color: "var(--bvh-text)", fontSize: "18px" }}>
            {lesson.title}
          </span>
        </div>

        <div
          className="flex-grow-1 min-h-0 d-flex align-items-center p-3 p-md-4 gap-3"
          style={{ background: "var(--bvh-leaf)", borderRadius: "22px" }}
        >
          <div className="flex-grow-1 d-flex flex-column justify-content-center gap-2">
            <span className="font-extrabold uppercase" style={{ fontSize: "12px", color: "var(--bvh-primary)" }}>
              ✦ NHIỆM VỤ · {questions.length} CÂU HỎI
            </span>
            <h2 className="m-0 font-black" style={{ color: "var(--bvh-text)", fontSize: "clamp(1.4rem, 3vw, 2.2rem)" }}>
              {lesson.title}
            </h2>
            <p className="m-0 font-bold" style={{ color: "var(--bvh-muted)", fontSize: "clamp(0.9rem, 1.4vw, 1.05rem)" }}>
              {questions[0]?.prompt_text || "Nghe thật kỹ, nhìn hình và chạm vào đáp án đúng cùng Thỏ Mây nhé!"}
            </p>
            <div className="mt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setShowIntro(false);
                }}
                className="bvh-btn-teal px-4 py-2 text-sm sm:text-base"
              >
                Bắt đầu →
              </button>
            </div>
          </div>

          <div
            className="d-none d-sm-flex flex-column align-items-center justify-content-center gap-2 p-3 h-100 shrink-0"
            style={{ background: "#ffffff", borderRadius: "18px", width: "clamp(160px, 24vw, 238px)" }}
          >
            <motion.img
              src={`${BASE_PATH}/figma/tho-may-avatar.svg`}
              alt="Thỏ Mây"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
              style={{ width: "clamp(72px, 10vw, 108px)", height: "clamp(72px, 10vw, 108px)" }}
            />
            <span className="font-black" style={{ color: "var(--bvh-primary)", fontSize: "clamp(1.3rem, 2.4vw, 1.9rem)" }}>
              {lesson.badge_label}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const handleReplayAudio = () => {
    audioEngine.playTap();
    setMascotState("happy");
    audioEngine.speak(currentQ.prompt_audio_text, () => setMascotState("idle"));
  };

  const handleHint = () => {
    audioEngine.playTap();
    const hint = getRandomCompanionReply({
      mode: "story_hint",
      ageGroup: String(ageGroup),
    });
    setSpeechBubble(hint);
    setMascotState("thinking");
    audioEngine.speak(hint, () => setMascotState("idle"));
  };

  const handleOptionTap = (option: OptionItem) => {
    if (isCorrectLock) return;

    if (option.id === currentQ.correct_option_id) {
      const praise =
        Math.random() < 0.45
          ? getRandomCompanionReply({
              mode: "praise",
              ageGroup: String(ageGroup),
            })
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
      const encourage =
        Math.random() < 0.45
          ? getRandomCompanionReply({
              mode: "encourage",
              ageGroup: String(ageGroup),
            })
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
    <div className="container-fluid px-3 px-md-4 py-2 d-flex flex-column justify-content-between flex-grow-1 min-h-0 gap-2">
      {/* Top Bar (Figma B02) */}
      <div className="d-flex align-items-center justify-content-between gap-2 shrink-0">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              audioEngine.stopSpeaking();
              onExit();
            }}
            aria-label="Quay lại"
            className="bvh-btn-surface d-flex align-items-center justify-content-center shrink-0"
            style={{ width: "42px", height: "42px", fontSize: "16px" }}
          >
            ←
          </button>
          <span
            className="font-black truncate"
            style={{
              color: "var(--bvh-text)",
              fontSize: "clamp(0.95rem, 1.4vw, 1.15rem)",
            }}
          >
            {lesson.title}
          </span>
        </div>

        <div className="d-flex align-items-center gap-2 shrink-0">
          {/* Progress Pill */}
          <div
            className="d-flex align-items-center gap-2 px-3 py-1.5 font-bold text-xs sm:text-sm"
            style={{
              background: "var(--bvh-leaf)",
              color: "var(--bvh-primary)",
              borderRadius: "14px",
            }}
          >
            <span>
              {questions.map((_, idx) =>
                idx <= currentIndex ? "●" : "○"
              ).join(" ")}
            </span>
            <span>
              {currentIndex + 1} / {questions.length}
            </span>
          </div>

          <button
            type="button"
            onClick={handleReplayAudio}
            className="bvh-btn-surface px-3 py-1.5 text-xs sm:text-sm"
            style={{ height: "42px" }}
          >
            ♫ Nghe lại
          </button>
        </div>
      </div>

      {/* Scenic Play Arena (Figma B02) */}
      <div
        className="position-relative flex-grow-1 min-h-0 d-flex align-items-center p-2 p-md-3 overflow-hidden"
        style={{ borderRadius: "22px" }}
      >
        <img
          src={`${BASE_PATH}/figma/san-choi-tim-chu.png`}
          alt=""
          aria-hidden="true"
          className="position-absolute inset-0 w-100 h-100 object-cover pointer-events-none"
          style={{ left: 0, top: 0 }}
        />

        <div
          className="row g-2 g-md-3 align-items-stretch w-100 position-relative"
          style={{ zIndex: 2 }}
        >
          {/* Left Sample / Prompt Card */}
          <div className="col-12 col-sm-4 d-flex">
            <div
              className="w-100 d-flex flex-column align-items-center justify-content-center p-2 p-md-3 text-center"
              style={{
                background: "var(--bvh-surface)",
                border: "1px solid var(--bvh-line)",
                borderRadius: "18px",
              }}
            >
              <span
                className="font-bold uppercase"
                style={{ fontSize: "11px", color: "#28557e" }}
              >
                MẪU CÂU HỎI
              </span>
              <div
                className="font-black my-1 my-md-2 leading-none"
                style={{
                  color: "#28557e",
                  fontSize: "clamp(1.6rem, 3.8vw, 3.2rem)",
                }}
              >
                {currentQ.target_display || currentQ.prompt_text}
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  audioEngine.speak(
                    currentQ.sample_audio_text || currentQ.prompt_audio_text
                  );
                }}
                className="bvh-btn-surface px-3 py-1.5 text-xs sm:text-sm"
                style={{
                  background: "var(--bvh-sky)",
                  borderColor: "var(--bvh-line)",
                  color: "var(--bvh-text)",
                }}
              >
                ♫ Nghe mẫu
              </button>
            </div>
          </div>

          {/* Right Answer Options */}
          <div className="col-12 col-sm-8 d-flex flex-column justify-content-center gap-1.5">
            <div className="d-flex align-items-center justify-content-between gap-2">
              <div className="d-none d-sm-inline-flex px-2.5 py-0.5 rounded-lg bg-white font-bold text-[11px]" style={{ color: "var(--bvh-primary)" }}>
                {isBubbleGame ? "CHẠM ĐỂ BẮT BONG BÓNG" : "CHẠM VÀO ĐÁP ÁN ĐÚNG"}
              </div>
              {isCorrectLock && (
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="px-3 py-0.5 rounded-full font-black text-xs"
                  style={{ background: "#ffda69", color: "#183d33", boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}
                >
                  ★ Đúng rồi! +1 sao
                </motion.div>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="row g-2 g-md-3 w-100"
              >
                {visibleOptions.map((option, idx) => {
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
                            ? { scale: [1, 1.08, 1.03] }
                            : isWobbling
                            ? { x: [0, -8, 8, -6, 6, 0] }
                            : isBubbleGame
                            ? { y: [0, -6, 0] }
                            : {}
                        }
                        transition={
                          isBubbleGame && !isSelectedCorrect && !isWobbling
                            ? {
                                repeat: Infinity,
                                duration: 2.2 + idx * 0.35,
                                ease: "easeInOut",
                              }
                            : { duration: 0.35 }
                        }
                        className={`ds-option-card position-relative ${
                          isBubbleGame ? "rounded-circle mx-auto" : ""
                        }`}
                        style={{
                          ...(isBubbleGame
                            ? {
                                maxWidth: "145px",
                                background: [
                                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #dff2fc 65%, #bae6fd 100%)",
                                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #eae2fa 65%, #d9cef7 100%)",
                                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #ffe3d3 65%, #fbd1b9 100%)",
                                  "radial-gradient(circle at 30% 30%, #ffffff 0%, #fff2cc 65%, #ffda69 100%)",
                                ][idx % 4],
                                border: "2px solid rgba(255,255,255,0.9)",
                                boxShadow: "0 8px 18px rgba(40, 85, 126, 0.14)",
                              }
                            : {}),
                          ...(isSelectedCorrect
                            ? {
                                background: "var(--bvh-leaf)",
                                borderColor: "var(--bvh-primary)",
                              }
                            : {}),
                        }}
                      >
                        {isSelectedCorrect && (
                          <span className="position-absolute top-0 end-0 m-1 text-xl sm:text-2xl">
                            🌟
                          </span>
                        )}
                        {option.emoji && !isBubbleGame && (
                          <span className="text-3xl sm:text-4xl mb-1">
                            {option.emoji}
                          </span>
                        )}
                        <span
                          className="font-black"
                          style={{
                            color: "var(--bvh-text)",
                            fontSize: option.emoji
                              ? "clamp(0.95rem, 1.5vw, 1.35rem)"
                              : "clamp(1.8rem, 3.2vw, 2.8rem)",
                          }}
                        >
                          {option.label}
                        </span>
                        {option.sublabel && (
                          <span
                            className="font-bold text-xs sm:text-sm"
                            style={{ color: "var(--bvh-muted)" }}
                          >
                            {option.sublabel}
                          </span>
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

      {/* Bottom Mascot Feedback Bar (Figma B02) */}
      <div
        className="d-flex align-items-center justify-content-between gap-2 px-3 py-1.5 shrink-0"
        style={{
          background: "var(--bvh-surface)",
          borderRadius: "16px",
          border: "1px solid var(--bvh-line)",
        }}
      >
        <div className="d-flex align-items-center gap-2 min-w-0">
          <img
            src={`${BASE_PATH}/figma/tho-may-avatar.svg`}
            alt="Thỏ Mây"
            width={38}
            height={38}
            className="shrink-0"
          />
          <div className="min-w-0">
            <div
              className="font-extrabold text-xs sm:text-sm"
              style={{ color: "var(--bvh-text)" }}
            >
              Thỏ Mây nhắc bé
            </div>
            <div
              className="font-bold text-[11px] sm:text-xs truncate"
              style={{ color: "var(--bvh-muted)" }}
            >
              {speechBubble || currentQ.prompt_text}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleHint}
          className="bvh-btn-surface px-3 py-1.5 text-xs sm:text-sm shrink-0"
          style={{
            borderColor: "var(--bvh-line)",
            color: "var(--bvh-text)",
          }}
        >
          Gợi ý
        </button>
      </div>
    </div>
  );
}
