import argparse
import hashlib
import json
import os
from typing import Optional

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "frontend", "public", "audio")
)
MANIFEST_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "frontend", "src", "lib", "audioManifest.json")
)

PHRASES = [
    # Greetings & UI
    "Âm thanh đã bật rồi!",
    "Chào Bé Bông! Hôm nay mình cùng khám phá tiếng Việt nhé!",
    "Chào Bé Yêu! Hôm nay mình cùng khám phá tiếng Việt nhé!",
    # Topics
    "Vườn chữ cái! Khám phá 29 chữ cái tiếng Việt",
    "Thế giới con vật! Nghe tiếng kêu và gọi tên bạn nhỏ",
    "Khu vườn từ ngữ! Trái cây, đồ chơi và thế giới quanh bé",
    "Ngôi nhà dấu thanh! Làm quen sắc, huyền, hỏi, ngã, nặng",
    "Góc kể chuyện! Nghe truyện tranh tương tác cùng Thỏ Mây",
    # Lesson 1: Khu chữ A
    "Con ơi! Hãy chạm vào chữ A nhé!",
    "Chữ A",
    "Chữ B",
    "Chữ O",
    "Chữ C",
    "Chữ E",
    "Giỏi quá! Đúng là chữ A rồi!",
    "Không sao đâu! Mình thử tìm lại chữ A nhé!",
    "Đâu là quả táo đỏ ngon lành nhỉ?",
    "Quả táo",
    "Quả chuối",
    "Con cá",
    "Tuyệt vời! Quả táo đỏ mọng đây rồi!",
    "Ồ chưa phải quả táo rồi! Bé chọn lại nhé!",
    "Bong bóng bay lên rồi! Con hãy chạm vào bong bóng có chữ A nhé!",
    "Bùm! Con bắt đúng bong bóng chữ A rồi!",
    "Suýt nữa thì trúng rồi! Thử lại nào bé ơi!",
    "Wow! Con đã khám phá xong Khu chữ A rồi! Giỏi quá!",
    # Lesson 2: Khu chữ Ă
    "Con ơi! Hãy tìm chữ Ă có chiếc mũ trăng khuyết nhỏ xinh nào!",
    "Chữ Ă",
    "Chữ Â",
    "Chính xác rồi! Chữ Ă có trăng khuyết ở trên đầu!",
    "Chú ý chiếc mũ trăng khuyết nha! Mình thử lại nhé!",
    "Nghe thật kỹ nhé: Mặt trăng! Con hãy chọn hình mặt trăng nào!",
    "Mặt trăng",
    "Mặt trời",
    "Con làm tốt lắm! Mặt trăng tỏa sáng lung linh!",
    "Không sao đâu! Nghe lại và chọn hình mặt trăng nhé!",
    "Wow! Con đã khám phá xong Khu chữ Ă rồi! Giỏi quá!",
    # Lesson 3: Khu chữ Â
    "Con hãy tìm chữ Â đội chiếc nón xinh xắn nhé!",
    "Giỏi quá! Chữ Â đội nón đây rồi!",
    "Gần đúng rồi! Chữ Â có chiếc nón hình tam giác nha!",
    "Wow! Con đã khám phá xong Khu chữ Â rồi! Giỏi quá!",
    # Lesson 4: Khu chữ B
    "Chữ D",
    "Tuyệt vời! Đúng là chữ B rồi!",
    "Không sao đâu! Mình thử tìm lại chữ B nhé!",
    "Đâu là quả bóng tròn lăn trên sân nhỉ?",
    "Quả bóng",
    "Gấu bông",
    "Ô tô",
    "Hoan hô! Quả bóng tròn đây rồi!",
    "Chưa phải quả bóng rồi! Bé chọn lại nhé!",
    "Wow! Con đã khám phá xong Khu chữ B rồi! Giỏi quá!",
    # Lesson 6: Thế giới con vật
    "Gâu gâu! Bạn Chó con đang ở đâu nhỉ? Con hãy chạm vào bạn Chó con nhé!",
    "Con chó",
    "Con mèo",
    "Con vịt",
    "Gâu gâu! Con tìm đúng bạn Chó con rồi!",
    "Ồ đây là bạn khác rồi! Mình tìm bạn Chó con nhé!",
    "Meo meo! Bạn Mèo con ở đâu rồi nhỉ?",
    "Con ếch",
    "Meo meo! Giỏi quá đi mất!",
    "Thử lại nha bé! Bạn Mèo con kêu meo meo đó!",
    "Wow! Con đã khám phá xong Bạn nhỏ trong vườn rồi! Giỏi quá!",
    # Lesson 7: Khu vườn từ ngữ
    "Bé ơi! Hãy tìm quả dâu tây đỏ ngọt ngào nào!",
    "Quả dâu tây",
    "Quả dưa hấu",
    "Quả cam",
    "Ngon tuyệt! Đúng là quả dâu tây rồi!",
    "Không sao đâu! Quả dâu tây màu đỏ có hạt nhỏ xinh đó!",
    "Wow! Con đã khám phá xong Trái cây ngọt lành rồi! Giỏi quá!",
    # Lesson 8: Ngôi nhà dấu thanh
    "Nghe kỹ nhé: Má! Tiếng Má có dấu sắc đi lên. Con hãy chọn chữ Má nhé!",
    "Má",
    "Mà",
    "Ma",
    "Tuyệt vời! Tiếng Má có dấu sắc đi lên cao!",
    "Mình nghe lại một lần nữa rồi chọn chữ Má nha!",
    "Wow! Con đã khám phá xong Nhà của bé Ma - Má - Mà rồi! Giỏi quá!",
    # Lesson 9: Góc kể chuyện
    "Ngày xưa ở khu vườn xanh, bạn Thỏ con bụng đói meo đi tìm món ăn yêu thích. Đố bé Thỏ con đang tìm gì?",
    "Củ cà rốt",
    "Khúc xương",
    "Đúng rồi! Thỏ con thích ăn củ cà rốt giòn tan!",
    "Thỏ con thích món màu cam dài dài đó bé!",
    "Wow! Con đã khám phá xong Thỏ con tìm cà rốt rồi! Giỏi quá!",
    # AI Companion / Random Interactive Phrases (Bé Bông & Bé Yêu)
    "Ú òa! Bé Bông đến rồi! Thỏ Mây chờ bé mãi đấy!",
    "Ú òa! Bé Yêu đến rồi! Thỏ Mây chờ bé mãi đấy!",
    "Xin chào Bé Bông đáng yêu! Hôm nay chúng mình chơi trò gì nhỉ?",
    "Xin chào Bé Yêu đáng yêu! Hôm nay chúng mình chơi trò gì nhỉ?",
    "Chào buổi vui vẻ nha Bé Bông! Cùng Thỏ Mây hái thật nhiều sao nào!",
    "Chào buổi vui vẻ nha Bé Yêu! Cùng Thỏ Mây hái thật nhiều sao nào!",
    "Yay! Bé Bông đã sẵn sàng phiêu lưu trong khu vườn chữ cái chưa?",
    "Yay! Bé Yêu đã sẵn sàng phiêu lưu trong khu vườn chữ cái chưa?",
    "Bé Bông ơi, đố bé con gì kêu meo meo thích bắt chuột nào?",
    "Bé Yêu ơi, đố bé con gì kêu meo meo thích bắt chuột nào?",
    "Thỏ Mây thích ăn củ cà rốt giòn tan lắm! Còn Bé Bông thích ăn trái cây gì?",
    "Thỏ Mây thích ăn củ cà rốt giòn tan lắm! Còn Bé Yêu thích ăn trái cây gì?",
    "Hôm nay tai Thỏ Mây vểnh lên nghe Bé Bông đọc chữ thật to nhé!",
    "Hôm nay tai Thỏ Mây vểnh lên nghe Bé Yêu đọc chữ thật to nhé!",
    "Bé Bông thử vỗ tay 3 cái xem Thỏ Mây có nhảy lên vì vui không nào!",
    "Bé Yêu thử vỗ tay 3 cái xem Thỏ Mây có nhảy lên vì vui không nào!",
    "Bí mật nhé: mỗi lần Bé Bông chạm đúng chữ, một ngôi sao lại sáng lấp lánh đấy!",
    "Bí mật nhé: mỗi lần Bé Yêu chạm đúng chữ, một ngôi sao lại sáng lấp lánh đấy!",
    "Đố Bé Bông nha: Quả gì màu đỏ, nhỏ xinh và ăn rất ngọt?",
    "Đố Bé Yêu nha: Quả gì màu đỏ, nhỏ xinh và ăn rất ngọt?",
    "Thỏ Mây gửi cho Bé Bông một cái ôm thật ấm áp để học thật vui nha!",
    "Thỏ Mây gửi cho Bé Yêu một cái ôm thật ấm áp để học thật vui nha!",
    "Giỏi quá đi mất Bé Yêu ơi! Đúng rồi!",
    "Hoan hô! Bé Yêu thông minh quá!",
    "Ting ting! Thêm một ngôi sao lấp lánh cho Bé Yêu nè!",
    "Tuyệt vời ông mặt trời! Thỏ Mây vỗ tay khen Bé Yêu nhé!",
    "Chính xác luôn! Bé Yêu làm Thỏ Mây bất ngờ quá!",
    "Gần đúng rồi nè Bé Yêu! Mình nhìn kỹ lại một chút nhé!",
    "Không sao đâu! Thỏ Mây tin Bé Yêu sẽ tìm ra ngay thôi!",
    "Chậm lại một nhịp nhé, Bé Yêu thử chạm vào đáp án khác xem sao!",
    "Suýt nữa thì trúng rồi! Cố lên Bé Yêu ơi!",
    "Gợi ý nhỏ cho Bé Yêu nè: mình lắng nghe thật kỹ tiếng đọc nhé!",
    "Thỏ Mây mách nhỏ: Bé Yêu hãy nhìn kỹ màu sắc và hình dáng nha!",
    "Bé Yêu bấm nút loa để nghe lại một lần nữa cùng Thỏ Mây nhé!",
]


