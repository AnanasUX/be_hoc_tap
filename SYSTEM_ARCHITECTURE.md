# BÉ VUI HỌC – Tài liệu Tổng quan Hệ thống & Kiến trúc (System Specification)

Tài liệu này mô tả đầy đủ kiến trúc, công nghệ, luồng dữ liệu, bảo mật, AI/TTS và cấu trúc UI/UX của dự án **BÉ VUI HỌC – Thế giới khám phá tiếng Việt (3–6 tuổi)** để phục vụ đánh giá kỹ thuật và mở rộng hệ thống.

---

## 1. Mục tiêu & Đối tượng sản phẩm
- **Đối tượng**: Trẻ mầm non và tiền tiểu học (**3–4 tuổi**, **4–5 tuổi**, **5–6 tuổi**).
- **Triết lý thiết kế (Game-Based Learning)**:
  - Tương tác một chạm / chạm chọn trực quan, nút bấm lớn, bo góc mềm mại, màu sắc 2D tươi sáng.
  - Phản hồi tích cực ngay lập tức (âm thanh + hoạt ảnh + lời khen từ nhân vật đồng hành **Thỏ Mây**); không trừng phạt hay gây áp lực điểm số/thời gian khi trẻ chọn chưa đúng.
  - Chuẩn khung **16:9 Single-Screen** (không cuộn trang), hỗ trợ xoay ngang toàn màn hình trên thiết bị cảm ứng.

---

## 2. Kiến trúc tổng thể (Hybrid Static-First + Optional Backend + Supabase)

Hệ thống được thiết kế theo mô hình **3 tầng dự phòng (Graceful Fallback)**, giúp chạy độc lập trên GitHub Pages (Static Export) hoặc chạy đầy đủ với Supabase & Backend FastAPI:

1. **Tầng 1 – Supabase Cloud (PostgreSQL + Auth + RLS)**:
   - Lưu trữ và đồng bộ dữ liệu bài học (`topics`, `lessons`, `questions`), hồ sơ bé (`student_profiles`), tiến độ (`lesson_progress`), và cài đặt phụ huynh (`parent_settings`).
   - Kết nối trực tiếp từ Frontend qua `@supabase/supabase-js` (`frontend/src/lib/supabase.ts`).
2. **Tầng 2 – Local/Self-hosted Backend FastAPI (`backend/`)** *(tùy chọn)*:
   - Cung cấp REST API (`/api/topics`, `/api/lessons/{slug}`, `/api/student`, `/api/progress`, `/api/cms/*`), SQLite/PostgreSQL qua SQLAlchemy.
   - Cung cấp endpoint **AI Companion (`POST /api/ai/reply`)** và **Live TTS (`GET /api/tts`)** bảo mật key ở phía server (`backend/.env`).
3. **Tầng 3 – Offline / Static Fallback (`localStorage` + `FALLBACK_TOPICS`)**:
   - Khi chạy tĩnh trên GitHub Pages không có Backend hoặc chưa kết nối Supabase, ứng dụng tự động dùng dữ liệu mẫu (`frontend/src/lib/curriculum.ts`) và lưu tiến độ vào `localStorage`.

---

## 3. Công nghệ sử dụng

### Frontend (`frontend/`)
- **Framework**: Next.js `16.5.0` (App Router, `output: "export"` cho GitHub Pages)
- **UI & Design System**: React `19.3.1`, TypeScript `5`, **Bootstrap 5** (12-column responsive grid `container-fluid`, `row`, `col-*`), **Design System Tokens** (`frontend/src/styles/design-system.css` với CSS variables cho màu sắc, typography `clamp()`, bo góc, elevation, `.ds-zone-card`, `.ds-lesson-card`, `.ds-option-card`), Tailwind CSS `4.3.3`, Framer Motion `14.14.0`, Lucide React
- **Database & Auth SDK**: `@supabase/supabase-js`
- **AI SDK**: `@google/genai` (Google Gemini API)
- **PWA**: `frontend/public/manifest.json` (`display: "fullscreen"`, `orientation: "landscape"`)

### Backend (`backend/`)
- **Framework**: Python `3.11+`, FastAPI, Uvicorn, SQLAlchemy, Pydantic
- **TTS Engines**:
  - **VieNeu-TTS** (`vieneu` + `onnxruntime` + `eSpeak NG` — `https://github.com/pnnbao97/VieNeu-TTS`)
  - **gTTS** (fallback)

---

