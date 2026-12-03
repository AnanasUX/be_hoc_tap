import {
  DEFAULT_PARENT_SETTINGS,
  DEFAULT_STUDENT,
  FALLBACK_TOPICS,
} from "./curriculum";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";
import {
  LearningTopic,
  Lesson,
  LessonProgress,
  ParentSettings,
  Question,
  StudentProfile,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const STORAGE_KEYS = {
  STUDENT: "bvh_student_v1",
  PROGRESS: "bvh_progress_v1",
  SETTINGS: "bvh_parent_settings_v1",
  CUSTOM_QUESTIONS: "bvh_custom_questions_v1",
};

async function tryFetch<T>(path: string, options?: RequestInit): Promise<T | null> {
  if (!process.env.NEXT_PUBLIC_API_URL && typeof window !== "undefined" && window.location.hostname !== "localhost") {
    return null;
  }
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ============================================================================
// SUPABASE AUTH (CMS ADMIN)
// ============================================================================
export async function cmsGetUserEmail(): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user?.email ?? null;
}

export async function cmsSignIn(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string; email?: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    return { ok: false, error: "Chưa cấu hình biến môi trường Supabase." };
  }
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, email: data.user?.email ?? email };
}

export async function cmsSignOut(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

// ============================================================================
// TOPICS / LESSONS / QUESTIONS (Supabase -> FastAPI -> Fallback)
// ============================================================================
export async function fetchTopics(): Promise<LearningTopic[]> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: topicsData, error: tErr } = await sb
        .from("topics")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!tErr && topicsData && topicsData.length > 0) {
        const { data: lessonsData } = await sb
          .from("lessons")
          .select("*")
          .eq("status", "published")
          .order("sort_order", { ascending: true });

        const { data: questionsData } = await sb
          .from("questions")
          .select("*")
          .eq("status", "published")
          .order("sort_order", { ascending: true });

        const lessonsByTopic = new Map<number, Lesson[]>();
        const questionsByLesson = new Map<number, Question[]>();

        for (const q of (questionsData || []) as Question[]) {
          const arr = questionsByLesson.get(q.lesson_id) || [];
          arr.push(q);
          questionsByLesson.set(q.lesson_id, arr);
        }

        for (const l of (lessonsData || []) as Lesson[]) {
          const lessonWithQ: Lesson = {
            ...l,
            questions: questionsByLesson.get(l.id) || [],
          };
          const arr = lessonsByTopic.get(l.topic_id) || [];
          arr.push(lessonWithQ);
          lessonsByTopic.set(l.topic_id, arr);
        }

        return (topicsData as LearningTopic[]).map((t) => ({
          ...t,
          lessons: lessonsByTopic.get(t.id) || [],
        }));
      }
    } catch {
      // Fallback below
    }
  }

  const remote = await tryFetch<LearningTopic[]>("/topics");
  if (remote && remote.length > 0) return remote;
  return FALLBACK_TOPICS;
}

export async function fetchStudent(): Promise<StudentProfile> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: auth } = await sb.auth.getUser();
      if (auth.user) {
        const { data } = await sb
          .from("student_profiles")
          .select("*")
          .eq("user_id", auth.user.id)
          .maybeSingle();
        if (data) {
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(data));
          }
          return data as StudentProfile;
        }
      }
    } catch {
      // Fallback
    }
  }

  const remote = await tryFetch<StudentProfile>("/student");
  if (remote) {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(remote));
    }
    return remote;
  }
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.STUDENT);
    if (cached) return JSON.parse(cached) as StudentProfile;
  }
  return DEFAULT_STUDENT;
}

export async function updateStudent(
  patch: Partial<StudentProfile>
): Promise<StudentProfile> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: auth } = await sb.auth.getUser();
      if (auth.user) {
        const current = await fetchStudent();
        const merged = { ...current, ...patch, user_id: auth.user.id };
        const { data } = await sb
          .from("student_profiles")
          .upsert(merged, { onConflict: "user_id" })
          .select()
          .single();
        if (data) {
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(data));
          }
          return data as StudentProfile;
        }
      }
    } catch {
      // Fallback
    }
  }

  const remote = await tryFetch<StudentProfile>("/student", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  if (remote) {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(remote));
    }
    return remote;
  }
  const current = await fetchStudent();
  const updated = { ...current, ...patch };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(updated));
  }
  return updated;
}

