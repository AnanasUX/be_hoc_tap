# BÉ VUI HỌC – Thế giới khám phá tiếng Việt (3–6 tuổi)

Ứng dụng Web App giáo dục mầm non giúp trẻ 3–6 tuổi làm quen, khám phá và học tiếng Việt thông qua trò chơi tương tác một chạm, âm thanh và hoạt ảnh tích cực.

## Cấu trúc dự án

- `frontend/`: Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, AudioEngine (Web Speech API tiếng Việt + Web Audio API).
- `backend/`: Python FastAPI, Pydantic, SQLAlchemy (mặc định SQLite `be_vui_hoc.db`, sẵn sàng nâng cấp PostgreSQL).

## Hướng dẫn chạy ứng dụng

### 1. Chạy Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Mở trình duyệt tại `http://localhost:3000`.
*(Ứng dụng có sẵn dữ liệu mẫu và lưu tiến độ vào `localStorage` nên có thể trải nghiệm ngay cả khi chưa bật Backend.)*

### 2. Chạy Backend (FastAPI - tùy chọn để đồng bộ DB & CMS)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs có tại `http://localhost:8000/docs`.
