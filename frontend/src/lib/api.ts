import {
  DEFAULT_PARENT_SETTINGS,
  DEFAULT_STUDENT,
  FALLBACK_TOPICS,
} from "./curriculum";
import {
  LearningTopic,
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

export async function fetchTopics(): Promise<LearningTopic[]> {
  const remote = await tryFetch<LearningTopic[]>("/topics");
  if (remote && remote.length > 0) return remote;
  return FALLBACK_TOPICS;
}

export async function fetchStudent(): Promise<StudentProfile> {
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

  // Update local cache immediately for instant UI responsiveness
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

export async function cmsListQuestions(): Promise<Question[]> {
  const remote = await tryFetch<Question[]>("/cms/questions");
  if (remote) return remote;
  // Flatten fallback questions + any locally created ones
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
): Promise<Question> {
  const remote = await tryFetch<Question>("/cms/questions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (remote) return remote;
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
  return localItem;
}

export async function cmsToggleQuestionStatus(
  question: Question
): Promise<Question> {
  const nextStatus = question.status === "published" ? "draft" : "published";
  const remote = await tryFetch<Question>(`/cms/questions/${question.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: nextStatus }),
  });
  if (remote) return remote;
  return { ...question, status: nextStatus };
}
