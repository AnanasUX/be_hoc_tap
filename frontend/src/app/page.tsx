"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { GameEngine } from "@/components/GameEngine";
import { Mascot } from "@/components/Mascot";
import { ParentModal } from "@/components/ParentModal";
import { FullscreenToggle } from "@/components/ViewportStage";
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
import { generateCompanionReply } from "@/lib/aiCompanion";
import {
  DEFAULT_PARENT_SETTINGS,
  DEFAULT_STUDENT,
  FALLBACK_TOPICS,
} from "@/lib/curriculum";
import {
  LearningTopic,
  Lesson,
  LessonProgress,
  MascotState,
  ParentSettings,
  StudentProfile,
} from "@/lib/types";

const ZONE_THEMES: Record<
  string,
  { bg: string; border: string; badge: string; emoji: string }
> = {
  sunny: {
    bg: "from-amber-300 to-amber-400",
    border: "border-amber-600",
    badge: "bg-amber-100 text-amber-900",
    emoji: "🔤",
  },
  meadow: {
    bg: "from-emerald-300 to-emerald-400",
    border: "border-emerald-600",
    badge: "bg-emerald-100 text-emerald-900",
    emoji: "🐾",
  },
  berry: {
    bg: "from-rose-300 to-rose-400",
    border: "border-rose-600",
    badge: "bg-rose-100 text-rose-900",
    emoji: "🍓",
  },
  sky: {
    bg: "from-sky-300 to-sky-400",
    border: "border-sky-600",
    badge: "bg-sky-100 text-sky-900",
    emoji: "🎶",
  },
  lavender: {
    bg: "from-violet-300 to-violet-400",
    border: "border-violet-600",
    badge: "bg-violet-100 text-violet-900",
    emoji: "📖",
  },
};

const AVATAR_EMOJI: Record<string, string> = {
  bunny: "🐰",
  cat: "🐱",
  bear: "🐻",
  penguin: "🐧",
};

