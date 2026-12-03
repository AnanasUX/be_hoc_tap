from datetime import datetime, timezone
from typing import List
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

from . import models, schemas
from .database import Base, SessionLocal, engine, get_db
from .seed import seed_database

Base.metadata.create_all(bind=engine)

app = FastAPI(title="BÉ VUI HỌC API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "BÉ VUI HỌC"}


@app.get("/api/topics", response_model=List[schemas.TopicOut])
def list_topics(db: Session = Depends(get_db)):
    topics = (
        db.query(models.LearningTopic)
        .options(joinedload(models.LearningTopic.lessons).joinedload(models.Lesson.questions))
        .order_by(models.LearningTopic.sort_order)
        .all()
    )
    # Filter to published lessons/questions for child view
    for t in topics:
        t.lessons = [l for l in sorted(t.lessons, key=lambda x: x.sort_order) if l.status == "published"]
        for l in t.lessons:
            l.questions = [q for q in sorted(l.questions, key=lambda x: x.sort_order) if q.status == "published"]
    return topics


@app.get("/api/lessons/{slug}", response_model=schemas.LessonOut)
def get_lesson(slug: str, db: Session = Depends(get_db)):
    lesson = (
        db.query(models.Lesson)
        .options(joinedload(models.Lesson.questions))
        .filter(models.Lesson.slug == slug)
        .first()
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Không tìm thấy bài học")
    lesson.questions = [
        q for q in sorted(lesson.questions, key=lambda x: x.sort_order) if q.status == "published"
    ]
    return lesson


@app.get("/api/student", response_model=schemas.StudentOut)
def get_student(db: Session = Depends(get_db)):
    student = db.query(models.StudentProfile).first()
    if not student:
        raise HTTPException(status_code=404, detail="Chưa có hồ sơ bé")
    return student


@app.patch("/api/student", response_model=schemas.StudentOut)
def update_student(payload: schemas.StudentUpdate, db: Session = Depends(get_db)):
    student = db.query(models.StudentProfile).first()
    if not student:
        raise HTTPException(status_code=404, detail="Chưa có hồ sơ bé")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(student, field, value)
    db.commit()
    db.refresh(student)
    return student


@app.get("/api/progress", response_model=List[schemas.ProgressOut])
def get_progress(student_id: int = 1, db: Session = Depends(get_db)):
    return (
        db.query(models.StudentLessonProgress)
        .filter(models.StudentLessonProgress.student_id == student_id)
        .all()
    )


@app.post("/api/progress", response_model=schemas.ProgressOut)
def save_progress(payload: schemas.ProgressUpsert, db: Session = Depends(get_db)):
    student = db.query(models.StudentProfile).filter(models.StudentProfile.id == payload.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Không tìm thấy hồ sơ bé")

    record = (
        db.query(models.StudentLessonProgress)
        .filter(
            models.StudentLessonProgress.student_id == payload.student_id,
            models.StudentLessonProgress.lesson_id == payload.lesson_id,
        )
        .first()
    )
    is_new_completion = False
    if record:
        if payload.completed and not record.completed:
            is_new_completion = True
        record.completed = record.completed or payload.completed
        record.stars_earned = max(record.stars_earned, payload.stars_earned)
        record.attempts += 1
        record.last_played_at = datetime.now(timezone.utc)
    else:
        is_new_completion = payload.completed
        record = models.StudentLessonProgress(
            student_id=payload.student_id,
            lesson_id=payload.lesson_id,
            completed=payload.completed,
            stars_earned=payload.stars_earned,
            attempts=1,
        )
        db.add(record)

    if is_new_completion:
        student.stars += payload.stars_earned
        student.hearts += 1
        if student.stars % 5 == 0:
            student.flowers += 1

    db.commit()
    db.refresh(record)
    return record


@app.get("/api/parent/settings", response_model=schemas.ParentSettingOut)
def get_parent_settings(student_id: int = 1, db: Session = Depends(get_db)):
    setting = db.query(models.ParentSetting).filter(models.ParentSetting.student_id == student_id).first()
    if not setting:
        raise HTTPException(status_code=404, detail="Không tìm thấy cài đặt")
    return setting


@app.patch("/api/parent/settings", response_model=schemas.ParentSettingOut)
def update_parent_settings(payload: schemas.ParentSettingUpdate, student_id: int = 1, db: Session = Depends(get_db)):
    setting = db.query(models.ParentSetting).filter(models.ParentSetting.student_id == student_id).first()
    if not setting:
        raise HTTPException(status_code=404, detail="Không tìm thấy cài đặt")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(setting, field, value)
    db.commit()
    db.refresh(setting)
    return setting


@app.get("/api/parent/report")
def get_parent_report(student_id: int = 1, db: Session = Depends(get_db)):
    student = db.query(models.StudentProfile).filter(models.StudentProfile.id == student_id).first()
    progress = (
        db.query(models.StudentLessonProgress)
        .filter(models.StudentLessonProgress.student_id == student_id)
        .all()
    )
    lesson_ids = [p.lesson_id for p in progress if p.completed]
    completed_lessons = (
        db.query(models.Lesson).filter(models.Lesson.id.in_(lesson_ids)).all()
        if lesson_ids
        else []
    )
    return {
        "student": student,
        "completed_count": len(completed_lessons),
        "completed_lessons": [{"id": l.id, "title": l.title, "badge": l.badge_label} for l in completed_lessons],
        "total_stars": student.stars if student else 0,
        "total_flowers": student.flowers if student else 0,
    }


# --- CMS Endpoints ---
@app.get("/api/cms/questions", response_model=List[schemas.QuestionOut])
def cms_list_questions(db: Session = Depends(get_db)):
    return db.query(models.Question).order_by(models.Question.lesson_id, models.Question.sort_order).all()


@app.post("/api/cms/questions", response_model=schemas.QuestionOut)
def cms_create_question(payload: schemas.QuestionCreate, db: Session = Depends(get_db)):
    data = payload.model_dump()
    q = models.Question(**data)
    db.add(q)
    db.commit()
    db.refresh(q)
    return q


@app.patch("/api/cms/questions/{question_id}", response_model=schemas.QuestionOut)
def cms_update_question(question_id: int, payload: schemas.QuestionUpdate, db: Session = Depends(get_db)):
    q = db.query(models.Question).filter(models.Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(q, field, value)
    db.commit()
    db.refresh(q)
    return q


@app.delete("/api/cms/questions/{question_id}")
def cms_delete_question(question_id: int, db: Session = Depends(get_db)):
    q = db.query(models.Question).filter(models.Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Không tìm thấy câu hỏi")
    db.delete(q)
    db.commit()
    return {"deleted": True, "id": question_id}


# --- VieNeu-TTS live synthesis endpoint (local/self-hosted) ---
_vieneu_instance = None


def _get_vieneu():
    global _vieneu_instance
    if _vieneu_instance is None:
        try:
            from vieneu import Vieneu  # type: ignore

            _vieneu_instance = Vieneu()
        except Exception:
            _vieneu_instance = False
    return _vieneu_instance if _vieneu_instance is not False else None


@app.get("/api/tts")
def synthesize_tts(text: str, voice: str = ""):
    from fastapi.responses import Response
    import io
    import tempfile
    import os

    clean_text = text.strip()
    if not clean_text:
        raise HTTPException(status_code=400, detail="Thiếu nội dung text")

    tts = _get_vieneu()
    if tts is not None:
        try:
            kwargs = {"text": clean_text}
            if voice:
                kwargs["voice"] = voice
            audio = tts.infer(**kwargs)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp_path = tmp.name
            try:
                tts.save(audio, tmp_path)
                with open(tmp_path, "rb") as f:
                    data = f.read()
                return Response(content=data, media_type="audio/wav")
            finally:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)
        except Exception:
            pass

    try:
        from gtts import gTTS

        buf = io.BytesIO()
        gTTS(text=clean_text, lang="vi", slow=False).write_to_fp(buf)
        return Response(content=buf.getvalue(), media_type="audio/mpeg")
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"TTS không khả dụng: {exc}")


@app.post("/api/ai/reply")
def ai_companion_reply(payload: dict):
    """Server-side AI companion endpoint (reads keys safely from backend/.env)."""
    import json
    import os
    import random
    import urllib.request
    from pathlib import Path

    # Load backend/.env if python-dotenv isn't active
    env_file = Path(__file__).resolve().parent.parent / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

    name = str(payload.get("studentName") or "Bé Yêu").strip()
    mode = str(payload.get("mode") or "playful_chat")
    system_msg = (
        f"Bạn là Thỏ Mây dễ thương trong app học tiếng Việt cho trẻ mầm non. "
        f"Hãy trả lời 1-2 câu thật ngắn gọn, vui vẻ bằng tiếng Việt với bé {name} (chế độ: {mode})."
    )

    # 1. Try OpenAI-compatible key (AI_API_KEY / AI_CODEX_API_KEY)
    ai_key = os.getenv("AI_API_KEY", "").strip() or os.getenv("AI_CODEX_API_KEY", "").strip()
    if ai_key:
        base_url = os.getenv("AI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        model = os.getenv("AI_MODEL", "gpt-4o-mini")
        try:
            req_body = json.dumps({
                "model": model,
                "messages": [
                    {"role": "system", "content": system_msg},
                    {"role": "user", "content": f"Nói một câu tương tác vui với bé {name}."},
                ],
                "max_tokens": 120,
                "temperature": 0.8,
            }).encode("utf-8")
            req = urllib.request.Request(
                f"{base_url}/chat/completions",
                data=req_body,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {ai_key}",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                if content:
                    return {"text": content, "source": "ai-backend"}
        except Exception:
            pass

    # 2. Try Google Gemini API key
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    if gemini_key:
        try:
            from google import genai  # type: ignore

            client = genai.Client(api_key=gemini_key)
            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=system_msg,
            )
            if getattr(resp, "text", None):
                return {"text": resp.text.strip(), "source": "gemini"}
        except Exception:
            pass

    fallback = [
        f"Chào {name}! Hôm nay Thỏ Mây và bé cùng chơi thật vui nhé!",
        f"{name} ơi, đố bé con gì kêu gâu gâu giữ nhà nào?",
        f"Giỏi quá đi mất {name} ơi! Cố lên nào!",
    ]
    return {"text": random.choice(fallback), "source": "random"}
