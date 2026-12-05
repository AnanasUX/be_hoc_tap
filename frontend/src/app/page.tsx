"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { GameEngine } from "@/components/GameEngine";
import BubbleCatchGame from "@/components/BubbleCatchGame";
import ClockGame from "@/components/ClockGame";
import DragDropToneGame from "@/components/DragDropToneGame";
import KaraokeStoryGame from "@/components/KaraokeStoryGame";
import MathIslandGame from "@/components/MathIslandGame";
import MiniGameStage, { MiniGameMode } from "@/components/MiniGameStage";
import SplitMergeMathGame from "@/components/SplitMergeMathGame";
import TracingCanvasGame from "@/components/TracingCanvasGame";
import WordGuessGame from "@/components/WordGuessGame";
import DrawingStudio from "@/components/drawing/DrawingStudio";
import { ParentModal } from "@/components/ParentModal";
import { FullscreenToggle } from "@/components/ViewportStage";
import { generateCompanionReply } from "@/lib/aiCompanion";
import { getResourcesForWorld } from "@/lib/learningResources";
import {
  fetchParentSettings,
  fetchProgress,
  fetchStudent,
  fetchTopics,
  saveLessonProgress,
  updateParentSettings,
  updateStudent,
} from "@/lib/api";
import { audioEngine } from "@/lib/audioEngine";
import {
  DEFAULT_PARENT_SETTINGS,
  DEFAULT_STUDENT,
  FALLBACK_TOPICS,
} from "@/lib/curriculum";
import {
  LearningTopic,
  Lesson,
  LessonProgress,
  ParentSettings,
  StudentProfile,
} from "@/lib/types";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const WORLD_ASSETS: Record<string, { img: string; shortDesc: string }> = {
  "vuon-chu-cai": {
    img: `${BASE_PATH}/figma/world-vuon-chu-cai.png`,
    shortDesc: "Nhận mặt chữ",
  },
  "the-gioi-con-vat": {
    img: `${BASE_PATH}/figma/world-the-gioi-con-vat.png`,
    shortDesc: "Nghe và gọi tên",
  },
  "khu-vuon-tu-ngu": {
    img: `${BASE_PATH}/figma/world-khu-vuon-tu-ngu.png`,
    shortDesc: "Nhặt và phân nhóm",
  },
  "ngoi-nha-dau-thanh": {
    img: `${BASE_PATH}/figma/world-ngoi-nha-dau-thanh.png`,
    shortDesc: "Nghe và ghép dấu",
  },
  "goc-ke-chuyen": {
    img: `${BASE_PATH}/figma/world-goc-ke-chuyen.png`,
    shortDesc: "Chọn đoạn tiếp theo",
  },
};