## 4. Cấu trúc thư mục & Module chính

```text
├── .github/workflows/deploy.yml       # CI/CD build Next.js static & deploy GitHub Pages
├── supabase/schema.sql                # Schema PostgreSQL + Row Level Security (RLS)
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI endpoints (/api/topics, /api/cms/*, /api/tts, /api/ai/reply)
│   │   ├── models.py, schemas.py      # SQLAlchemy & Pydantic models
│   │   ├── database.py, seed.py       # DB session & dữ liệu khởi tạo
│   ├── generate_ai_audio.py           # CLI sinh audio tiếng Việt (VieNeu-TTS / gTTS) -> public/audio + manifest
│   └── .env.example                   # Mẫu biến môi trường server (backend/.env bị gitignore)
└── frontend/
    ├── public/
    │   ├── audio/                     # Kho file âm thanh tĩnh pre-generated
    │   └── manifest.json              # PWA manifest (landscape fullscreen)
    └── src/
        ├── app/
        │   ├── layout.tsx             # Font Nunito, metadata, bọc ViewportStage
        │   └── page.tsx               # Trang chủ (5 khu vườn), Bản đồ bài học, Header
        ├── components/
        │   ├── ViewportStage.tsx      # Khung 16:9 Single-Screen, FullscreenToggle, nhắc xoay ngang mobile
        │   ├── GameEngine.tsx         # Bộ máy chơi game (find_letter, find_object, listen_choose, bubble_pop)
        │   ├── Mascot.tsx             # Nhân vật Thỏ Mây SVG (6 trạng thái biểu cảm + speech bubble)
        │   ├── RewardScreen.tsx       # Màn hình chúc mừng, sao thưởng, huy hiệu & confetti
        │   └── ParentModal.tsx        # Cổng phụ huynh (phép tính bảo vệ), Báo cáo, Cài đặt AI, Supabase CMS
        └── lib/
            ├── api.ts                 # Tầng dữ liệu thống nhất (Supabase -> FastAPI -> localStorage/Fallback)
            ├── supabase.ts            # Khởi tạo Supabase client từ env
            ├── aiCompanion.ts         # Google Gemini API + Ngân hàng phản hồi ngẫu nhiên thông minh
            ├── audioEngine.ts         # Phát audio manifest -> /api/tts -> Web Speech API + Web Audio SFX
            ├── audioManifest.json     # Ánh xạ câu thoại -> đường dẫn file audio
            ├── curriculum.ts          # Dữ liệu 5 chủ đề & bài học mẫu tiếng Việt
            └── types.ts               # Định nghĩa kiểu TypeScript toàn hệ thống
```

---

## 5. Hệ thống Giọng đọc (Audio) & Trợ lý AI

### 5.1. Luồng phát âm thanh (`audioEngine.ts`)
1. **Ưu tiên 1 – Audio dựng sẵn (`audioManifest.json`)**: Tìm câu thoại trong `public/audio/` (phát ngay, không độ trễ).
2. **Ưu tiên 2 – Backend Live TTS (`GET /api/tts`)**: Nếu cấu hình `NEXT_PUBLIC_API_URL`, gọi FastAPI dùng `VieNeu-TTS` (fallback `gTTS`) để đọc các câu hỏi mới tạo từ CMS.
3. **Ưu tiên 3 – Web Speech API (`vi-VN`)**: Fallback tự động trên trình duyệt khi chạy tĩnh không có file audio khớp.
4. **Hiệu ứng âm thanh (Web Audio API)**: Tự tổng hợp tiếng chạm (`playTap`), đúng (`playCorrect`), khích lệ (`playEncourage`), và chúc mừng (`playCelebrate`) không cần file ngoài.

### 5.2. Trợ lý AI Thỏ Mây (`aiCompanion.ts` & `/api/ai/reply`)
- Hỗ trợ chế độ: `greet`, `playful_chat`, `praise`, `encourage`, `story_hint`.
- Kết hợp **Google Gemini API (`gemini-2.5-flash`)** hoặc **OpenAI-compatible API** (qua `backend/.env`) với **ngân hàng câu tương tác ngẫu nhiên thông minh** (hoạt động cả khi offline) để tạo lời thoại ngắn gọn, vui vẻ và đọc thành tiếng ngay.

---

## 6. Hệ thống CMS & Cơ sở dữ liệu Supabase

