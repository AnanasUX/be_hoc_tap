from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from .database import Base


def utcnow():
    return datetime.now(timezone.utc)


class AgeGroup(Base):
    __tablename__ = "age_groups"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(20), unique=True, nullable=False)  # "3-4", "4-5", "5-6"
    name = Column(String(100), nullable=False)
    description = Column(Text, default="")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, default="Bé Yêu")
    age_group_code = Column(String(20), nullable=False, default="3-4")
    avatar = Column(String(50), nullable=False, default="bunny")
    mascot_outfit = Column(String(50), nullable=False, default="default")
    stars = Column(Integer, default=0)
    flowers = Column(Integer, default=0)
    hearts = Column(Integer, default=0)
    created_at = Column(DateTime, default=utcnow)

    progress_records = relationship(
        "StudentLessonProgress", back_populates="student", cascade="all, delete-orphan"
    )
    rewards = relationship(
        "StudentReward", back_populates="student", cascade="all, delete-orphan"
    )
    settings = relationship(
        "ParentSetting", back_populates="student", uselist=False, cascade="all, delete-orphan"
    )


class ParentSetting(Base):
    __tablename__ = "parent_settings"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"), unique=True)
    daily_limit_minutes = Column(Integer, default=20)
    sound_enabled = Column(Boolean, default=True)
    bgm_enabled = Column(Boolean, default=True)
    allow_advanced_content = Column(Boolean, default=True)

    student = relationship("StudentProfile", back_populates="settings")


class LearningTopic(Base):
    __tablename__ = "learning_topics"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(60), unique=True, nullable=False)
    title = Column(String(120), nullable=False)
    subtitle = Column(String(255), default="")
    icon = Column(String(50), default="sparkles")
    color_theme = Column(String(50), default="sunshine")
    sort_order = Column(Integer, default=0)

    lessons = relationship("Lesson", back_populates="topic", cascade="all, delete-orphan")


class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("learning_topics.id"), nullable=False)
    slug = Column(String(80), unique=True, nullable=False)
    title = Column(String(120), nullable=False)
    badge_label = Column(String(40), default="")
    icon_emoji = Column(String(20), default="🌟")
    age_group_code = Column(String(20), default="3-4")
    sort_order = Column(Integer, default=0)
    status = Column(String(20), default="published")  # draft, review, published, archived

    topic = relationship("LearningTopic", back_populates="lessons")
    questions = relationship("Question", back_populates="lesson", cascade="all, delete-orphan")


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False)
    activity_type = Column(String(40), nullable=False)  # find_letter, find_object, listen_choose, etc.
    prompt_text = Column(String(255), nullable=False)
    prompt_audio_text = Column(String(255), nullable=False)
    sample_audio_text = Column(String(255), default="")
    target_display = Column(String(80), default="")  # e.g. "A" or "Quả táo"
    options = Column(JSON, nullable=False)  # list of {id, label, sublabel, emoji, color, audioText}
    correct_option_id = Column(String(50), nullable=False)
    praise_text = Column(String(255), default="Giỏi quá! Chính xác rồi!")
    encourage_text = Column(String(255), default="Không sao đâu! Mình thử lại nhé!")
    age_group_code = Column(String(20), default="3-4")
    difficulty = Column(Integer, default=1)
    status = Column(String(20), default="published")
    sort_order = Column(Integer, default=0)

    lesson = relationship("Lesson", back_populates="questions")


class StudentLessonProgress(Base):
    __tablename__ = "student_lesson_progress"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"), nullable=False)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False)
    completed = Column(Boolean, default=False)
    stars_earned = Column(Integer, default=0)
    attempts = Column(Integer, default=0)
    last_played_at = Column(DateTime, default=utcnow)

    student = relationship("StudentProfile", back_populates="progress_records")


class StudentReward(Base):
    __tablename__ = "student_rewards"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("student_profiles.id"), nullable=False)
    reward_type = Column(String(40), nullable=False)  # star, flower, badge, outfit
    reward_code = Column(String(80), nullable=False)
    title = Column(String(120), nullable=False)
    unlocked_at = Column(DateTime, default=utcnow)

    student = relationship("StudentProfile", back_populates="rewards")
