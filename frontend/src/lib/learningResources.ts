export interface LearningResourceItem {
  id: string;
  title: string;
  category: "math" | "iq" | "vietnamese" | "skills";
  ageRange: string;
  url: string;
}

export const LEARNING_RESOURCES: LearningResourceItem[] = [
  // Toán học & Tư duy
  {
    id: "math-add-sub-1",
    title: "Các bài toán cộng trừ cho bé mầm non",
    category: "math",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/12wQUN2FhnuVcZF88SKvszwzoHhAOXEr8",
  },
  {
    id: "math-prev-next",
    title: "Bài toán tìm số liền trước và số liền sau",
    category: "math",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/1z_inuhLwC6V7imUld9I3I7aP0c3DAblF",
  },
  {
    id: "math-add-sub-2",
    title: "Tổng hợp bài tập cộng trừ cơ bản",
    category: "math",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/10SE19aeEWLmJndgWHYCQvNNnroUsEVj1",
  },
  {
    id: "math-clock",
    title: "Tổng hợp toán xem giờ cho bé",
    category: "math",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/1gwGhI_ZwKG0gPiIpjBprsEMkiVLlUfyz",
  },
  {
    id: "math-count-100",
    title: "Bé vui học toán đếm và viết số tập 1 (100 trang)",
    category: "math",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/file/d/1Yc5MqRkCZ9kBaROULmS3EWwrnp8WsLVi/view",
  },
  {
    id: "math-split-merge",
    title: "Tổng hợp toán tách gộp số cho bé",
    category: "math",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/1G0gKV9k5sn5NIL26NjwwItSEcqy38M34",
  },
  {
    id: "math-counting",
    title: "Tổng hợp bài toán tập đếm mầm non",
    category: "math",
    ageRange: "3–5 tuổi",
    url: "https://drive.google.com/drive/folders/1pj6wyTUUeU2d33Yij3yX908qp66fcTG1",
  },
  {
    id: "math-thinking-mix",
    title: "Toán tư duy, cộng trừ, đếm và viết số",
    category: "math",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/1KswUkAWv1vH1IOuykNzfh5gvSNt6hyvw",
  },
  {
    id: "math-auto-gen",
    title: "File tự động tạo phép toán cộng trừ",
    category: "math",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/14MvMFaCwmVGPFRuiajN720Y8mkGIx5L9",
  },

  // IQ & Trò chơi tư duy
  {
    id: "iq-60-test",
    title: "60 câu đố tư duy cho bé 4–5 tuổi (IQ Test)",
    category: "iq",
    ageRange: "4–5 tuổi",
    url: "https://drive.google.com/drive/folders/1KkK_onLV44Zq2hy2ZyjjXoRwve0LixBf",
  },
  {
    id: "iq-365-days",
    title: "365 Ngày phát triển IQ – Câu đố lý thú",
    category: "iq",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/file/d/1zzoZGyJ_Oq3FRiZRSMohpqVcMP7n1fI3/view",
  },
  {
    id: "iq-find-shape",
    title: "Trò chơi tìm hình cho bé mầm non",
    category: "iq",
    ageRange: "3–5 tuổi",
    url: "https://drive.google.com/drive/folders/1pPRMcJRVMnFJCF4NhpAIiu6hFa58LkJH",
  },
  {
    id: "iq-logic-games",
    title: "Các trò chơi tư duy logic cho bé",
    category: "iq",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/1zGvTh35YXdnl9G-6mdUuo7X5ncx6x_dO",
  },
  {
    id: "iq-brain-riddles",
    title: "Câu đố tư duy kích thích não bộ",
    category: "iq",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/19uTk6XiNp_J1MFSuX9lGZP0CT0nyCNrd",
  },

  // Tiếng Việt & Luyện chữ
  {
    id: "vn-letters",
    title: "Giai đoạn 1: Nhận biết chữ cái tiếng Việt",
    category: "vietnamese",
    ageRange: "3–5 tuổi",
    url: "https://drive.google.com/drive/folders/1DqI4MOVfiGPU8zU5IC9J_KjouD4tRxIm",
  },
  {
    id: "vn-wheel",
    title: "Vòng xoay chữ cái kỳ diệu",
    category: "vietnamese",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/file/d/1RPlhjr1gg5UX0mbo3CkcQ-smi2PoI2BP/view",
  },
  {
    id: "vn-flashcards",
    title: "Bộ Flashcard chữ cái sắc màu",
    category: "vietnamese",
    ageRange: "3–5 tuổi",
    url: "https://drive.google.com/file/d/1BpR5g7NAJlL911ymuW2XY1xc4Rh83mxe/view",
  },
  {
    id: "vn-letter-hunt",
    title: "Trò chơi săn tìm chữ cái",
    category: "vietnamese",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/file/d/1xb3hkAwSup1KS-D-Voy0IniwQP62F2gI/view",
  },
  {
    id: "vn-vowels-color",
    title: "Tô màu nguyên âm vui nhộn",
    category: "vietnamese",
    ageRange: "3–5 tuổi",
    url: "https://drive.google.com/file/d/1ui7Zu5ad1hmOAhOzYfOdjMteiIm3sNqz/view",
  },
  {
    id: "vn-theme-cards",
    title: "Thẻ học liệu theo chủ đề",
    category: "vietnamese",
    ageRange: "3–6 tuổi",
    url: "https://drive.google.com/file/d/1gPW0c7jTy7OgYgjWQpHCgUM3TF4-uPF2/view",
  },
  {
    id: "vn-spelling-1",
    title: "Giai đoạn 2: Tập đọc, đánh vần tiếng Việt",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/1-fHcgRTRAZSh769D3WV1iVu-OwMWxv5i",
  },
  {
    id: "vn-spelling-board",
    title: "Bảng đánh vần vạn năng",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/file/d/1F9sy5vj7UkxoSi8_CwLPI6vTafFxMrdQ/view",
  },
  {
    id: "vn-simple-words",
    title: "Tập đánh vần từ đơn giản",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/1rkcqKGG4gxH-EeYKumcTmkj05sLLLb0c",
  },
  {
    id: "vn-daily-reading",
    title: "Phiếu luyện đọc mỗi ngày",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/file/d/1U-EvFYbRAASQkWZawfZMFlhFPgwFwlFz/view",
  },
  {
    id: "vn-word-connect",
    title: "Bài tập nối từ thông minh",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/file/d/139kos8XnxiR4wUEG86uRxd46jFAI1QlZ/view",
  },
  {
    id: "vn-reading-book",
    title: "Sách luyện đọc tổng hợp",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/file/d/1hYJLFUljyCwdYggLGrPnon95QPOOJG8F/view",
  },
  {
    id: "vn-handwriting",
    title: "Giai đoạn 3: Vở luyện chữ (File in)",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/drive/folders/1BP-VwvzG7r5UyPNu4w8dh0nsIQJeHFxT",
  },
  {
    id: "vn-dictation",
    title: "Bài tập chính tả cơ bản",
    category: "vietnamese",
    ageRange: "5–6 tuổi",
    url: "https://drive.google.com/file/d/1oWQsgvqiZmybn81pYpL1OAAlpt0j_j3i/view",
  },

  // Truyện, Thơ & Kỹ năng sống
  {
    id: "skills-audio-stories",
    title: "Audio kể chuyện Tiếng Việt",
    category: "skills",
    ageRange: "3–6 tuổi",
    url: "https://drive.google.com/drive/folders/1Zcz0EmlsziNA2_XET9RK54rvtTatBxCR",
  },
  {
    id: "skills-poems",
    title: "Thơ hay cho bé tập đọc",
    category: "skills",
    ageRange: "3–6 tuổi",
    url: "https://drive.google.com/file/d/1fw8KmJ51fR9f6TJQ7QSNAyVCrVi43bSH/view",
  },
  {
    id: "skills-life",
    title: "Kỹ năng sống cho hành trang mới",
    category: "skills",
    ageRange: "4–6 tuổi",
    url: "https://drive.google.com/drive/folders/1-sx6fsddbTwe0qORdvNT4vQ5vcu1rz8B",
  },
];

