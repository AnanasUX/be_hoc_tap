import { GoogleGenAI } from "@google/genai";

export type CompanionMode = "greet" | "playful_chat" | "praise" | "encourage" | "story_hint";

export interface CompanionRequest {
  mode: CompanionMode;
  studentName?: string;
  ageGroup?: string;
  contextText?: string;
  preferRandom?: boolean;
}

const GEMINI_KEY_STORAGE = "bvh_gemini_api_key";
const ENV_GEMINI_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

export function getSavedGeminiKey(): string {
  if (typeof window !== "undefined") {
    const localKey = localStorage.getItem(GEMINI_KEY_STORAGE);
    if (localKey && localKey.trim()) return localKey.trim();
  }
  return ENV_GEMINI_KEY;
}

export function saveGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

export function hasGeminiKey(): boolean {
  return Boolean(getSavedGeminiKey());
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function getRandomCompanionReply(req: CompanionRequest): string {
  const name = req.studentName?.trim() || "Bé Yêu";

  switch (req.mode) {
    case "greet":
      return pickRandom([
        `Chào ${name}! Hôm nay mình cùng khám phá tiếng Việt nhé!`,
        `Ú òa! ${name} đến rồi! Thỏ Mây chờ bé mãi đấy!`,
        `Xin chào ${name} đáng yêu! Hôm nay chúng mình chơi trò gì nhỉ?`,
        `Chào buổi vui vẻ nha ${name}! Cùng Thỏ Mây hái thật nhiều sao nào!`,
        `Yay! ${name} đã sẵn sàng phiêu lưu trong khu vườn chữ cái chưa?`,
      ]);

    case "playful_chat":
      return pickRandom([
        `${name} ơi, đố bé con gì kêu meo meo thích bắt chuột nào?`,
        `Thỏ Mây thích ăn củ cà rốt giòn tan lắm! Còn ${name} thích ăn trái cây gì?`,
        `Hôm nay tai Thỏ Mây vểnh lên nghe ${name} đọc chữ thật to nhé!`,
        `${name} thử vỗ tay 3 cái xem Thỏ Mây có nhảy lên vì vui không nào!`,
        `Bí mật nhé: mỗi lần ${name} chạm đúng chữ, một ngôi sao lại sáng lấp lánh đấy!`,
        `Đố ${name} nha: Quả gì màu đỏ, nhỏ xinh và ăn rất ngọt?`,
        `Thỏ Mây gửi cho ${name} một cái ôm thật ấm áp để học thật vui nha!`,
      ]);

    case "praise":
      return pickRandom([
        `Giỏi quá đi mất ${name} ơi! Đúng rồi!`,
        `Hoan hô! ${name} thông minh quá!`,
        `Ting ting! Thêm một ngôi sao lấp lánh cho ${name} nè!`,
        `Tuyệt vời ông mặt trời! Thỏ Mây vỗ tay khen ${name} nhé!`,
        `Chính xác luôn! ${name} làm Thỏ Mây bất ngờ quá!`,
      ]);

    case "encourage":
      return pickRandom([
        `Gần đúng rồi nè ${name}! Mình nhìn kỹ lại một chút nhé!`,
        `Không sao đâu! Thỏ Mây tin ${name} sẽ tìm ra ngay thôi!`,
        `Chậm lại một nhịp nhé, ${name} thử chạm vào đáp án khác xem sao!`,
        `Suýt nữa thì trúng rồi! Cố lên ${name} ơi!`,
      ]);

    case "story_hint":
      return pickRandom([
        `Gợi ý nhỏ cho ${name} nè: mình lắng nghe thật kỹ tiếng đọc nhé!`,
        `Thỏ Mây mách nhỏ: ${name} hãy nhìn kỹ màu sắc và hình dáng nha!`,
        `${name} bấm nút loa để nghe lại một lần nữa cùng Thỏ Mây nhé!`,
      ]);
  }
}

function buildSystemPrompt(req: CompanionRequest): string {
  const name = req.studentName?.trim() || "Bé";
  const age = req.ageGroup || "3-6";
  const context = req.contextText ? `Bối cảnh hiện tại: ${req.contextText}.` : "";

  const taskMap: Record<CompanionMode, string> = {
    greet: `Hãy chào ${name} thật vui vẻ, ấm áp và rủ bé cùng chơi học tiếng Việt.`,
    playful_chat: `Hãy nói một câu tương tác vui nhộn, hoặc đố vui 1 câu cực kỳ đơn giản về con vật, trái cây, chữ cái cho ${name}.`,
    praise: `Hãy khen ngợi ${name} thật hào hứng vì bé vừa trả lời đúng.`,
    encourage: `Hãy động viên ${name} nhẹ nhàng, không chê bai, khích lệ bé thử lại.`,
    story_hint: `Hãy đưa ra một gợi ý ngắn gọn, dễ hiểu để giúp ${name} tự tìm ra đáp án.`,
  };

  return (
    `Bạn là Thỏ Mây, nhân vật bạn đồng hành dễ thương trong ứng dụng giáo dục trẻ mầm non (${age} tuổi). ` +
    `Hãy trả lời bằng tiếng Việt tự nhiên, trong sáng, xưng "Thỏ Mây" và gọi bé là "${name}". ` +
    `Chỉ trả lời đúng 1 đến 2 câu thật ngắn gọn (tối đa 25 từ) để giọng đọc đọc lên cho bé nghe, không dùng ký tự đặc biệt hay emoji phức tạp. ` +
    `${context} ${taskMap[req.mode]}`
  );
}

/**
 * Generate a playful Vietnamese response via Google Gemini API (if configured)
 * or smart randomized phrase bank, ready to be spoken aloud by AudioEngine.
 */
export async function generateCompanionReply(
  req: CompanionRequest
): Promise<{ text: string; source: "gemini" | "backend-ai" | "random" }> {
  if (req.preferRandom) {
    return { text: getRandomCompanionReply(req), source: "random" };
  }

  // 1. Try local/self-hosted FastAPI AI endpoint first if configured (keeps API key on server)
  if (API_URL && typeof window !== "undefined") {
    try {
      const res = await fetch(`${API_URL}/ai/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      if (res.ok) {
        const data = (await res.json()) as { text?: string };
        if (data.text?.trim()) {
          return { text: data.text.trim(), source: "backend-ai" };
        }
      }
    } catch {
      // Fall through to client Gemini or random
    }
  }

  // 2. Try Google Gemini API via @google/genai if user configured an API key
  const apiKey = getSavedGeminiKey();
  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: buildSystemPrompt(req),
      });
      const text = response.text?.trim();
      if (text) {
        return { text, source: "gemini" };
      }
    } catch {
      // Fallback to random bank seamlessly
    }
  }

  // 3. Smart randomized playful Vietnamese fallback
  return { text: getRandomCompanionReply(req), source: "random" };
}
