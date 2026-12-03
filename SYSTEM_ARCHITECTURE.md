# BÉ VUI HỌC – Tài liệu Tổng quan Hệ thống & Kiến trúc (System Specification)

Tài liệu này mô tả đầy đủ kiến trúc, công nghệ, luồng dữ liệu, bảo mật, AI/TTS, Game Engine và cấu trúc UI/UX của dự án **BÉ VUI HỌC – Thế giới khám phá tiếng Việt (3–7 tuổi)** *(Đã cập nhật)* để phục vụ đánh giá kỹ thuật và mở rộng hệ thống.

---

## 1. Mục tiêu & Đối tượng sản phẩm *(Đã cập nhật)*
- **Đối tượng**: Trẻ mầm non và đầu tiểu học (**3–7 tuổi**), chia thành các nhóm cấu hình linh hoạt: **3–4 tuổi**, **4–5 tuổi**, **5–6 tuổi** (trọng tâm), và **6–7 tuổi** *(Mới – hỗ trợ tiền tiểu học & lớp 1: ghép vần, đọc từ/câu ngắn, chính tả thanh điệu)*.
- **Triết lý thiết kế (Game-Based Learning)**:
  - **Học qua khám phá – thao tác – theo dõi – sáng tạo** *(Mới)*: Trẻ không chỉ đọc và chọn đáp án trắc nghiệm, mà được học thông qua trải nghiệm đa giác quan đồng bộ **Visual (Hình ảnh/Hoạt ảnh) + Audio (Giọng đọc/Âm thanh/Nhạc) + Action (Chạm, Kéo-thả, Tô nét, Ghép nối, Phân loại, Hát theo nhịp)**.
  - **Phonics tiếng Việt chuyên sâu** *(Mới)*: Kết hợp âm vị (**phoneme**), mặt chữ (**grapheme**), quy tắc ghép vần và 6 thanh điệu tiếng Việt trong mọi trò chơi ngôn ngữ.
  - **Karaoke / Timed Lyrics** *(Mới)*: Đồng bộ chữ chạy theo từng mốc thời gian của bài hát, đồng dao, câu chuyện có giọng đọc/video giúp trẻ nhận diện mặt chữ tự nhiên.
  - Phản hồi tích cực ngay lập tức (âm thanh + hoạt ảnh + lời khen từ nhân vật đồng hành **Thỏ Mây**); không trừng phạt hay gây áp lực điểm số/thời gian khi trẻ thao tác chưa đúng. Mọi hoạt động đều có màn hình giới thiệu, hướng dẫn trực quan bằng hình + giọng nói, khả năng chơi lại và lưu tiến độ.
  - Chuẩn khung **16:9 Fit-to-Screen Single-Screen** (không cuộn trang), hỗ trợ xoay ngang toàn màn hình trên thiết bị cảm ứng.

---

## 2. Kiến trúc tổng thể (Hybrid Static-First + Game Engine + Supabase + Optional Backend) *(Đã cập nhật)*

Hệ thống được thiết kế theo mô hình **3 tầng dữ liệu dự phòng (Graceful Fallback)** kết hợp cùng **tầng Game Engine lõi độc lập** ở Frontend, giúp chạy ổn định trên GitHub Pages (Static Export) hoặc chạy đầy đủ với Supabase & Backend FastAPI:

1. **Tầng Lõi Frontend – Shared Game Engine (`frontend/src/engine/`)** *(Mới)*:
   - Tách biệt hoàn toàn **dữ liệu cấu hình game (GameConfig)** khỏi **logic điều phối & cơ chế tương tác (Interaction Engines)**.
   - Cho phép đăng ký và nạp động nhiều thể loại mini-game (Phonics, Drag & Drop, Tracing, Matching, Sorting, Catch, Puzzle, Karaoke/Story) thông qua `GameRegistry` & `GameLoader`, dùng chung `AudioManager`, `HintManager`, `FeedbackManager`, `ProgressManager` và `RewardManager`.