export const WORLD_RESOURCE_MAP: Record<string, string[]> = {
  "vuon-chu-cai": ["vn-letters", "vn-wheel", "vn-flashcards", "vn-letter-hunt", "vn-vowels-color"],
  "the-gioi-con-vat": ["vn-theme-cards", "iq-find-shape", "skills-audio-stories"],
  "khu-vuon-tu-ngu": ["vn-theme-cards", "vn-word-connect", "vn-simple-words", "vn-daily-reading"],
  "ngoi-nha-dau-thanh": ["vn-spelling-1", "vn-spelling-board", "vn-reading-book", "vn-dictation", "vn-handwriting"],
  "goc-ke-chuyen": ["skills-audio-stories", "skills-poems", "skills-life"],
  "dao-toan-hoc": [
    "math-counting",
    "math-count-100",
    "math-add-sub-1",
    "math-add-sub-2",
    "math-prev-next",
    "math-split-merge",
    "math-clock",
    "math-thinking-mix",
    "math-auto-gen",
  ],
  "xuong-kham-pha": ["iq-60-test", "iq-365-days", "iq-find-shape", "iq-logic-games", "iq-brain-riddles"],
};

export function getResourcesForWorld(worldSlug: string): LearningResourceItem[] {
  const ids = WORLD_RESOURCE_MAP[worldSlug];
  if (!ids || ids.length === 0) {
    return LEARNING_RESOURCES.slice(0, 4);
  }
  const byId = new Map(LEARNING_RESOURCES.map((item) => [item.id, item]));
  return ids.map((id) => byId.get(id)).filter((x): x is LearningResourceItem => Boolean(x));
}
