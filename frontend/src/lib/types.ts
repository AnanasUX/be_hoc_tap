export type AgeGroupCode = "3-4" | "4-5" | "5-6";

export type MascotState =
  | "idle"
  | "happy"
  | "excited"
  | "thinking"
  | "encouraging"
  | "celebrating";

export type ActivityType =
  | "find_letter"
  | "find_object"
  | "listen_choose"
  | "bubble_pop";

export interface OptionItem {
  id: string;
  label: string;
  sublabel?: string;
  emoji?: string;
  color?: string;
  audioText?: string;
}

export interface Question {
  id: number;
  lesson_id: number;
  activity_type: ActivityType | string;
  prompt_text: string;
  prompt_audio_text: string;
  sample_audio_text?: string;
  target_display?: string;
  options: OptionItem[];
  correct_option_id: string;
  praise_text: string;
  encourage_text: string;
  age_group_code: AgeGroupCode | string;
  difficulty: number;
  status: "draft" | "review" | "published" | "archived" | string;
  sort_order: number;
}

export interface Lesson {
  id: number;
  topic_id: number;
  slug: string;
  title: string;
  badge_label: string;
  icon_emoji: string;
  age_group_code: AgeGroupCode | string;
  sort_order: number;
  status: string;
  questions: Question[];
}

export interface LearningTopic {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  icon: string;
  color_theme: "sunny" | "meadow" | "berry" | "sky" | "lavender" | string;
  sort_order: number;
  lessons: Lesson[];
}

export interface StudentProfile {
  id: number;
  name: string;
  age_group_code: AgeGroupCode | string;
  avatar: string;
  mascot_outfit: string;
  stars: number;
  flowers: number;
  hearts: number;
}

export interface LessonProgress {
  lesson_id: number;
  completed: boolean;
  stars_earned: number;
  attempts: number;
}

export interface ParentSettings {
  student_id: number;
  daily_limit_minutes: number;
  sound_enabled: boolean;
  bgm_enabled: boolean;
  allow_advanced_content: boolean;
}
