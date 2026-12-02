from typing import Any, List, Optional
from datetime import datetime
from pydantic import BaseModel


class OptionItem(BaseModel):
    id: str
    label: str
    sublabel: Optional[str] = ""
    emoji: Optional[str] = ""
    color: Optional[str] = "sunshine"
    audioText: Optional[str] = ""


class QuestionBase(BaseModel):
    lesson_id: int
    activity_type: str
    prompt_text: str
    prompt_audio_text: str
    sample_audio_text: Optional[str] = ""
    target_display: Optional[str] = ""
    options: List[OptionItem]
    correct_option_id: str
    praise_text: str = "Giỏi quá! Chính xác rồi!"
    encourage_text: str = "Không sao đâu! Mình thử lại nhé!"
    age_group_code: str = "3-4"
    difficulty: int = 1
    status: str = "published"
    sort_order: int = 0


class QuestionCreate(QuestionBase):
    pass


class QuestionUpdate(BaseModel):
    activity_type: Optional[str] = None
    prompt_text: Optional[str] = None
    prompt_audio_text: Optional[str] = None
    sample_audio_text: Optional[str] = None
    target_display: Optional[str] = None
    options: Optional[List[OptionItem]] = None
    correct_option_id: Optional[str] = None
    praise_text: Optional[str] = None
    encourage_text: Optional[str] = None
    age_group_code: Optional[str] = None
    difficulty: Optional[int] = None
    status: Optional[str] = None


class QuestionOut(QuestionBase):
    id: int

    class Config:
        from_attributes = True


class LessonOut(BaseModel):
    id: int
    topic_id: int
    slug: str
    title: str
    badge_label: str
    icon_emoji: str
    age_group_code: str
    sort_order: int
    status: str
    questions: List[QuestionOut] = []

    class Config:
        from_attributes = True


class TopicOut(BaseModel):
    id: int
    slug: str
    title: str
    subtitle: str
    icon: str
    color_theme: str
    sort_order: int
    lessons: List[LessonOut] = []

    class Config:
        from_attributes = True


class ProgressUpsert(BaseModel):
    student_id: int = 1
    lesson_id: int
    completed: bool = True
    stars_earned: int = 1


class ProgressOut(BaseModel):
    id: int
    student_id: int
    lesson_id: int
    completed: bool
    stars_earned: int
    attempts: int
    last_played_at: datetime

    class Config:
        from_attributes = True


class StudentUpdate(BaseModel):
    name: Optional[str] = None
    age_group_code: Optional[str] = None
    avatar: Optional[str] = None
    mascot_outfit: Optional[str] = None


class StudentOut(BaseModel):
    id: int
    name: str
    age_group_code: str
    avatar: str
    mascot_outfit: str
    stars: int
    flowers: int
    hearts: int

    class Config:
        from_attributes = True


class ParentSettingUpdate(BaseModel):
    daily_limit_minutes: Optional[int] = None
    sound_enabled: Optional[bool] = None
    bgm_enabled: Optional[bool] = None
    allow_advanced_content: Optional[bool] = None


class ParentSettingOut(BaseModel):
    student_id: int
    daily_limit_minutes: int
    sound_enabled: bool
    bgm_enabled: bool
    allow_advanced_content: bool

    class Config:
        from_attributes = True