export default function HomePage() {
  const [topics, setTopics] = useState<LearningTopic[]>(FALLBACK_TOPICS);
  const [student, setStudent] = useState<StudentProfile>(DEFAULT_STUDENT);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [settings, setSettings] = useState<ParentSettings>(
    DEFAULT_PARENT_SETTINGS
  );

  const [viewMode, setViewMode] = useState<"home" | "world_map">("home");
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(
    null
  );
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [mathIslandOpen, setMathIslandOpen] = useState(false);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameMode | null>(
    null
  );
  const [arcadeGame, setArcadeGame] = useState<
    "drawing_studio" | "tracing" | "word_guess" | "drag_tone" | "bubble_catch" | "clock" | "split_merge" | "karaoke" | null
  >(null);
  const [greetingText, setGreetingText] = useState<string>(
    "Hôm nay bé muốn khám phá gì?"
  );
  const [soundOn, setSoundOn] = useState(true);
  const [parentOpen, setParentOpen] = useState(false);
  const [stickerOpen, setStickerOpen] = useState(false);

  const loadAll = useCallback(async () => {
    const [t, s, p, st] = await Promise.all([
      fetchTopics(),
      fetchStudent(),
      fetchProgress(),
      fetchParentSettings(),
    ]);
    setTopics(t);
    setStudent(s);
    setProgress(p);
    setSettings(st);
    setSoundOn(st.sound_enabled);
    audioEngine.setMuted(!st.sound_enabled);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    audioEngine.setMuted(!next);
    if (next) {
      audioEngine.playTap();
      audioEngine.speak("Âm thanh đã bật rồi!");
    }
    const updated = await updateParentSettings({ sound_enabled: next });
    setSettings(updated);
  };

  const handleMascotGreet = async () => {
    audioEngine.playTap();
    const reply = await generateCompanionReply({
      mode: "playful_chat",
      studentName: student.name,
      ageGroup: student.age_group_code,
    });
    setGreetingText(reply.text);
    audioEngine.speak(reply.text);
  };

  const handleSelectTopic = (topic: LearningTopic) => {
    audioEngine.playTap();
    setSelectedTopic(topic);
    audioEngine.speak(`${topic.title}! ${topic.subtitle}`);
  };

  const handleStartLesson = (lesson: Lesson) => {
    audioEngine.playTap();
    setActiveLesson(lesson);
  };

  const handleOpenMathIsland = () => {
    audioEngine.playTap();
    setMathIslandOpen(true);
  };

  const handleAwardBonusStars = async (starsEarned: number) => {
    const updated = await updateStudent({
      stars: student.stars + starsEarned,
      flowers: student.flowers + 1,
    });
    setStudent(updated);
  };

  const handleContinueLearning = () => {
    audioEngine.playTap();
    for (const t of topics) {
      const next = t.lessons.find(
        (l) => !progress.some((p) => p.lesson_id === l.id && p.completed)
      );
      if (next) {
        setSelectedTopic(t);
        setActiveLesson(next);
        return;
      }
    }
    if (topics[0]?.lessons[0]) {
      setSelectedTopic(topics[0]);
      setActiveLesson(topics[0].lessons[0]);
    }
  };

  const handleCompleteLesson = async (lessonId: number, starsEarned: number) => {
    const res = await saveLessonProgress(lessonId, starsEarned);
    setProgress(res.progress);
    setStudent(res.student);
  };

  const handlePlayNextLesson = () => {
    if (!selectedTopic || !activeLesson) {
      setActiveLesson(null);
      return;
    }
    const idx = selectedTopic.lessons.findIndex(
      (l) => l.id === activeLesson.id
    );
    if (idx >= 0 && idx + 1 < selectedTopic.lessons.length) {
      setActiveLesson(selectedTopic.lessons[idx + 1]);
    } else {
      setActiveLesson(null);
    }
  };

  const isLessonCompleted = (lessonId: number) =>
    progress.some((p) => p.lesson_id === lessonId && p.completed);

  // If playing real Canvas Tracing / Drag-Drop / Bubble Catch arcade games
  if (arcadeGame === "drawing_studio") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "#f3edff", gridRow: "1 / -1" }}
      >
        <DrawingStudio
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "tracing") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <TracingCanvasGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "word_guess") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <WordGuessGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "drag_tone") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <DragDropToneGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "bubble_catch") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <BubbleCatchGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "clock") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <ClockGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "split_merge") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <SplitMergeMathGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }
  if (arcadeGame === "karaoke") {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <KaraokeStoryGame
          onBack={() => setArcadeGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }

  // If playing Đảo toán học (M01-M05), render MathIslandGame in full stage
  if (mathIslandOpen) {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "#fcfbfe", gridRow: "1 / -1" }}
      >
        <MathIslandGame
          onBack={() => setMathIslandOpen(false)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }

  // If playing a Figma mini-game (B04 Ghép đôi / B06 Phân loại), render MiniGameStage
  if (activeMiniGame) {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <MiniGameStage
          mode={activeMiniGame}
          onBack={() => setActiveMiniGame(null)}
          onAwardStars={handleAwardBonusStars}
        />
      </div>
    );
  }

  // If playing a lesson, render GameEngine directly in full stage
  if (activeLesson) {
    return (
      <div
        className="d-flex flex-column flex-grow-1 min-h-0 h-100 overflow-hidden"
        style={{ background: "var(--bvh-bg-warm)", gridRow: "1 / -1" }}
      >
        <GameEngine
          lesson={activeLesson}
          ageGroup={student.age_group_code}
          onComplete={handleCompleteLesson}
          onExit={() => setActiveLesson(null)}
          onPlayNextLesson={handlePlayNextLesson}
        />
      </div>
    );
  }

  return (
    <div
      className="d-flex flex-column flex-grow-1 min-h-0 overflow-hidden"
      style={{
        background: selectedTopic ? "var(--bvh-bg-warm)" : "var(--bvh-bg-home)",
      }}
    >
      {/* Top Navigation Bar (Figma A01 / A02 / A03) */}
      <header className="ds-header">
        <div className="container-fluid px-1 px-md-2 d-flex flex-nowrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 shrink-0">
            {(selectedTopic || viewMode === "world_map") && (
              <button
                type="button"
                aria-label="Quay lại"
                onClick={() => {
                  audioEngine.playTap();
                  if (selectedTopic) {
                    setSelectedTopic(null);
                  } else {
                    setViewMode("home");
                  }
                }}
                className="bvh-btn-surface d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px", fontSize: "16px" }}
              >
                ←
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                setSelectedTopic(null);
                setViewMode("home");
              }}
              className="d-flex align-items-center gap-2 border-0 bg-transparent p-0 text-start cursor-pointer"
            >
              <span className="text-2xl leading-none">🌈</span>
              <span
                className="font-black tracking-tight whitespace-nowrap"
                style={{ color: "var(--bvh-text)", fontSize: "clamp(1rem, 1.5vw, 1.25rem)" }}
              >
                BÉ VUI HỌC
              </span>
            </button>
          </div>

          <div className="d-flex flex-nowrap align-items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Star Counter -> C02 Bộ sưu tập nhãn dán */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playTap();
                setStickerOpen(true);
              }}
              title="Bộ sưu tập nhãn dán"
              className="d-flex align-items-center gap-1 px-2.5 py-1.5 font-black text-xs sm:text-sm cursor-pointer"
              style={{
                background: "var(--bvh-gold-soft)",
                border: "1px solid var(--bvh-gold-border)",
                borderRadius: "20px",
                color: "var(--bvh-text)",
              }}
            >
              <span style={{ color: "#a36a03" }}>★</span>
              <span>{student.stars}</span>
            </button>

            {/* Flower Counter */}
            <div
              className="bvh-btn-surface d-none d-sm-flex align-items-center gap-1 px-2.5 py-1.5 text-xs sm:text-sm"
              style={{ height: "38px" }}
            >
              <span>✿</span>
              <span>{student.flowers}</span>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? "Tắt âm thanh" : "Bật âm thanh"}
              className="bvh-btn-surface d-flex align-items-center justify-content-center"
              style={{
                width: "40px",
                height: "40px",
                background: soundOn ? "var(--bvh-sky)" : "#f1f5f9",
                borderColor: soundOn ? "#bae6fd" : "var(--bvh-line)",
              }}
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <div className="d-none d-sm-block">
              <FullscreenToggle />
            </div>

            {/* Home button when inside sub-pages */}
            {(selectedTopic || viewMode === "world_map") && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setSelectedTopic(null);
                  setViewMode("home");
                }}
                className="bvh-btn-surface px-3 py-1.5 text-xs sm:text-sm d-none d-sm-flex align-items-center gap-1"
                style={{ height: "40px" }}
              >
                ⌂ Trang chủ
              </button>
            )}

            {/* Parent / CMS Button */}
            <button
              type="button"
              onClick={() => setParentOpen(true)}
              aria-label="Khu vực phụ huynh"
              className="bvh-btn-surface px-2 px-sm-3 py-1.5 text-xs sm:text-sm whitespace-nowrap"
              style={{ height: "38px" }}
            >
              Phụ huynh
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="ds-main-area">
        {selectedTopic ? (
          /* A03 · GIỚI THIỆU THẾ GIỚI & DANH SÁCH BÀI HỌC */
          <div className="container-fluid px-3 px-md-4 py-2 py-md-3 d-flex flex-column flex-grow-1 gap-2 gap-md-3">
            <div className="row g-2 g-md-3 align-items-stretch">
              <div className="col-12 col-md-7 d-flex">
                <div
                  className="w-100 d-flex flex-column justify-content-center p-3 p-md-4"
                  style={{
                    background: "var(--bvh-leaf)",
                    borderRadius: "22px",
                  }}
                >
                  <span
                    className="font-extrabold uppercase"
                    style={{ fontSize: "11px", color: "var(--bvh-primary)" }}
                  >
                    THẾ GIỚI 0{selectedTopic.sort_order} / TIẾNG VIỆT
                  </span>
                  <h2
                    className="m-0 font-black mt-1"
                    style={{
                      color: "var(--bvh-text)",
                      fontSize: "clamp(1.35rem, 2.5vw, 2.2rem)",
                    }}
                  >
                    {selectedTopic.title}
                  </h2>
                  <p
                    className="m-0 font-bold mt-1"
                    style={{
                      color: "var(--bvh-muted)",
                      fontSize: "clamp(0.82rem, 1.2vw, 1rem)",
                    }}
                  >
                    {selectedTopic.subtitle}
                  </p>
                  <div
                    className="mt-2 font-extrabold text-xs sm:text-sm"
                    style={{ color: "var(--bvh-primary)" }}
                  >
                    ★{" "}
                    {
                      selectedTopic.lessons.filter((l) =>
                        isLessonCompleted(l.id)
                      ).length
                    }{" "}
                    / {selectedTopic.lessons.length} bài đã hoàn thành
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-5 d-none d-md-flex">
                <div
                  className="w-100 position-relative overflow-hidden"
                  style={{ borderRadius: "20px", minHeight: "155px" }}
                >
                  <img
                    src={`${BASE_PATH}/figma/san-choi-chu-cai.png`}
                    alt={selectedTopic.title}
                    className="w-100 h-100 object-cover"
                    style={{ position: "absolute", inset: 0 }}
                  />
                  <div
                    className="position-relative d-flex align-items-center justify-content-center gap-3 h-100 p-3"
                    style={{ zIndex: 2 }}
                  >
                    <img
                      src={`${BASE_PATH}/figma/tho-may-avatar.svg`}
                      alt="Thỏ Mây"
                      width={76}
                      height={76}
                    />
                    <div
                      className="px-3 py-2 font-black text-2xl shadow-sm"
                      style={{
                        background: "var(--bvh-accent)",
                        color: "var(--bvh-text)",
                        borderRadius: "16px",
                      }}
                    >
                      {selectedTopic.lessons[0]?.badge_label || "A a"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Figma Mini-games + Kho học liệu đi kèm */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 shrink-0">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setActiveMiniGame("match_case");
                  }}
                  className="bvh-btn-surface px-3 py-1.5 text-xs font-extrabold"
                  style={{ background: "#eae2fa", borderColor: "#d9cef7" }}
                >
                  Aa Ghép hoa &amp; thường →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setActiveMiniGame("sort_basket");
                  }}
                  className="bvh-btn-surface px-3 py-1.5 text-xs font-extrabold"
                  style={{ background: "#ffe3d3", borderColor: "#fbd1b9" }}
                >
                  🍓 Phân loại vào giỏ →
                </button>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-1.5">
                {getResourcesForWorld(selectedTopic.slug)
                  .slice(0, 2)
                  .map((res) => (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold text-decoration-none"
                      style={{
                        background: "#ffffff",
                        border: "1px solid var(--bvh-line)",
                        color: "var(--bvh-primary)",
                      }}
                    >
                      📚 {res.title}
                    </a>
                  ))}
              </div>
            </div>

            {/* Lesson Selection Grid */}
            <div className="row g-2 g-md-3 flex-grow-1 align-content-start">
              {selectedTopic.lessons.map((lesson, idx) => {
                const completed = isLessonCompleted(lesson.id);
                return (
                  <div key={lesson.id} className="col-6 col-sm-3 d-flex">
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleStartLesson(lesson)}
                      className={`ds-lesson-card position-relative ${
                        completed ? "ds-lesson-card--done" : ""
                      }`}
                    >
                      {completed && (
                        <span className="position-absolute top-0 end-0 m-2 badge rounded-pill bg-success">
                          ✓ Xong
                        </span>
                      )}
                      <span className="text-3xl sm:text-4xl mb-1">
                        {lesson.icon_emoji}
                      </span>
                      <span
                        className="font-black text-sm sm:text-base text-center"
                        style={{ color: "var(--bvh-text)" }}
                      >
                        {lesson.title}
                      </span>
                      <span
                        className="mt-1 px-2.5 py-0.5 rounded-full font-extrabold text-[11px]"
                        style={{
                          background: "var(--bvh-gold-soft)",
                          color: "var(--bvh-text)",
                        }}
                      >
                        {lesson.badge_label}
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : viewMode === "world_map" ? (
          /* A02 · BẢN ĐỒ THẾ GIỚI */
          <div className="container-fluid px-3 px-md-4 py-2 d-flex flex-column flex-grow-1 gap-2">
            <div>
              <span
                className="font-extrabold uppercase"
                style={{ fontSize: "11px", color: "var(--bvh-purple)" }}
              >
                BẢN ĐỒ KHÁM PHÁ
              </span>
              <h2
                className="m-0 font-black"
                style={{
                  color: "var(--bvh-text-purple)",
                  fontSize: "clamp(1.2rem, 2vw, 1.85rem)",
                }}
              >
                Bản đồ của bé
              </h2>
              <p
                className="m-0 font-bold text-xs sm:text-sm"
                style={{ color: "var(--bvh-muted-purple)" }}
              >
                Chạm vào một thế giới hoặc thử nhiệm vụ mới.
              </p>
            </div>

            <div className="row g-2 g-md-3 flex-grow-1 align-content-stretch">
              {topics.map((topic) => {
                const asset = WORLD_ASSETS[topic.slug];
                return (
                  <div key={topic.id} className="col-6 col-sm-3 d-flex">
                    <button
                      type="button"
                      onClick={() => handleSelectTopic(topic)}
                      className="ds-zone-card flex-row justify-content-start gap-2 gap-md-3"
                    >
                      <img
                        src={asset?.img || `${BASE_PATH}/figma/world-vuon-chu-cai.png`}
                        alt={topic.title}
                        width={54}
                        height={54}
                        className="rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div
                          className="font-extrabold text-xs sm:text-sm"
                          style={{ color: "var(--bvh-text-purple)" }}
                        >
                          {topic.title}
                        </div>
                        <div
                          className="font-bold text-[11px] sm:text-xs"
                          style={{ color: "var(--bvh-muted-purple)" }}
                        >
                          {asset?.shortDesc || topic.subtitle}
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}

              {/* Đảo toán học */}
              <div className="col-6 col-sm-4 d-flex">
                <button
                  type="button"
                  onClick={handleOpenMathIsland}
                  className="ds-zone-card flex-row justify-content-start gap-2 gap-md-3"
                >
                  <img
                    src={`${BASE_PATH}/figma/world-dao-toan-hoc.png`}
                    alt="Đảo toán học"
                    width={54}
                    height={54}
                    className="rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div
                      className="font-extrabold text-xs sm:text-sm"
                      style={{ color: "var(--bvh-text-purple)" }}
                    >
                      Đảo toán học
                    </div>
                    <div
                      className="font-bold text-[11px] sm:text-xs"
                      style={{ color: "var(--bvh-purple)" }}
                    >
                      Thử thách mới
                    </div>
                  </div>
                </button>
              </div>

              {/* Xưởng khám phá */}
              <div className="col-6 col-sm-4 d-flex">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setActiveMiniGame("sort_basket");
                  }}
                  className="ds-zone-card flex-row justify-content-start gap-2 gap-md-3"
                >
                  <img
                    src={`${BASE_PATH}/figma/world-xuong-kham-pha.png`}
                    alt="Xưởng khám phá"
                    width={54}
                    height={54}
                    className="rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div
                      className="font-extrabold text-xs sm:text-sm"
                      style={{ color: "var(--bvh-text-purple)" }}
                    >
                      Xưởng khám phá
                    </div>
                    <div
                      className="font-bold text-[11px] sm:text-xs"
                      style={{ color: "var(--bvh-purple)" }}
                    >
                      Phân loại &amp; Ghép đôi
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* A01 · TRANG CHỦ (EXACT FIGMA STRUCTURE) */
          <div className="container-fluid px-3 px-md-4 py-1 py-md-2 d-flex flex-column flex-grow-1 gap-2">
            {/* Greeting Strip */}
            <div className="bvh-greeting-strip d-flex align-items-center justify-content-between gap-2 shrink-0">
              <button
                type="button"
                onClick={handleMascotGreet}
                className="d-flex align-items-center gap-2 border-0 bg-transparent p-0 text-start cursor-pointer min-w-0"
              >
                <span
                  className="d-flex align-items-center justify-center rounded-full shrink-0"
                  style={{
                    width: "44px",
                    height: "44px",
                    background: "var(--bvh-purple-soft)",
                  }}
                >
                  <img
                    src={`${BASE_PATH}/figma/tho-may-avatar.svg`}
                    alt="Thỏ Mây"
                    width={36}
                    height={36}
                  />
                </span>
                <div className="min-w-0">
                  <div
                    className="font-black leading-tight"
                    style={{
                      color: "var(--bvh-text-purple)",
                      fontSize: "clamp(0.95rem, 1.5vw, 1.35rem)",
                    }}
                  >
                    Chào {student.name}!
                  </div>
                  <div
                    className="font-bold text-xs truncate"
                    style={{ color: "var(--bvh-muted-purple)" }}
                  >
                    {greetingText}
                  </div>
                </div>
              </button>

              <span
                className="d-none d-sm-inline-flex px-2.5 py-1 rounded-full font-extrabold text-[11px] shrink-0"
                style={{
                  background: "var(--bvh-purple-soft)",
                  color: "var(--bvh-purple)",
                }}
              >
                Chế độ {student.age_group_code} tuổi
              </span>
            </div>

            {/* Hero Mission Card (Kho báu Đảo toán học + 3D Thỏ Mây) */}
            <div className="bvh-hero-card row g-0 align-items-center shrink-0">
              <div className="bvh-hero-body col-8 col-sm-7 p-3 p-md-4 d-flex flex-column justify-content-center gap-1 gap-md-2">
                <span
                  className="font-extrabold uppercase"
                  style={{ fontSize: "11px", color: "var(--bvh-purple)" }}
                >
                  ✦ NHIỆM VỤ CÙNG THỎ MÂY
                </span>
                <h2
                  className="m-0 font-black leading-tight"
                  style={{
                    color: "var(--bvh-text-purple)",
                    fontSize: "clamp(1.1rem, 2.3vw, 2rem)",
                  }}
                >
                  Kho báu Đảo toán học
                </h2>
                <p
                  className="m-0 font-bold d-none d-sm-block"
                  style={{
                    color: "var(--bvh-muted-purple)",
                    fontSize: "clamp(0.78rem, 1.1vw, 0.95rem)",
                  }}
                >
                  Đếm vỏ sò, tìm quy luật và mở rương!
                </p>
                <div className="d-flex flex-wrap flex-sm-nowrap gap-1.5 mt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTap();
                      setArcadeGame("drawing_studio");
                    }}
                    className="bvh-btn-primary px-3 py-1.5 sm:py-2 text-xs sm:text-sm"
                  >
                    🎨 Bé tập vẽ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTap();
                      setArcadeGame("tracing");
                    }}
                    className="bvh-btn-teal px-3 py-1.5 sm:py-2 text-xs sm:text-sm"
                  >
                    ✏️ Tô chữ
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playTap();
                      setArcadeGame("word_guess");
                    }}
                    className="bvh-btn-surface px-2.5 py-1.5 sm:py-2 text-xs sm:text-sm"
                  >
                    🔤 Đoán từ
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenMathIsland}
                    className="bvh-btn-surface px-2.5 py-1.5 sm:py-2 text-xs sm:text-sm d-none d-md-inline-flex"
                  >
                    🏝️ Đảo toán
                  </button>
                </div>
              </div>

              <div className="col-4 col-sm-5 d-flex align-items-center justify-content-end pe-2 pe-md-4">
                <motion.img
                  src={`${BASE_PATH}/figma/hero-tho-may.png`}
                  alt="Thỏ Mây và Kho báu"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
                  className="bvh-hero-img object-contain"
                  style={{
                    maxHeight: "clamp(96px, 23dvh, 195px)",
                    width: "auto",
                  }}
                />
              </div>
            </div>

            {/* Section Header: Chọn một thế giới + Game nhanh + Xem bản đồ */}
            <div className="d-flex align-items-center justify-content-between gap-2 shrink-0">
              <h3
                className="m-0 font-black whitespace-nowrap"
                style={{
                  color: "var(--bvh-text-purple)",
                  fontSize: "clamp(0.95rem, 1.6vw, 1.45rem)",
                }}
              >
                Chọn một thế giới
              </h3>
              <div className="d-flex align-items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setArcadeGame("clock");
                  }}
                  className="d-none d-sm-inline-flex px-2.5 py-1 rounded-full font-extrabold text-xs border cursor-pointer"
                  style={{
                    background: "#dff2fc",
                    borderColor: "#bae6fd",
                    color: "#183d33",
                  }}
                >
                  🕰️ Xem giờ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setArcadeGame("split_merge");
                  }}
                  className="d-none d-sm-inline-flex px-2.5 py-1 rounded-full font-extrabold text-xs border cursor-pointer"
                  style={{
                    background: "#dff0d7",
                    borderColor: "#cdddce",
                    color: "#175e4c",
                  }}
                >
                  🍎 Tách gộp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setArcadeGame("karaoke");
                  }}
                  className="d-none d-md-inline-flex px-2.5 py-1 rounded-full font-extrabold text-xs border cursor-pointer"
                  style={{
                    background: "#fff2cc",
                    borderColor: "#ffda69",
                    color: "#183d33",
                  }}
                >
                  🎵 Karaoke
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playTap();
                    setViewMode("world_map");
                  }}
                  className="px-3 py-1 rounded-full font-extrabold text-xs sm:text-sm border cursor-pointer"
                  style={{
                    background: "var(--bvh-purple-soft)",
                    borderColor: "var(--bvh-purple-border)",
                    color: "var(--bvh-purple)",
                  }}
                >
                  Xem bản đồ →
                </button>
              </div>
            </div>

            {/* 5 World Cards Row */}
            <div className="row g-2 flex-grow-1 align-items-stretch">
              {topics.map((topic, idx) => {
                const asset = WORLD_ASSETS[topic.slug];
                const colClass =
                  topics.length === 5
                    ? "col-6 col-sm d-flex"
                    : "col-6 col-md d-flex";

                return (
                  <div key={topic.id} className={colClass}>
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ delay: idx * 0.04 }}
                      onClick={() => handleSelectTopic(topic)}
                      className="ds-zone-card"
                    >
                      <img
                        src={
                          asset?.img ||
                          `${BASE_PATH}/figma/world-vuon-chu-cai.png`
                        }
                        alt={topic.title}
                        className="rounded-xl object-cover shrink-0 mb-md-1"
                        style={{
                          width: "clamp(42px, 6vw, 84px)",
                          height: "clamp(38px, 5vw, 64px)",
                        }}
                      />
                      <div className="w-100 min-w-0">
                        <div
                          className="font-black leading-tight"
                          style={{
                            color: "var(--bvh-text-purple)",
                            fontSize: "clamp(0.75rem, 1.05vw, 0.95rem)",
                          }}
                        >
                          {topic.title}
                        </div>
                        <div
                          className="font-bold d-none d-md-block mt-0.5"
                          style={{
                            color: "var(--bvh-muted-purple)",
                            fontSize: "clamp(0.68rem, 0.9vw, 0.8rem)",
                          }}
                        >
                          {asset?.shortDesc || topic.subtitle}
                        </div>
                      </div>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Parent Area, Learning Resources & Supabase CMS Modal */}
      <ParentModal
        isOpen={parentOpen}
        onClose={() => setParentOpen(false)}
        student={student}
        onUpdateStudent={async (patch) => {
          const updated = await updateStudent(patch);
          setStudent(updated);
        }}
        settings={settings}
        onUpdateSettings={async (patch) => {
          const updated = await updateParentSettings(patch);
          setSettings(updated);
          setSoundOn(updated.sound_enabled);
          audioEngine.setMuted(!updated.sound_enabled);
        }}
        topics={topics}
        progress={progress}
        onRefreshTopics={loadAll}
      />

      {/* C02 · Bộ sưu tập nhãn dán của bé */}
      {stickerOpen && (
        <div
          className="position-fixed inset-0 d-flex align-items-center justify-content-center p-3"
          style={{
            left: 0,
            top: 0,
            background: "rgba(37, 24, 61, 0.45)",
            zIndex: 50,
          }}
          onClick={() => setStickerOpen(false)}
        >
          <div
            className="w-100 p-4"
            style={{
              maxWidth: "560px",
              background: "#fcfbfe",
              borderRadius: "24px",
              border: "2px solid #ebe2f8",
              boxShadow: "0 16px 36px rgba(37, 24, 61, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <span className="font-extrabold uppercase" style={{ fontSize: "11px", color: "#6336bf" }}>
                  ★ BỘ SƯU TẬP CỦA {student.name.toUpperCase()}
                </span>
                <h3 className="m-0 font-black" style={{ color: "#25183d", fontSize: "22px" }}>
                  Nhãn dán Thỏ Mây ({student.stars} sao)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStickerOpen(false)}
                className="bvh-btn-surface px-3 py-1.5 font-extrabold"
              >
                Đóng
              </button>
            </div>
            <div className="row g-2">
              {[
                { icon: "🐰", title: "Bạn thân Thỏ Mây", need: 0 },
                { icon: "🌟", title: "Ngôi sao đầu tiên", need: 3 },
                { icon: "🐚", title: "Thợ săn vỏ sò", need: 6 },
                { icon: "🍎", title: "Ong chăm chỉ", need: 12 },
                { icon: "📚", title: "Bé yêu đọc sách", need: 18 },
                { icon: "🏆", title: "Nhà thám hiểm nhí", need: 25 },
              ].map((st) => {
                const unlocked = student.stars >= st.need;
                return (
                  <div key={st.title} className="col-6 col-sm-4">
                    <div
                      className="p-2.5 text-center h-100 d-flex flex-column align-items-center justify-content-center gap-1"
                      style={{
                        background: unlocked ? "#fff2cc" : "#f3edff",
                        border: unlocked ? "2px solid #ffda69" : "1px dashed #cdddce",
                        borderRadius: "16px",
                        opacity: unlocked ? 1 : 0.65,
                      }}
                    >
                      <span style={{ fontSize: "30px" }}>{unlocked ? st.icon : "🔒"}</span>
                      <div className="font-extrabold text-xs" style={{ color: "#25183d" }}>
                        {st.title}
                      </div>
                      <div className="font-bold text-[10px]" style={{ color: "#60546f" }}>
                        {unlocked ? "Đã mở khóa ✓" : `Cần ${st.need} ★`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
