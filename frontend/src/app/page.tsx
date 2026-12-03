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
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b-2 border-amber-100 px-3 sm:px-5 py-2 sm:py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          {/* Logo */}
          <button
            type="button"
            onClick={() => {
              audioEngine.playTap();
              setActiveLesson(null);
              setSelectedTopic(null);
            }}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 text-2xl shadow-md border-b-4 border-orange-600">
              🌈
            </span>
            <div className="text-left">
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-[#2B2D42] leading-none">
                BÉ VUI HỌC
              </h1>
              <span className="text-xs font-bold text-amber-600 hidden sm:inline">
                Thế giới khám phá tiếng Việt
              </span>
            </div>
          </button>

          {/* Child Avatar & Visual Rewards */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-amber-50 border-2 border-amber-200 rounded-full px-3 py-1.5">
              <span className="text-xl sm:text-2xl">
                {AVATAR_EMOJI[student.avatar] || "🐰"}
              </span>
              <span className="font-extrabold text-sm sm:text-base text-slate-800 hidden md:inline">
                {student.name}
              </span>
              <span className="text-amber-500 font-black text-sm sm:text-base ml-1">
                ⭐ {student.stars}
              </span>
              <span className="text-rose-500 font-black text-sm sm:text-base hidden sm:inline">
                🌸 {student.flowers}
              </span>
            </div>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? "Tắt âm thanh" : "Bật âm thanh"}
              className={`toy-btn p-3 rounded-2xl border-b-4 cursor-pointer ${
                soundOn
                  ? "bg-sky-400 text-white border-sky-600"
                  : "bg-slate-200 text-slate-600 border-slate-400"
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
              ) : (
                <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </button>

            {/* Parent Gate Button */}
            <button
              type="button"
              onClick={() => setParentOpen(true)}
              aria-label="Khu vực phụ huynh"
              className="toy-btn flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm border-b-4 border-slate-300 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span className="hidden sm:inline">Phụ huynh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeLesson ? (
          <GameEngine
            lesson={activeLesson}
            ageGroup={student.age_group_code}
            onComplete={handleCompleteLesson}
            onExit={() => setActiveLesson(null)}
            onPlayNextLesson={handlePlayNextLesson}
          />
        ) : selectedTopic ? (
          /* LEARNING WORLD MAP FOR SELECTED TOPIC */
          <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
            <div className="flex items-center gap-4 mb-6">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playTap();
                  setSelectedTopic(null);
                }}
                className="toy-btn flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-black text-lg border-2 border-slate-200 border-b-[5px] shadow-sm cursor-pointer"
              >
                <ArrowLeft className="w-6 h-6 text-sky-500" />
                Trang chủ
              </button>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#2B2D42]">
                  {selectedTopic.title}
                </h2>
                <p className="text-sm sm:text-base font-bold text-slate-600">
                  {selectedTopic.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {selectedTopic.lessons.map((lesson, idx) => {
                const completed = isLessonCompleted(lesson.id);
                return (
                  <motion.button
                    key={lesson.id}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => handleStartLesson(lesson)}
                    className={`toy-btn relative flex flex-col items-center justify-center rounded-[2rem] p-6 bg-white border-4 border-b-[10px] shadow-xl cursor-pointer ${
                      completed
                        ? "border-emerald-400 bg-emerald-50/40"
                        : "border-amber-300"
                    }`}
                  >
                    {completed && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-emerald-500 text-white text-xs font-black px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-4 h-4" />
                        Xong
                      </div>
                    )}
                    <span className="text-6xl mb-3">{lesson.icon_emoji}</span>
                    <span className="text-2xl font-black text-[#2B2D42]">
                      {lesson.title}
                    </span>
                    <span className="mt-2 inline-block rounded-full bg-amber-100 text-amber-800 font-extrabold text-sm px-4 py-1">
                      {lesson.badge_label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ) : (
          /* HOME SCREEN – BALANCED DISCOVERY ZONES */
          <div className="max-w-6xl mx-auto px-3 sm:px-5 py-3 sm:py-5">
            {/* Mascot Welcome Banner */}
            <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 sm:gap-5 bg-white/85 rounded-[2rem] p-4 sm:p-5 shadow-md border-4 border-sky-100 mb-4 sm:mb-5">
              <Mascot
                state={mascotState}
                size="md"
                speechBubble={mascotSpeech || undefined}
                onClick={handleMascotGreet}
              />
              <div className="text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-xs px-3 py-1 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Chế độ {student.age_group_code} tuổi
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#2B2D42]">
                  Chào {student.name}! Hôm nay mình chơi gì nhỉ?
                </h2>
                <p className="text-slate-600 font-bold mt-1">
                  Chạm vào một khu vườn bên dưới để bắt đầu khám phá nhé!
                </p>
                <button
                  type="button"
                  onClick={handleMascotGreet}
                  className="toy-btn mt-3 inline-flex items-center gap-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-800 font-extrabold text-xs sm:text-sm px-4 py-2 border-b-4 border-sky-300 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  Trò chuyện cùng Thỏ Mây
                </button>
              </div>
            </div>

            {/* Balanced Responsive Grid: 1 col mobile, 2 cols tablet, 3+2 balanced on PC */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
              {topics.map((topic, idx) => {
                const theme =
                  ZONE_THEMES[topic.color_theme] || ZONE_THEMES.sunny;
                const completedCount = topic.lessons.filter((l) =>
                  isLessonCompleted(l.id)
                ).length;

                const spanClass =
                  topics.length === 5
                    ? idx < 3
                      ? "lg:col-span-2"
                      : idx === 3
                      ? "lg:col-span-3"
                      : "sm:col-span-2 lg:col-span-3"
                    : "lg:col-span-2";

                return (
                  <motion.button
                    key={topic.id}
                    type="button"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.07 }}
                    whileHover={{ scale: 1.02 }}
                    onClick={() => handleSelectTopic(topic)}
                    className={`toy-btn relative flex flex-col items-start justify-between rounded-[1.8rem] p-4 sm:p-5 bg-gradient-to-br ${theme.bg} border-b-[8px] ${theme.border} text-white shadow-lg text-left min-h-[132px] sm:min-h-[155px] lg:min-h-[168px] cursor-pointer overflow-hidden ${spanClass}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-5xl sm:text-6xl drop-shadow">
                        {theme.emoji}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${theme.badge}`}
                      >
                        {completedCount}/{topic.lessons.length} bài
                      </span>
                    </div>

                    <div className="mt-4">
                      <h3 className="text-2xl sm:text-3xl font-black drop-shadow-sm">
                        {topic.title}
                      </h3>
                      <p className="text-sm sm:text-base font-bold text-white/95 mt-1">
                        {topic.subtitle}
                      </p>
                    </div>
                  </motion.button>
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
