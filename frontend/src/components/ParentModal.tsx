"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Database,
  ExternalLink,
  FolderOpen,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  Volume2,
  X,
} from "lucide-react";
import { LEARNING_RESOURCES } from "@/lib/learningResources";
import {
  cmsCreateQuestion,
  cmsCreateTopic,
  cmsDeleteQuestion,
  cmsGetUserEmail,
  cmsListQuestions,
  cmsSeedFallbackToSupabase,
  cmsSignIn,
  cmsSignOut,
  cmsToggleQuestionStatus,
  isSupabaseConfigured,
} from "@/lib/api";
import { audioEngine } from "@/lib/audioEngine";
import {
  generateCompanionReply,
  getSavedGeminiKey,
  saveGeminiKey,
} from "@/lib/aiCompanion";
import {
  AgeGroupCode,
  LearningTopic,
  LessonProgress,
  ParentSettings,
  Question,
  StudentProfile,
} from "@/lib/types";

interface ParentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile;
  onUpdateStudent: (patch: Partial<StudentProfile>) => Promise<void>;
  settings: ParentSettings;
  onUpdateSettings: (patch: Partial<ParentSettings>) => Promise<void>;
  topics: LearningTopic[];
  progress: LessonProgress[];
  onRefreshTopics: () => Promise<void>;
}

const AVATARS = [
  { id: "bunny", emoji: "🐰", label: "Thỏ" },
  { id: "cat", emoji: "🐱", label: "Mèo" },
  { id: "bear", emoji: "🐻", label: "Gấu" },
  { id: "penguin", emoji: "🐧", label: "Cánh cụt" },
];