def text_hash(text: str) -> str:
    return hashlib.sha1(text.strip().encode("utf-8")).hexdigest()[:12]


def init_vieneu() -> Optional[object]:
    """Initialize VieNeu-TTS (https://github.com/pnnbao97/VieNeu-TTS) if available."""
    try:
        from vieneu import Vieneu  # type: ignore

        return Vieneu()
    except Exception as exc:
        print(f"[VieNeu-TTS] Không thể khởi tạo VieNeu-TTS ({exc}). Sẽ dùng gTTS dự phòng.")
        return None


def synthesize_phrase(
    phrase: str,
    filepath: str,
    engine: str = "vieneu",
    vieneu_tts: Optional[object] = None,
    voice: Optional[str] = None,
) -> str:
    """Synthesize a Vietnamese phrase using VieNeu-TTS (preferred) or gTTS fallback."""
    if engine == "vieneu" and vieneu_tts is not None:
        wav_path = os.path.splitext(filepath)[0] + ".wav"
        kwargs = {"text": phrase}
        if voice:
            kwargs["voice"] = voice
        audio = vieneu_tts.infer(**kwargs)
        vieneu_tts.save(audio, wav_path)
        return os.path.basename(wav_path)

    from gtts import gTTS

    mp3_path = os.path.splitext(filepath)[0] + ".mp3"
    tts = gTTS(text=phrase, lang="vi", slow=False)
    tts.save(mp3_path)
    return os.path.basename(mp3_path)