export default function HomePage() {
  const [topics, setTopics] = useState<LearningTopic[]>(FALLBACK_TOPICS);
  const [student, setStudent] = useState<StudentProfile>(DEFAULT_STUDENT);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [settings, setSettings] = useState<ParentSettings>(
    DEFAULT_PARENT_SETTINGS
  );

  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(
    null
  );
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [mascotState, setMascotState] = useState<MascotState>("idle");
  const [mascotSpeech, setMascotSpeech] = useState<string>("");
  const [soundOn, setSoundOn] = useState(true);
  const [parentOpen, setParentOpen] = useState(false);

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
    setMascotState("thinking");
    const reply = await generateCompanionReply({
      mode: "playful_chat",
      studentName: student.name,
      ageGroup: student.age_group_code,
    });
    setMascotSpeech(reply.text);
    setMascotState("happy");
    audioEngine.speak(reply.text, () => setMascotState("idle"));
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

  return (
    <div className="d-flex flex-column flex-grow-1 overflow-hidden">
      {/* Design System Header */}
      <header className="ds-header">
        <div className="container-fluid px-1 px-md-2 d-flex flex-nowrap align-items-center justify-content-between gap-2">
          {/* Logo */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              setActiveLesson(null);
              setSelectedTopic(null);
            }}
            className="d-flex align-items-center gap-2 border-0 bg-transparent p-0 text-start cursor-pointer"
          >
            <span className="d-flex align-items-center justify-content-center w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-xl shadow-sm border-b-4 border-orange-600">
              🌈
            </span>
            <div>
              <h1 className="m-0 text-sm sm:text-xl font-black tracking-tight text-[#2B2D42] leading-none whitespace-nowrap">
                BÉ VUI HỌC
              </h1>
              <span className="text-[11px] font-bold text-amber-600 d-none d-md-inline">
                Thế giới khám phá tiếng Việt
              </span>
            </div>
          </button>

          {/* Child Avatar, Rewards & Controls */}
          <div className="d-flex align-items-center gap-2">
            <div className="d-flex align-items-center gap-2 bg-amber-50 border-2 border-amber-200 rounded-full px-3 py-1">
              <span className="text-lg sm:text-xl">
                {AVATAR_EMOJI[student.avatar] || "🐰"}
              </span>
              <span className="font-extrabold text-sm text-slate-800 d-none d-md-inline">
                {student.name}
              </span>
              <span className="text-amber-600 font-black text-sm">
                ⭐ {student.stars}
              </span>
              <span className="text-rose-500 font-black text-sm d-none d-sm-inline">
                🌸 {student.flowers}
              </span>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? "Tắt âm thanh" : "Bật âm thanh"}
              className={`ds-toy-btn p-2.5 border-0 border-b-4 ${
                soundOn
                  ? "bg-sky-400 text-white border-sky-600"
                  : "bg-slate-200 text-slate-600 border-slate-400"
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>

            {/* Fullscreen Toggle */}
            <FullscreenToggle />

            {/* Parent Gate Button */}
            <button
              type="button"
              onClick={() => setParentOpen(true)}
              aria-label="Khu vực phụ huynh"
              className="ds-toy-btn d-flex align-items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm border-0 border-b-4 border-slate-300"
            >
              <Lock className="w-4 h-4" />
              <span className="d-none d-sm-inline">Phụ huynh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="ds-main-area">
        {activeLesson ? (
          <GameEngine
            lesson={activeLesson}
            ageGroup={student.age_group_code}
            onComplete={handleCompleteLesson}
            onExit={() => setActiveLesson(null)}
            onPlayNextLesson={handlePlayNextLesson}
          />
        ) : selectedTopic ? (
          /* LEARNING WORLD MAP FOR SELECTED TOPIC (Bootstrap Grid) */
          <div className="container-fluid px-3 px-md-4 py-3 d-flex flex-column flex-grow-1">
            <div className="d-flex align-items-center gap-3 mb-3">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setSelectedTopic(null);
                }}
                className="ds-toy-btn d-flex align-items-center gap-2 bg-white px-3 py-2 font-black text-sm sm:text-base border-2 border-slate-200 border-b-4 shadow-sm"
              >
                <ArrowLeft className="w-5 h-5 text-sky-500" />
                Trang chủ
              </button>
              <div>
                <h2 className="m-0 text-lg sm:text-2xl font-black text-[#2B2D42]">
                  {selectedTopic.title}
                </h2>
                <p className="m-0 text-xs sm:text-sm font-bold text-slate-600">
                  {selectedTopic.subtitle}
                </p>
              </div>
            </div>

            <div className="row g-2 g-md-3 flex-grow-1 align-content-start">
              {selectedTopic.lessons.map((lesson, idx) => {
                const completed = isLessonCompleted(lesson.id);
                return (
                  <div key={lesson.id} className="col-6 col-sm-3 d-flex">
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleStartLesson(lesson)}
                      className={`ds-toy-btn ds-lesson-card position-relative ${
                        completed ? "ds-lesson-card--done" : ""
                      }`}
                    >
                      {completed && (
                        <span className="position-absolute top-0 end-0 m-2 badge rounded-pill bg-success">
                          ✓ Xong
                        </span>
                      )}
                      <span className="text-4xl sm:text-5xl mb-2">{lesson.icon_emoji}</span>
                      <span className="text-base sm:text-xl font-black text-[#2B2D42]">
                        {lesson.title}
                      </span>
                      <span className="mt-1.5 badge rounded-pill bg-amber-100 text-amber-800 font-extrabold px-3 py-1">
                        {lesson.badge_label}
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* HOME SCREEN – BOOTSTRAP 12-COL DESIGN SYSTEM */
          <div className="container-fluid px-3 px-md-4 py-2 py-md-3 d-flex flex-column flex-grow-1 gap-2 gap-md-3">
            {/* Welcome Banner */}
            <div className="ds-banner d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3 min-w-0">
                <Mascot
                  state={mascotState}
                  size="sm"
                  speechBubble={mascotSpeech || undefined}
                  onClick={handleMascotGreet}
                />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[11px] px-2.5 py-0.5 mb-1">
                    <Sparkles className="w-3 h-3" />
                    Chế độ {student.age_group_code} tuổi
                  </span>
                  <h2 className="m-0 font-black text-[#2B2D42]" style={{ fontSize: "var(--ds-title-lg)" }}>
                    Chào {student.name}! Hôm nay mình chơi gì nhỉ?
                  </h2>
                  <p className="m-0 text-slate-600 font-bold d-none d-md-block" style={{ fontSize: "var(--ds-body-sm)" }}>
                    Chạm vào một khu vườn bên dưới để bắt đầu khám phá nhé!
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleMascotGreet}
                className="ds-toy-btn shrink-0 d-flex align-items-center gap-1.5 bg-gradient-to-b from-sky-400 to-sky-500 text-white font-black text-xs sm:text-sm px-3.5 py-2 border-0 border-b-4 border-sky-700 shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span className="d-none d-md-inline">Trò chuyện cùng Thỏ Mây</span>
                <span className="d-md-none">Trò chuyện</span>
              </button>
            </div>

            {/* 5 Discovery Zones – Glossy 3D Storybook Cards */}
            <div className="row g-2 g-md-3 flex-grow-1">
              {topics.map((topic, idx) => {
                const theme =
                  ZONE_THEMES[topic.color_theme] || ZONE_THEMES.sunny;
                const completedCount = topic.lessons.filter((l) =>
                  isLessonCompleted(l.id)
                ).length;

                const colClass =
                  topics.length === 5
                    ? idx < 3
                      ? "col-12 col-sm-4 col-lg-4 d-flex"
                      : "col-12 col-sm-6 col-lg-6 d-flex"
                    : "col-12 col-sm-6 col-lg-4 d-flex";

                const variantClass = `ds-zone-card--${
                  ["sunny", "meadow", "berry", "sky", "lavender"].includes(topic.color_theme)
                    ? topic.color_theme
                    : "sunny"
                }`;

                return (
                  <div key={topic.id} className={colClass}>
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.015 }}
                      onClick={() => handleSelectTopic(topic)}
                      className={`ds-toy-btn ds-zone-card ${variantClass}`}
                    >
                      {/* Watermark Emoji */}
                      <span
                        aria-hidden="true"
                        className="position-absolute bottom-0 end-0 pe-2 pb-1 text-6xl sm:text-7xl opacity-15 pointer-events-none select-none"
                      >
                        {theme.emoji}
                      </span>

                      <div className="d-flex align-items-center justify-content-between w-100 gap-2 position-relative">
                        <span className="ds-zone-icon-bubble text-2xl sm:text-3xl lg:text-4xl drop-shadow">
                          {theme.emoji}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-black shadow-sm ${theme.badge}`}
                        >
                          {completedCount}/{topic.lessons.length} bài
                        </span>
                      </div>

                      <div className="mt-2 position-relative d-flex align-items-end justify-content-between gap-2 w-100">
                        <div className="min-w-0">
                          <h3 className="ds-zone-title">{topic.title}</h3>
                          <p className="ds-zone-sub">{topic.subtitle}</p>
                        </div>
                        <span className="d-none d-lg-inline-flex shrink-0 rounded-full bg-white/25 px-2.5 py-1 text-[11px] font-black text-white backdrop-blur-sm">
                          Chơi ▶
                        </span>
                      </div>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Parent Area & CMS Modal */}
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
    </div>
  );
}