export async function fetchProgress(): Promise<LessonProgress[]> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: auth } = await sb.auth.getUser();
      if (auth.user) {
        const { data } = await sb
          .from("lesson_progress")
          .select("*")
          .eq("user_id", auth.user.id);
        if (data) {
          if (typeof window !== "undefined") {
            localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(data));
          }
          return data as LessonProgress[];
        }
      }
    } catch {
      // Fallback
    }
  }

  const remote = await tryFetch<LessonProgress[]>("/progress");
  if (remote) {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(remote));
    }
    return remote;
  }
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (cached) return JSON.parse(cached) as LessonProgress[];
  }
  return [];
}

export async function saveLessonProgress(
  lessonId: number,
  starsEarned: number = 1
): Promise<{ progress: LessonProgress[]; student: StudentProfile }> {
  await tryFetch("/progress", {
    method: "POST",
    body: JSON.stringify({
      student_id: 1,
      lesson_id: lessonId,
      completed: true,
      stars_earned: starsEarned,
    }),
  });

  const currentProgress = await fetchProgress();
  const existingIdx = currentProgress.findIndex((p) => p.lesson_id === lessonId);
  const isNew = existingIdx === -1 || !currentProgress[existingIdx].completed;

  if (existingIdx >= 0) {
    currentProgress[existingIdx] = {
      ...currentProgress[existingIdx],
      completed: true,
      stars_earned: Math.max(currentProgress[existingIdx].stars_earned, starsEarned),
      attempts: currentProgress[existingIdx].attempts + 1,
    };
  } else {
    currentProgress.push({
      lesson_id: lessonId,
      completed: true,
      stars_earned: starsEarned,
      attempts: 1,
    });
  }

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data: auth } = await sb.auth.getUser();
      if (auth.user) {
        const row = currentProgress.find((p) => p.lesson_id === lessonId);
        if (row) {
          await sb.from("lesson_progress").upsert(
            {
              user_id: auth.user.id,
              lesson_id: lessonId,
              completed: true,
              stars_earned: row.stars_earned,
              attempts: row.attempts,
            },
            { onConflict: "user_id,lesson_id" }
          );
        }
      }
    } catch {
      // ignore
    }
  }

  let student = await fetchStudent();
  if (isNew) {
    student = await updateStudent({
      stars: student.stars + starsEarned,
      hearts: student.hearts + 1,
      flowers:
        (student.stars + starsEarned) % 5 === 0
          ? student.flowers + 1
          : student.flowers,
    });
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(currentProgress));
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(student));
  }

  return { progress: currentProgress, student };
}

export async function fetchParentSettings(): Promise<ParentSettings> {
  const remote = await tryFetch<ParentSettings>("/parent/settings");
  if (remote) return remote;
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (cached) return JSON.parse(cached) as ParentSettings;
  }
  return DEFAULT_PARENT_SETTINGS;
}

export async function updateParentSettings(
  patch: Partial<ParentSettings>
): Promise<ParentSettings> {
  const remote = await tryFetch<ParentSettings>("/parent/settings", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  if (remote) return remote;
  const current = await fetchParentSettings();
  const updated = { ...current, ...patch };
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
  }
  return updated;
}

// ============================================================================
// CMS OPERATIONS (Supabase Admin -> FastAPI -> LocalStorage)
// ============================================================================
export async function cmsListQuestions(): Promise<Question[]> {
  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { data, error } = await sb
        .from("questions")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Question[];
      }
    } catch {
      // Fallback
    }
  }

  const remote = await tryFetch<Question[]>("/cms/questions");
  if (remote) return remote;

  const base = FALLBACK_TOPICS.flatMap((t) =>
    t.lessons.flatMap((l) => l.questions)
  );
  if (typeof window !== "undefined") {
    const extra = localStorage.getItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
    if (extra) {
      return [...base, ...(JSON.parse(extra) as Question[])];
    }
  }
  return base;
}