2. **Tầng Dữ liệu 1 – Supabase Cloud (PostgreSQL + Auth + RLS)**:
   - Lưu trữ và đồng bộ dữ liệu bài học (`topics`, `lessons`, `questions`, cùng các bảng mở rộng `game_levels`, `skills`, `timed_lyrics`, `phonics_units`), hồ sơ bé (`student_profiles`), tiến độ (`lesson_progress`, `skill_progress`), và cài đặt phụ huynh (`parent_settings`).
   - Kết nối trực tiếp từ Frontend qua `@supabase/supabase-js` (`frontend/src/lib/supabase.ts`).
3. **Tầng Dữ liệu 2 – Local/Self-hosted Backend FastAPI (`backend/`)** *(tùy chọn)*:
   - Cung cấp REST API (`/api/topics`, `/api/lessons/{slug}`, `/api/student`, `/api/progress`, `/api/cms/*`), SQLite/PostgreSQL qua SQLAlchemy.
   - Cung cấp endpoint **AI Companion (`POST /api/ai/reply`)** và **Live TTS (`GET /api/tts`)** bảo mật key ở phía server (`backend/.env`).
4. **Tầng Dữ liệu 3 – Offline / Static Fallback (`localStorage` + `FALLBACK_TOPICS`)**:
   - Khi chạy tĩnh trên GitHub Pages không có Backend hoặc chưa kết nối Supabase, ứng dụng tự động dùng dữ liệu mẫu (`frontend/src/lib/curriculum.ts`) và lưu tiến độ vào `localStorage`.

---

## 3. Công nghệ sử dụng *(Đã cập nhật)*

### Frontend (`frontend/`)
- **Framework**: Next.js `16.5.0` (App Router, `output: "export"` cho GitHub Pages)
- **UI & Design System**: React `19.3.1`, TypeScript `5`, **Bootstrap 5** (12-column responsive grid `container-fluid`, `row`, `col-*`), **Design System Tokens** (`frontend/src/styles/design-system.css` với CSS variables cho màu sắc, typography `clamp()`, bo góc, elevation, `.ds-zone-card`, `.ds-lesson-card`, `.ds-option-card`), Tailwind CSS `4.3.3`, Framer Motion `14.14.0`, Lucide React
- **Tương tác Game & Đa phương tiện** *(Mới – ưu tiên thuần React + Framer Motion + Pointer/Canvas API)*:
  - **Drag & Drop / Touch Gestures**: Thuần **React Pointer Events (`onPointerDown/Move/Up`) + Framer Motion** (không phụ thuộc thư viện nặng, hỗ trợ mượt cả chuột và cảm ứng đa thiết bị). *(Chỉ cân nhắc bổ sung `@dnd-kit/core` nếu phát sinh kéo-thả danh sách phức tạp).*
  - **Drawing / Tracing**: **HTML5 Canvas 2D API** thuần kết hợp SVG path template để kiểm tra độ chính xác nét tô chữ/hình học.
  - **Karaoke / Timed Lyrics Sync**: **HTMLAudioElement / Web Audio API `currentTime` + `requestAnimationFrame`** đồng bộ JSON timestamp từng từ/âm tiết.
  - **Game Physics phức tạp (tùy chọn giai đoạn sau)**: Có thể tích hợp **Phaser** cục bộ cho các game arcade/vật lý chuyên sâu mà không ảnh hưởng các màn hình React hiện có.
- **Database & Auth SDK**: `@supabase/supabase-js`
- **AI SDK**: `@google/genai` (Google Gemini API)
- **PWA**: `frontend/public/manifest.json` (`display: "fullscreen"`, `orientation: "landscape"`)

### Backend (`backend/`)
- **Framework**: Python `3.11+`, FastAPI, Uvicorn, SQLAlchemy, Pydantic
- **TTS Engines**:
  - **VieNeu-TTS** (`vieneu` + `onnxruntime` + `eSpeak NG` — `https://github.com/pnnbao97/VieNeu-TTS`)
  - **gTTS** (fallback)

---