def generate_all(engine: str = "vieneu", voice: Optional[str] = None, force: bool = False):
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    manifest = {}
    unique_phrases = list(dict.fromkeys(PHRASES))

    vieneu_tts = init_vieneu() if engine == "vieneu" else None
    active_engine = "vieneu" if vieneu_tts is not None else "gtts"
    ext = ".wav" if active_engine == "vieneu" else ".mp3"
    print(f"Using TTS engine: {active_engine}" + (f" (voice={voice})" if voice else ""))

    for idx, phrase in enumerate(unique_phrases, 1):
        clean = phrase.strip()
        h = text_hash(clean)
        filename = f"{h}{ext}"
        filepath = os.path.join(OUTPUT_DIR, filename)

        # Keep existing mp3 if not forcing and wav doesn't exist
        fallback_mp3 = os.path.join(OUTPUT_DIR, f"{h}.mp3")
        if not force and os.path.exists(filepath) and os.path.getsize(filepath) > 0:
            manifest[clean] = f"/audio/{filename}"
            continue
        if not force and active_engine == "gtts" and os.path.exists(fallback_mp3) and os.path.getsize(fallback_mp3) > 0:
            manifest[clean] = f"/audio/{h}.mp3"
            continue

        generated_name = synthesize_phrase(
            clean, filepath, engine=active_engine, vieneu_tts=vieneu_tts, voice=voice
        )
        manifest[clean] = f"/audio/{generated_name}"
        print(f"[{idx}/{len(unique_phrases)}] Generated {generated_name} -> {clean[:45]}")

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"Done! Saved {len(manifest)} AI audio entries to {MANIFEST_PATH}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate Vietnamese AI audio using VieNeu-TTS or gTTS")
    parser.add_argument("--engine", choices=["vieneu", "gtts"], default="vieneu", help="TTS engine")
    parser.add_argument("--voice", default=None, help="VieNeu-TTS preset voice name (e.g. 'Ngọc Huyền', 'Minh Quân')")
    parser.add_argument("--force", action="store_true", help="Regenerate existing audio files")
    args = parser.parse_args()
    generate_all(engine=args.engine, voice=args.voice, force=args.force)