export async function cmsCreateQuestion(
  payload: Omit<Question, "id">
): Promise<{ item: Question; source: "supabase" | "api" | "local"; error?: string }> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from("questions")
      .insert(payload)
      .select()
      .single();
    if (!error && data) {
      return { item: data as Question, source: "supabase" };
    }
    if (error) {
      return {
        item: { ...payload, id: Date.now() },
        source: "local",
        error: error.message,
      };
    }
  }

  const remote = await tryFetch<Question>("/cms/questions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (remote) return { item: remote, source: "api" };

  const localItem: Question = {
    ...payload,
    id: Date.now(),
  };
  if (typeof window !== "undefined") {
    const extra = localStorage.getItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
    const arr = extra ? (JSON.parse(extra) as Question[]) : [];
    arr.push(localItem);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(arr));
  }
  return { item: localItem, source: "local" };
}

export async function cmsToggleQuestionStatus(
  question: Question
): Promise<Question> {
  const nextStatus = question.status === "published" ? "draft" : "published";
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb
      .from("questions")
      .update({ status: nextStatus })
      .eq("id", question.id)
      .select()
      .single();
    if (!error && data) return data as Question;
  }

  const remote = await tryFetch<Question>(`/cms/questions/${question.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: nextStatus }),
  });
  if (remote) return remote;
  return { ...question, status: nextStatus };
}

export async function cmsDeleteQuestion(questionId: number): Promise<boolean> {
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("questions").delete().eq("id", questionId);
    if (!error) return true;
  }
  const remote = await tryFetch(`/cms/questions/${questionId}`, {
    method: "DELETE",
  });
  return Boolean(remote);
}

export async function cmsCreateTopic(payload: {
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  color_theme: string;
  sort_order: number;
}): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, error: "Supabase chưa được cấu hình" };
  const { error } = await sb.from("topics").insert(payload);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function cmsCreateLesson(payload: {
  topic_id: number;
  slug: string;
  title: string;
  badge_label: string;
  icon_emoji: string;
  age_group_code: string;
  sort_order: number;
  status: string;
}): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, error: "Supabase chưa được cấu hình" };
  const { error } = await sb.from("lessons").insert(payload);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function cmsSeedFallbackToSupabase(): Promise<{
  ok: boolean;
  message: string;
}> {
  const sb = getSupabaseClient();
  if (!sb) return { ok: false, message: "Chưa cấu hình Supabase." };

  const { data: existing } = await sb.from("topics").select("id").limit(1);
  if (existing && existing.length > 0) {
    return { ok: true, message: "Supabase đã có dữ liệu sẵn." };
  }

  for (const t of FALLBACK_TOPICS) {
    const { data: insertedTopic, error: tErr } = await sb
      .from("topics")
      .insert({
        slug: t.slug,
        title: t.title,
        subtitle: t.subtitle,
        icon: t.icon,
        color_theme: t.color_theme,
        sort_order: t.sort_order,
      })
      .select()
      .single();

    if (tErr || !insertedTopic) {
      return { ok: false, message: `Lỗi tạo chủ đề: ${tErr?.message}` };
    }

    for (const l of t.lessons) {
      const { data: insertedLesson, error: lErr } = await sb
        .from("lessons")
        .insert({
          topic_id: insertedTopic.id,
          slug: l.slug,
          title: l.title,
          badge_label: l.badge_label,
          icon_emoji: l.icon_emoji,
          age_group_code: l.age_group_code,
          sort_order: l.sort_order,
          status: l.status,
        })
        .select()
        .single();

      if (lErr || !insertedLesson) {
        return { ok: false, message: `Lỗi tạo bài học: ${lErr?.message}` };
      }

      if (l.questions.length > 0) {
        const qPayloads = l.questions.map((q) => ({
          lesson_id: insertedLesson.id,
          activity_type: q.activity_type,
          prompt_text: q.prompt_text,
          prompt_audio_text: q.prompt_audio_text,
          sample_audio_text: q.sample_audio_text || null,
          target_display: q.target_display || null,
          options: q.options,
          correct_option_id: q.correct_option_id,
          praise_text: q.praise_text,
          encourage_text: q.encourage_text,
          age_group_code: q.age_group_code,
          difficulty: q.difficulty,
          status: q.status,
          sort_order: q.sort_order,
        }));
        const { error: qErr } = await sb.from("questions").insert(qPayloads);
        if (qErr) {
          return { ok: false, message: `Lỗi tạo câu hỏi: ${qErr.message}` };
        }
      }
    }
  }

  return { ok: true, message: "Đã đồng bộ toàn bộ dữ liệu mẫu lên Supabase!" };
}

export { isSupabaseConfigured };