## 4. Cấu trúc thư mục & Module chính *(Đã cập nhật)*

### 4.1. Cấu trúc tổng thể & Đề xuất mở rộng Game Engine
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
    │   ├── audio/                     # Kho file âm thanh VieNeu-TTS (.wav) pre-generated
    │   └── manifest.json              # PWA manifest (landscape fullscreen)
    └── src/
        ├── app/
        │   ├── layout.tsx             # Font Nunito, Bootstrap 5, Design System, ViewportStage
        │   └── page.tsx               # Trang chủ (5 khu vườn), Bản đồ bài học, Header
        ├── styles/
        │   └── design-system.css      # Fit-to-Screen Layout Engine & Responsive Design Tokens
        ├── engine/                    # [MỚI] Tầng Game Engine dùng chung
        │   ├── GameRegistry.ts        # Đăng ký mini-game theo game_id, category, age_group
        │   ├── GameLoader.tsx         # Nạp động component game phù hợp theo activity_type
        │   ├── GameManager.tsx        # Quản lý vòng đời (Intro -> Play -> Feedback -> Reward)
        │   ├── LevelManager.ts        # Điều phối nhiều cấp độ (levels) & độ khó thích ứng
        │   ├── InteractionManager.ts  # Chuẩn hóa sự kiện Tap, Hold, Swipe, Pointer
        │   ├── DragDropManager.tsx    # Engine kéo-thả vùng kéo/vùng thả phản hồi trực quan
        │   ├── CanvasTracingEngine.tsx# Engine vẽ/tô theo nét mẫu & nối điểm
        │   ├── LyricsSyncManager.ts   # Engine đồng bộ Karaoke / Timed Lyrics theo audio/video
        │   ├── PhonicsEngine.ts       # Bộ xử lý âm – chữ – ghép vần – thanh điệu tiếng Việt
        │   └── HintFeedbackManager.ts # Gợi ý nhẹ nhàng khi sai/chậm & phản hồi tích cực
        ├── games/                     # [MỚI] Các mini-game đăng ký vào GameRegistry
        │   ├── ChoiceGame.tsx         # find_letter, find_object, listen_choose
        │   ├── BubbleCatchGame.tsx    # bubble_pop / catch_item
        │   ├── DragMatchGame.tsx      # drag_drop, shadow_match, word_build, count_match
        │   ├── TracingGame.tsx        # letter_trace, connect_dots
        │   ├── SortingGame.tsx        # color_sort, habitat_sort, pattern_sequence
        │   ├── PuzzleGame.tsx         # jigsaw_puzzle, spot_difference
        │   └── KaraokeStoryGame.tsx   # karaoke_lyrics, interactive_story
        ├── components/
        │   ├── ViewportStage.tsx      # Khung 16:9 Fit-to-Screen, FullscreenToggle, nhắc xoay ngang
        │   ├── GameEngine.tsx         # Wrapper tương thích ngược kết nối GameManager
        │   ├── Mascot.tsx             # Nhân vật Thỏ Mây SVG (mở rộng: greeting, talking, helping)
        │   ├── RewardScreen.tsx       # Màn hình chúc mừng, sao thưởng, sticker, huy hiệu & confetti
        │   └── ParentModal.tsx        # Cổng phụ huynh, Báo cáo kỹ năng, Cài đặt AI, Supabase CMS
        └── lib/
            ├── api.ts                 # Tầng dữ liệu thống nhất (Supabase -> FastAPI -> localStorage)
            ├── supabase.ts            # Khởi tạo Supabase client từ env
            ├── aiCompanion.ts         # Google Gemini API + Ngân hàng phản hồi ngẫu nhiên thông minh
            ├── audioEngine.ts         # Phát audio manifest -> /api/tts -> Web Speech API + SFX
            ├── audioManifest.json     # Ánh xạ 82+ câu thoại -> đường dẫn file VieNeu-TTS (.wav)
            ├── curriculum.ts          # Dữ liệu chủ đề & bài học mẫu tiếng Việt
            └── types.ts               # Định nghĩa kiểu TypeScript toàn hệ thống