export function ParentModal({
  isOpen,
  onClose,
  student,
  onUpdateStudent,
  settings,
  onUpdateSettings,
  topics,
  progress,
  onRefreshTopics,
}: ParentModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [gateAnswer, setGateAnswer] = useState("");
  const [gateError, setGateError] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "report" | "settings" | "cms" | "resources"
  >("report");
  const [resourceFilter, setResourceFilter] = useState<
    "all" | "math" | "iq" | "vietnamese" | "skills"
  >("all");

  // Profile form state
  const [nameInput, setNameInput] = useState(student.name);
  const [ageInput, setAgeInput] = useState<AgeGroupCode>(
    (student.age_group_code as AgeGroupCode) || "3-4"
  );
  const [avatarInput, setAvatarInput] = useState(student.avatar);

  // CMS state
  const [cmsQuestions, setCmsQuestions] = useState<Question[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLessonId, setNewLessonId] = useState<number>(1);
  const [newActivityType, setNewActivityType] = useState("find_letter");
  const [newPrompt, setNewPrompt] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newOpt1, setNewOpt1] = useState("");
  const [newOpt2, setNewOpt2] = useState("");
  const [cmsEmail, setCmsEmail] = useState("");
  const [cmsPassword, setCmsPassword] = useState("");
  const [cmsUserEmail, setCmsUserEmail] = useState<string | null>(null);
  const [cmsNotice, setCmsNotice] = useState<string>("");
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicSub, setNewTopicSub] = useState("");
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [aiPreviewText, setAiPreviewText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setNameInput(student.name);
      setAgeInput((student.age_group_code as AgeGroupCode) || "3-4");
      setAvatarInput(student.avatar);
      setGateAnswer("");
      setGateError(false);
      setGeminiKeyInput(getSavedGeminiKey());
    }
  }, [isOpen, student]);

  useEffect(() => {
    if (unlocked && activeTab === "cms") {
      cmsListQuestions().then(setCmsQuestions);
      cmsGetUserEmail().then(setCmsUserEmail);
    }
  }, [unlocked, activeTab]);

  if (!isOpen) return null;

  const allLessons = topics.flatMap((t) => t.lessons);
  const completedLessons = allLessons.filter((l) =>
    progress.some((p) => p.lesson_id === l.id && p.completed)
  );

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateAnswer.trim() === "9") {
      setUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const handleSaveProfile = async () => {
    await onUpdateStudent({
      name: nameInput.trim() || "Bé Yêu",
      age_group_code: ageInput,
      avatar: avatarInput,
    });
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim() || !newOpt1.trim() || !newOpt2.trim()) return;
    const res = await cmsCreateQuestion({
      lesson_id: newLessonId,
      activity_type: newActivityType,
      prompt_text: newPrompt.trim(),
      prompt_audio_text: newPrompt.trim(),
      sample_audio_text: newOpt1.trim(),
      target_display: newTarget.trim() || newOpt1.trim(),
      options: [
        {
          id: "opt1",
          label: newOpt1.trim(),
          sublabel: "",
          emoji: "",
          color: "sunny",
          audioText: newOpt1.trim(),
        },
        {
          id: "opt2",
          label: newOpt2.trim(),
          sublabel: "",
          emoji: "",
          color: "sky",
          audioText: newOpt2.trim(),
        },
      ],
      correct_option_id: "opt1",
      praise_text: "Giỏi quá! Chính xác rồi!",
      encourage_text: "Không sao đâu! Mình thử lại nhé!",
      age_group_code: ageInput,
      difficulty: 1,
      status: "published",
      sort_order: cmsQuestions.length + 1,
    });
    setCmsQuestions((prev) => [...prev, res.item]);
    setCmsNotice(
      res.error
        ? `Lưu cục bộ (Supabase cần đăng nhập Admin: ${res.error})`
        : res.source === "supabase"
        ? "Đã lưu câu hỏi lên Supabase!"
        : "Đã lưu câu hỏi mới!"
    );
    setNewPrompt("");
    setNewTarget("");
    setNewOpt1("");
    setNewOpt2("");
    setShowAddForm(false);
    await onRefreshTopics();
  };

  const handleToggleStatus = async (q: Question) => {
    const updated = await cmsToggleQuestionStatus(q);
    setCmsQuestions((prev) =>
      prev.map((item) => (item.id === q.id ? updated : item))
    );
    await onRefreshTopics();
  };

  const handleDeleteQuestion = async (qId: number) => {
    const ok = await cmsDeleteQuestion(qId);
    if (ok) {
      setCmsQuestions((prev) => prev.filter((item) => item.id !== qId));
      setCmsNotice("Đã xóa câu hỏi khỏi Supabase.");
      await onRefreshTopics();
    } else {
      setCmsNotice("Không thể xóa (cần đăng nhập Admin Supabase).");
    }
  };

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await cmsSignIn(cmsEmail.trim(), cmsPassword);
    if (res.ok) {
      setCmsUserEmail(res.email || cmsEmail.trim());
      setCmsPassword("");
      setCmsNotice("Đăng nhập Admin Supabase thành công!");
    } else {
      setCmsNotice(`Đăng nhập thất bại: ${res.error}`);
    }
  };

  const handleSeedSupabase = async () => {
    const res = await cmsSeedFallbackToSupabase();
    setCmsNotice(res.message);
    if (res.ok) {
      await onRefreshTopics();
      const updatedQ = await cmsListQuestions();
      setCmsQuestions(updatedQ);
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim()) return;
    const slug = newTopicTitle
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const res = await cmsCreateTopic({
      slug: slug || `topic-${Date.now()}`,
      title: newTopicTitle.trim(),
      subtitle: newTopicSub.trim() || "Chủ đề mới",
      icon: "alphabet",
      color_theme: "sunny",
      sort_order: topics.length + 1,
    });
    if (res.ok) {
      setNewTopicTitle("");
      setNewTopicSub("");
      setShowTopicForm(false);
      setCmsNotice("Đã thêm chủ đề mới lên Supabase!");
      await onRefreshTopics();
    } else {
      setCmsNotice(`Lỗi tạo chủ đề: ${res.error}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-2 sm:p-4"
      style={{
        paddingTop: "max(0.5rem, env(safe-area-inset-top))",
        paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Khu vực Phụ huynh và Quản trị nội dung"
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl border-2 border-slate-200 max-w-2xl w-full max-h-[92dvh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-sky-600" />
            <h2 className="text-lg sm:text-xl font-black text-slate-800 m-0">
              Khu vực Phụ huynh & Quản trị nội dung
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng"
            onClick={() => {
              setUnlocked(false);
              onClose();
            }}
            className="p-2 rounded-full hover:bg-slate-200 text-slate-500 cursor-pointer border-0 bg-transparent"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          {!unlocked ? (
            <form
              onSubmit={handleGateSubmit}
              className="flex flex-col items-center text-center py-1 sm:py-2 max-w-md mx-auto"
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center text-xl">
                  🔒
                </span>
                <h3 className="text-base sm:text-xl font-extrabold text-slate-800 m-0">
                  Xác nhận dành cho Ba Mẹ
                </h3>
              </div>
              <p className="text-slate-600 mt-0.5 text-xs sm:text-sm mb-2">
                Ba mẹ vui lòng trả lời phép tính nhỏ để mở khóa:
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                <div className="text-xl sm:text-2xl font-black text-sky-600 bg-sky-50 px-5 py-2 rounded-2xl border border-sky-200 shrink-0">
                  4 + 5 = ?
                </div>
                <input
                  type="number"
                  value={gateAnswer}
                  onChange={(e) => setGateAnswer(e.target.value)}
                  placeholder="Nhập kết quả..."
                  className="w-full text-center text-lg sm:text-xl font-bold rounded-2xl border-2 border-slate-300 px-3 py-2 focus:border-sky-500 focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto shrink-0 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-base px-5 py-2.5 border-0 cursor-pointer"
                >
                  Mở khóa
                </button>
              </div>
              {gateError && (
                <p className="text-rose-500 text-sm font-bold mt-2 mb-0">
                  Chưa đúng rồi, ba mẹ thử lại nhé!
                </p>
              )}
            </form>
          ) : (
            <div>
              {/* Tabs */}
              <div className="flex gap-2 mb-6 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("report")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer ${
                    activeTab === "report"
                      ? "bg-sky-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <User className="w-4 h-4" />
                  Hồ sơ & Báo cáo
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer ${
                    activeTab === "settings"
                      ? "bg-sky-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  Cài đặt
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("cms")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer ${
                    activeTab === "cms"
                      ? "bg-sky-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  CMS Nội dung
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("resources")}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer ${
                    activeTab === "resources"
                      ? "bg-sky-500 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <FolderOpen className="w-4 h-4" />
                  Kho Học Liệu ({LEARNING_RESOURCES.length})
                </button>
              </div>

              {activeTab === "report" && (
                <div className="space-y-6">
                  {/* Daily summary */}
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5">
                    <h4 className="font-extrabold text-amber-900 text-lg mb-2">
                      Hôm nay {student.name} đã khám phá:
                    </h4>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="bg-white rounded-xl p-3 text-center border border-amber-100">
                        <div className="text-2xl font-black text-amber-500">
                          ⭐ {student.stars}
                        </div>
                        <div className="text-xs font-bold text-slate-500">
                          Ngôi sao
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-3 text-center border border-amber-100">
                        <div className="text-2xl font-black text-rose-500">
                          🌸 {student.flowers}
                        </div>
                        <div className="text-xs font-bold text-slate-500">
                          Bông hoa
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-3 text-center border border-amber-100">
                        <div className="text-2xl font-black text-emerald-500">
                          {completedLessons.length}
                        </div>
                        <div className="text-xs font-bold text-slate-500">
                          Bài đã xong
                        </div>
                      </div>
                    </div>
                    {completedLessons.length > 0 ? (
                      <ul className="space-y-1.5 text-sm font-semibold text-slate-700">
                        {completedLessons.map((l) => (
                          <li key={l.id} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span>
                              {l.icon_emoji} {l.title} ({l.badge_label})
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-600">
                        Bé chưa hoàn thành hoạt động nào hôm nay. Hãy cùng bé mở
                        Vườn chữ cái nhé!
                      </p>
                    )}
                  </div>

                  {/* Child Profile Edit */}
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-slate-800">
                      Thông tin hồ sơ bé
                    </h4>
                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-1">
                        Tên gọi ở nhà của bé
                      </label>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-1">
                        Nhóm tuổi gợi ý
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(["3-4", "4-5", "5-6"] as AgeGroupCode[]).map(
                          (age) => (
                            <button
                              key={age}
                              type="button"
                              onClick={() => setAgeInput(age)}
                              className={`py-2.5 rounded-xl font-extrabold border-2 cursor-pointer ${
                                ageInput === age
                                  ? "border-sky-500 bg-sky-50 text-sky-700"
                                  : "border-slate-200 text-slate-600"
                              }`}
                            >
                              {age} tuổi
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-600 mb-1">
                        Biểu tượng của bé
                      </label>
                      <div className="flex gap-3">
                        {AVATARS.map((av) => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setAvatarInput(av.id)}
                            className={`flex flex-col items-center px-4 py-2 rounded-2xl border-2 cursor-pointer ${
                              avatarInput === av.id
                                ? "border-sky-500 bg-sky-50"
                                : "border-slate-200"
                            }`}
                          >
                            <span className="text-3xl">{av.emoji}</span>
                            <span className="text-xs font-bold mt-1">
                              {av.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-6 py-2.5 cursor-pointer"
                    >
                      Lưu hồ sơ
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div>
                      <div className="font-extrabold text-slate-800">
                        Âm thanh & Giọng đọc
                      </div>
                      <div className="text-xs text-slate-500">
                        Bật/tắt giọng hướng dẫn tiếng Việt
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.sound_enabled}
                      onChange={(e) =>
                        onUpdateSettings({ sound_enabled: e.target.checked })
                      }
                      className="w-6 h-6 accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-extrabold text-slate-800">
                        Thời gian chơi gợi ý mỗi ngày
                      </span>
                      <span className="font-black text-sky-600">
                        {settings.daily_limit_minutes} phút
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={45}
                      step={5}
                      value={settings.daily_limit_minutes}
                      onChange={(e) =>
                        onUpdateSettings({
                          daily_limit_minutes: Number(e.target.value),
                        })
                      }
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  {/* Google Gemini AI Companion Config (stored locally in browser only) */}
                  <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3">
                    <div>
                      <div className="font-extrabold text-slate-800">
                        Trợ lý AI Thỏ Mây (Google Gemini API)
                      </div>
                      <div className="text-xs text-slate-600">
                        Tạo lời chào, câu đố và lời khen thông minh rồi đọc thành tiếng. Key chỉ lưu trên trình duyệt của bạn, không đẩy lên GitHub.
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="password"
                        value={geminiKeyInput}
                        onChange={(e) => setGeminiKeyInput(e.target.value)}
                        placeholder="Dán Google Gemini API Key (tùy chọn)..."
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          saveGeminiKey(geminiKeyInput);
                          setAiPreviewText("Đã lưu cấu hình AI trên trình duyệt!");
                        }}
                        className="rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs px-4 py-2 cursor-pointer"
                      >
                        Lưu Key
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          saveGeminiKey(geminiKeyInput);
                          const res = await generateCompanionReply({
                            mode: "playful_chat",
                            studentName: student.name,
                            ageGroup: student.age_group_code,
                          });
                          setAiPreviewText(`[${res.source}] ${res.text}`);
                          audioEngine.speak(res.text);
                        }}
                        className="rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2 cursor-pointer"
                      >
                        Thử AI & Đọc
                      </button>
                    </div>
                    {aiPreviewText && (
                      <div className="text-xs font-bold text-sky-800 bg-white rounded-xl px-3 py-2 border border-sky-200">
                        {aiPreviewText}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "resources" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "all", label: "Tất cả" },
                      { id: "math", label: "Toán & Tư duy" },
                      { id: "iq", label: "IQ & Logic" },
                      { id: "vietnamese", label: "Tiếng Việt & Tập viết" },
                      { id: "skills", label: "Truyện, Thơ & Kỹ năng" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setResourceFilter(
                            f.id as "all" | "math" | "iq" | "vietnamese" | "skills"
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                          resourceFilter === f.id
                            ? "bg-amber-500 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {LEARNING_RESOURCES.filter(
                      (item) =>
                        resourceFilter === "all" ||
                        item.category === resourceFilter
                    ).map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 transition-colors no-underline"
                      >
                        <div>
                          <div className="font-bold text-slate-800 text-sm">
                            {item.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            Độ tuổi: {item.ageRange}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-sky-600 shrink-0 ml-2">
                          Mở Drive <ExternalLink className="w-3.5 h-3.5" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "cms" && (
                <div className="space-y-4">
                  {/* Supabase Connection & Admin Auth */}
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-extrabold text-slate-800">
                          {isSupabaseConfigured()
                            ? "Supabase CMS đã kết nối"
                            : "Chế độ cục bộ (chưa cấu hình Supabase)"}
                        </span>
                      </div>
                      {cmsUserEmail && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                            Admin: {cmsUserEmail}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await cmsSignOut();
                              setCmsUserEmail(null);
                              setCmsNotice("Đã đăng xuất Admin.");
                            }}
                            className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Thoát
                          </button>
                        </div>
                      )}
                    </div>

                    {isSupabaseConfigured() && !cmsUserEmail && (
                      <form
                        onSubmit={handleSupabaseLogin}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                      >
                        <input
                          type="email"
                          placeholder="Email Admin Supabase"
                          value={cmsEmail}
                          onChange={(e) => setCmsEmail(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
                          required
                        />
                        <input
                          type="password"
                          placeholder="Mật khẩu Admin"
                          value={cmsPassword}
                          onChange={(e) => setCmsPassword(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
                          required
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2 cursor-pointer"
                        >
                          Đăng nhập Quản trị
                        </button>
                      </form>
                    )}

                    {isSupabaseConfigured() && cmsUserEmail && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleSeedSupabase}
                          className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 cursor-pointer"
                        >
                          Đồng bộ dữ liệu mẫu lên Supabase
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowTopicForm((v) => !v)}
                          className="rounded-xl bg-amber-500 hover:bg-amber-400 text-white font-bold text-xs px-3 py-1.5 cursor-pointer"
                        >
                          + Thêm chủ đề
                        </button>
                      </div>
                    )}

                    {cmsNotice && (
                      <div className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2">
                        {cmsNotice}
                      </div>
                    )}
                  </div>

                  {showTopicForm && (
                    <form
                      onSubmit={handleCreateTopic}
                      className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Tên chủ đề mới (VD: Vườn Toán Học)"
                          value={newTopicTitle}
                          onChange={(e) => setNewTopicTitle(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Mô tả ngắn"
                          value={newTopicSub}
                          onChange={(e) => setNewTopicSub(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-xl bg-amber-500 text-white font-extrabold text-xs px-4 py-2 cursor-pointer"
                      >
                        Lưu chủ đề
                      </button>
                    </form>
                  )}

                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-slate-800">
                      Danh sách câu hỏi ({cmsQuestions.length})
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAddForm((v) => !v)}
                      className="flex items-center gap-1.5 rounded-xl bg-sky-500 text-white font-bold text-sm px-4 py-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Thêm câu hỏi
                    </button>
                  </div>

                  {showAddForm && (
                    <form
                      onSubmit={handleCreateQuestion}
                      className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-3"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Bài học
                          </label>
                          <select
                            value={newLessonId}
                            onChange={(e) =>
                              setNewLessonId(Number(e.target.value))
                            }
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold bg-white"
                          >
                            {allLessons.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">
                            Loại trò chơi
                          </label>
                          <select
                            value={newActivityType}
                            onChange={(e) => setNewActivityType(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold bg-white"
                          >
                            <option value="find_letter">Tìm chữ cái</option>
                            <option value="find_object">Tìm đồ vật</option>
                            <option value="listen_choose">Nghe và chọn</option>
                            <option value="bubble_pop">Bong bóng chữ cái</option>
                          </select>
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Câu hỏi giọng đọc (VD: Con hãy tìm chữ C nhé!)"
                        value={newPrompt}
                        onChange={(e) => setNewPrompt(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                        required
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Hiển thị (VD: C c)"
                          value={newTarget}
                          onChange={(e) => setNewTarget(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Đáp án đúng (VD: C)"
                          value={newOpt1}
                          onChange={(e) => setNewOpt1(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Lựa chọn khác (VD: O)"
                          value={newOpt2}
                          onChange={(e) => setNewOpt2(e.target.value)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold bg-white"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-500 text-white font-extrabold text-sm px-5 py-2 cursor-pointer"
                      >
                        Xuất bản ngay
                      </button>
                    </form>
                  )}

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {cmsQuestions.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white"
                      >
                        <div>
                          <div className="font-bold text-slate-800 text-sm">
                            {q.prompt_text}
                          </div>
                          <div className="text-xs text-slate-500">
                            Trò chơi: {q.activity_type} • Tuổi:{" "}
                            {q.age_group_code}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => audioEngine.speak(q.prompt_audio_text || q.prompt_text)}
                            title="Nghe thử giọng đọc"
                            className="p-1.5 rounded-full bg-sky-50 text-sky-600 hover:bg-sky-100 cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(q)}
                            className={`px-3 py-1 rounded-full text-xs font-extrabold cursor-pointer ${
                              q.status === "published"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {q.status === "published" ? "Published" : "Draft"}
                          </button>
                          {cmsUserEmail && (
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              title="Xóa câu hỏi"
                              className="p-1.5 rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