### 6.1. Các bảng dữ liệu (`supabase/schema.sql`)
- `topics`: Chủ đề khám phá (`slug`, `title`, `subtitle`, `icon`, `color_theme`, `sort_order`).
- `lessons`: Bài học thuộc chủ đề (`topic_id`, `slug`, `title`, `badge_label`, `icon_emoji`, `age_group_code`, `status`).
- `questions`: Câu hỏi/hoạt động (`lesson_id`, `activity_type`, `prompt_text`, `prompt_audio_text`, `options` JSONB, `correct_option_id`, `praise_text`, `encourage_text`, `status`).
- `student_profiles`, `lesson_progress`, `parent_settings`: Gắn với `auth.users(id)`.

### 6.2. Chức năng CMS (`ParentModal.tsx` -> Tab CMS Nội dung)
- Đăng nhập quản trị bằng **Supabase Auth** (Email/Password).
- **Đồng bộ dữ liệu mẫu lên Supabase** bằng 1 nút bấm.
- Thêm Chủ đề mới, thêm Câu hỏi mới, bật/tắt trạng thái `Published` / `Draft`, xóa câu hỏi, nghe thử giọng đọc trực tiếp.

---

## 7. Bảo mật (Security Model khi đẩy lên GitHub Public)
1. **Không commit bí mật lên Git**:
   - `.gitignore` chặn toàn bộ `.env`, `.env.local`, `.env.*.local`, `backend/.env`.
   - `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` được truyền qua **GitHub Actions Secrets** trong `.github/workflows/deploy.yml`.
   - Các secret key (`sk-...`, `GEMINI_API_KEY`) chỉ lưu ở `backend/.env` phía server hoặc do phụ huynh tự nhập vào `localStorage` của trình duyệt (không xuất hiện trong mã nguồn).
2. **Row Level Security (RLS) trên Supabase**:
   - Quyền `anon` (trẻ em / khách truy cập) chỉ được `SELECT` các `lessons` và `questions` có `status = 'published'`.
   - Mọi thao tác ghi/sửa/xóa CMS chỉ cho phép khi `auth.role() = 'authenticated'`.
   - Dữ liệu hồ sơ và tiến độ chỉ cho phép chủ tài khoản (`auth.uid() = user_id`) đọc và cập nhật.

---

## 8. Thiết kế Giao diện 16:9 & Responsive Single-Screen
- **Không cuộn trang (`overflow-hidden`)**: Toàn bộ màn hình Trang chủ, Danh sách bài học, Màn hình chơi game và Màn hình thưởng nằm gọn trong khung `100dvh` / `aspect-video` (tối đa `1440×810`).
- **Tối ưu đa thiết bị**:
  - **Mobile dọc**: Hiển thị màn hình nhắc xoay ngang thân thiện kèm nút **Bật toàn màn hình & Xoay ngang** (`requestFullscreen()` + `screen.orientation.lock("landscape")`).
  - **Mobile ngang**: Header gọn, thẻ khu vườn hiển thị icon + tiêu đề + số bài trên cùng thẻ để không bị cắt chữ.
  - **Tablet & PC**: Lưới 5 khu vườn chia cân đối **3 thẻ hàng trên + 2 thẻ hàng dưới** (`sm:grid-cols-6 sm:grid-rows-2`), nút toàn màn hình tích hợp ngay trên Header tránh đè lên nội dung.

---

## 9. Trạng thái hiện tại & Hướng phát triển tiếp theo
- **Đã hoàn thiện**:
  - Core UI 16:9 single-screen responsive (Mobile/Tablet/PC), Mascot Thỏ Mây, 5 chủ đề mẫu, AudioEngine + Web Audio SFX, Google Gemini AI + Random Companion, Supabase Schema + RLS + CMS Auth.
- **Đang chờ cấu hình từ người vận hành**:
  - Chạy `supabase/schema.sql` trên Supabase Dashboard & thêm 2 Secrets vào GitHub Actions để kích hoạt CMS cloud trên bản deploy.
  - Chạy `hf auth login` trên máy local rồi chạy `python backend/generate_ai_audio.py --engine vieneu --force` để thay thế các file `.mp3` `gTTS` hiện tại bằng giọng đọc **VieNeu-TTS**.
- **Định hướng mở rộng**:
  - Tách Game Engine dùng chung (`GameManager`, `InteractionManager` hỗ trợ Drag & Drop, Canvas Drawing/Tracing, Physics/Phaser) để phát triển bộ 10+ trò chơi tương tác đa dạng (Toán học, Quan sát, Vận động, Khám phá, Sáng tạo).