```

### 4.2. Danh sách `activity_type` hỗ trợ *(Mới)*
- **Hiện có**: `find_letter`, `find_object`, `listen_choose`, `bubble_pop`.
- **Mở rộng trong Game Engine**:
  - *Phonics & Ngôn ngữ*: `phonics_blend` (ghép âm đầu + vần + thanh điệu), `tone_match` (nhận diện dấu thanh), `word_build` (kéo chữ ghép từ), `karaoke_lyrics` (hát/đọc theo chữ chạy), `interactive_story` (kể chuyện theo cảnh).
  - *Quan sát & Logic*: `shadow_match` (ghép bóng), `spot_difference` (tìm điểm khác nhau), `jigsaw_puzzle` (ghép hình), `color_sort` / `habitat_sort` (phân loại).
  - *Vận động & Sáng tạo*: `drag_drop` (kéo thả vào giỏ/vị trí), `letter_trace` (tô nét chữ), `connect_dots` (nối điểm tạo hình), `free_draw` (vẽ/tô màu).
  - *Toán học*: `count_match` (đếm & ghép số), `pattern_sequence` (hoàn thành quy luật), `visual_math` (cộng/trừ trực quan).

---

## 5. Hệ thống Giọng đọc (Audio) & Trợ lý AI *(Đã cập nhật)*

### 5.1. Luồng phát âm thanh (`audioEngine.ts` + `LyricsSyncManager.ts`)
1. **Ưu tiên 1 – Audio dựng sẵn (`audioManifest.json`)**: Đã tích hợp **82 file giọng đọc tiếng Việt VieNeu-TTS (`.wav`)** trong `frontend/public/audio/` (phát ngay, không độ trễ).
2. **Ưu tiên 2 – Backend Live TTS (`GET /api/tts`)**: Nếu cấu hình `NEXT_PUBLIC_API_URL`, gọi FastAPI dùng `VieNeu-TTS` (fallback `gTTS`) để đọc các câu hỏi mới tạo từ CMS.
3. **Ưu tiên 3 – Web Speech API (`vi-VN`)**: Fallback tự động trên trình duyệt khi chạy tĩnh không có file audio khớp.
4. **Hiệu ứng âm thanh (Web Audio API)**: Tự tổng hợp tiếng chạm (`playTap`), đúng (`playCorrect`), khích lệ (`playEncourage`), và chúc mừng (`playCelebrate`).
5. **Đồng bộ Karaoke / Timed Lyrics (`LyricsSyncManager.ts`)** *(Mới)*:
   - Đọc danh sách segment `{ startMs, endMs, text, words?: [{ startMs, endMs, word }] }`.
   - Bám sát `audio.currentTime * 1000` (hoặc video player) qua `requestAnimationFrame` để highlight từng chữ/âm tiết theo đúng nhịp đọc/hát, hỗ trợ tua lại câu và phát chậm cho nhóm 3–4 tuổi.

### 5.2. Trợ lý AI Thỏ Mây (`aiCompanion.ts` & `/api/ai/reply`)
- Hỗ trợ chế độ: `greet`, `playful_chat`, `praise`, `encourage`, `story_hint`.
- Kết hợp **Google Gemini API (`gemini-2.5-flash`)** hoặc **OpenAI-compatible API** (qua `backend/.env`) với **ngân hàng câu tương tác ngẫu nhiên thông minh** (hoạt động cả khi offline) để tạo lời thoại ngắn gọn, vui vẻ và đọc thành tiếng ngay.

---

## 6. Hệ thống CMS & Cơ sở dữ liệu Supabase *(Đã cập nhật)*

### 6.1. Các bảng dữ liệu hiện có (`supabase/schema.sql`)
- `topics`: Chủ đề khám phá (`slug`, `title`, `subtitle`, `icon`, `color_theme`, `sort_order`).
- `lessons`: Bài học thuộc chủ đề (`topic_id`, `slug`, `title`, `badge_label`, `icon_emoji`, `age_group_code`, `status`).
- `questions`: Câu hỏi/hoạt động (`lesson_id`, `activity_type`, `prompt_text`, `prompt_audio_text`, `options` JSONB, `correct_option_id`, `praise_text`, `encourage_text`, `status`).
- `student_profiles`, `lesson_progress`, `parent_settings`: Gắn với `auth.users(id)`.

### 6.2. Schema đề xuất mở rộng cho Game Engine, Phonics & Karaoke *(Mới)*
- **`game_levels`**: Quản lý nhiều cấp độ trong mỗi bài/trò chơi (`lesson_id`, `level_number`, `title`, `age_group_code`, `interaction_config` JSONB, `completion_rules` JSONB, `difficulty`).
- **`skills` & `skill_progress`**: Theo dõi năng lực theo kỹ năng thay vì chỉ đánh dấu xong bài (`skill_code`: `phonics_vowel`, `phonics_tone`, `counting`, `fine_motor`, `observation`; `mastery_score`, `practice_count`, `last_practiced_at`).
- **`timed_lyrics`**: Lưu dữ liệu lời bài hát / truyện đọc theo mốc thời gian (`lesson_id`, `audio_url`, `video_url`, `segments` JSONB chứa `startMs`, `endMs`, `text`, `wordTimings`).
- **Trường Phonics mở rộng trong `questions` / `phonics_units`** *(Mới)*: `phoneme` (âm vị, VD: `/a/`), `grapheme` (con chữ, VD: `a`, `ng`), `onset` (âm đầu), `rime` (vần), `tone_mark` (thanh điệu: `ngang`, `huyền`, `sắc`, `hỏi`, `ngã`, `nặng`), `example_word` & `stroke_svg_path` (nét mẫu tập tô).

### 6.3. Chức năng CMS (`ParentModal.tsx` -> Tab CMS Nội dung)
- Đăng nhập quản trị bằng **Supabase Auth** (Email/Password).
- **Đồng bộ dữ liệu mẫu lên Supabase** bằng 1 nút bấm.
- Thêm Chủ đề mới, thêm Câu hỏi mới, bật/tắt trạng thái `Published` / `Draft`, xóa câu hỏi, nghe thử giọng đọc trực tiếp. *(Định hướng mở rộng CMS: trình soạn thảo Cấp độ, Phonics & Timed Lyrics).*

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

## 8. Thiết kế Giao diện 16:9 & Fit-to-Screen Layout Engine *(Đã cập nhật)*
- **Nguyên tắc tuyệt đối – Landscape + Fit-to-Screen + Zero Page Scroll**:
  - Sử dụng CSS Grid 2–3 vùng (`grid-template-rows: auto minmax(0, 1fr) auto`) với `100dvh` (fallback `100vh`), `min-height: 0; min-width: 0`, hỗ trợ `viewport-fit=cover` và `env(safe-area-inset-*)`.
  - Đã kiểm thử tự động qua **Playwright** đạt **12/12 viewport Landscape PASS** (`640×360` đến `1920×1080`) với `horizontalOverflow = false`, `verticalOverflow = false`, `clippedCards = 0`.
- **Tối ưu theo loại màn hình & game phức tạp** *(Mới)*:
  - **Mobile Portrait**: Lớp hướng dẫn xoay ngang toàn màn hình (`z-[100]`) với minh họa điện thoại xoay ngang và thông báo *"Hãy xoay ngang màn hình để bắt đầu học cùng Thỏ Mây nhé!"*, tự ẩn khi chuyển sang Landscape.
  - **Bản đồ thế giới & Màn hình giới thiệu nhiệm vụ**: Sử dụng bố cục thẻ ngang/lưới co giãn theo chiều cao (`Landscape Compact`, `Landscape Standard`, `Landscape Large`), hiển thị rõ mục tiêu và nút **Bắt đầu** ngay trong 1 viewport.
  - **Khu vực Gameplay rộng (theo cơ chế)**:
    - *Chọn đáp án / Nghe âm thanh*: Bố cục 2 cột Landscape (Cột trái: Thỏ Mây + Câu hỏi/Audio; Cột phải: Các phương án).
    - *Kéo-thả / Ghép hình / Tô nét*: Vùng nhiệm vụ thu gọn lên thanh trên, dành **75–80% diện tích trung tâm** cho bàn chơi/canvas tương tác để trẻ thao tác ngón tay chính xác.
    - *Karaoke / Kể chuyện*: Chia thành từng cảnh/khổ ngắn vừa 1 màn hình, chữ nổi bật theo nhịp đọc, có nút Chuyển cảnh / Nghe lại ở thanh điều khiển dưới.
  - **Khu vực Phần thưởng & Bộ sưu tập**: Popup/màn hình kết quả gọn trong `92dvh`, hiển thị sao, sticker, huy hiệu và 2 nút lớn (**Về nhà** / **Chơi tiếp**).

---

## 9. Trạng thái hiện tại & Hướng phát triển tiếp theo *(Đã cập nhật)*
- **Đã hoàn thiện**:
  - **Fit-to-Screen Layout Engine** (Bootstrap 5 + Design System Tokens, 12/12 viewport Playwright PASS không cuộn trang), lớp nhắc xoay ngang Mobile Portrait.
  - **Giọng đọc AI VieNeu-TTS**: Đã sinh và tích hợp **82/82 file `.wav`** tiếng Việt tự nhiên vào `frontend/public/audio/` + `audioManifest.json`, kết hợp Web Audio SFX.
  - **Trợ lý AI Thỏ Mây**: Tích hợp Google Gemini API (`@google/genai`), OpenAI-compatible (`/api/ai/reply`) và ngân hàng phản hồi ngẫu nhiên thông minh.
  - **Supabase Cloud & CMS**: Schema PostgreSQL + RLS hoàn chỉnh (`supabase/schema.sql`), đăng nhập Admin, đồng bộ dữ liệu mẫu và CRUD câu hỏi/chủ đề.
- **Đang chờ cấu hình từ người vận hành**:
  - Chạy `supabase/schema.sql` trên Supabase Dashboard & thêm 2 Secrets (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) vào GitHub Actions để kích hoạt CMS cloud trên bản deploy.
- **Lộ trình mở rộng theo giai đoạn** *(Mới)*:
  - **Giai đoạn 1 – Shared Game Engine & 8–10 Game đa cơ chế**:
    - Xây dựng `GameRegistry`, `GameLoader`, `GameManager`, `DragDropManager`, `CanvasTracingEngine`, `PhonicsEngine` và `LyricsSyncManager`.
    - Triển khai 8–10 mini-game hoàn chỉnh: Ghép bóng (Drag & Drop), Tô chữ cái (Canvas Tracing), Nối điểm tạo hình, Đếm & kéo số lượng, Ghép vần & Thanh điệu Phonics, Phân loại màu sắc/con vật, Ghép hình Puzzle, và Hát/Đọc Karaoke Timed Lyrics.
  - **Giai đoạn 2 – Mở rộng Thế giới, Cấp độ & Nội dung 3–7 tuổi**:
    - Bổ sung hệ thống **Bản đồ thế giới** với nhiều cấp độ (`game_levels`), màn hình giới thiệu nhiệm vụ từng chặng, kho bài học Phonics 29 chữ cái + 6 thanh điệu + vần ghép cho nhóm **6–7 tuổi**, cùng công cụ tạo Lyrics/Levels trong CMS.
  - **Giai đoạn 3 – Skill Tracking, Phần thưởng Sáng tạo & Adaptive Difficulty**:
    - Theo dõi tiến độ theo từng kỹ năng (`skill_progress`) trong Báo cáo Phụ huynh, mở rộng Bộ sưu tập Sticker / Trang trí nhân vật Thỏ Mây / Khu vườn riêng của bé, và tự động điều chỉnh độ khó (`LevelManager`) theo tốc độ & độ chính xác của từng trẻ.
