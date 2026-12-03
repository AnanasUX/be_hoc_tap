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
    # Expanded Curriculum Phrases (Lessons 5, 10..17)
    "Chữ O tròn như quả trứng gà! Con hãy chạm vào chữ O nhé!",
    "Giỏi quá! Chữ O tròn xoe đây rồi!",
    "Mình tìm chữ tròn như quả trứng nha bé!",
    "Bong bóng bay lên rồi! Con hãy chạm vào bong bóng chữ Ô đội mũ nhé!",
    "Chữ Ô",
    "Bùm! Đúng bong bóng chữ Ô đội mũ rồi!",
    "Chú ý chiếc mũ xinh trên đầu chữ Ô nhé!",
    "Wow! Con đã khám phá xong Khu chữ O & Ô rồi! Giỏi quá!",
    "Bơi dưới nước xanh mát! Con hãy tìm bạn Cá nhé!",
    "Con rùa",
    "Con cua",
    "Tuyệt vời! Bạn Cá đang bơi tung tăng kìa!",
    "Chưa phải bạn Cá rồi! Bé nhìn kỹ nhé!",
    "Kẹp kẹp! Đâu là bạn Cua đỏ có hai chiếc càng to nhỉ?",
    "Bạch tuộc",
    "Cá voi",
    "Hoan hô! Đúng là bạn Cua đỏ rồi!",
    "Bạn Cua màu đỏ có hai càng to ở bên cạnh đó bé!",
    "Wow! Con đã khám phá xong Bạn nhỏ dưới nước rồi! Giỏi quá!",
    "Ò e! Bạn Voi có chiếc vòi thật dài đang ở đâu nhỉ?",
    "Con voi",
    "Sư tử",
    "Con khỉ",
    "Giỏi quá! Bạn Voi vẫy chiếc vòi chào bé kìa!",
    "Mình tìm bạn to lớn có chiếc vòi dài nha!",
    "Wow! Con đã khám phá xong Bạn lớn trong rừng rồi! Giỏi quá!",
    "Mát lạnh quá! Bé hãy chọn miếng dưa hấu ngọt mát nhé!",
    "Chùm nho",
    "Quả dứa",
    "Tuyệt vời! Miếng dưa hấu mát ngọt đây rồi!",
    "Thử lại nhé! Dưa hấu có vỏ màu xanh và ruột màu đỏ!",
    "Bé hãy tìm hình tròn màu Vàng rực rỡ như ông mặt trời nhé!",
    "Màu vàng",
    "Màu đỏ",
    "Màu xanh dương",
    "Đúng rồi! Màu vàng rực rỡ đẹp quá!",
    "Màu vàng giống màu ông mặt trời đó bé ơi!",
    "Màu xanh của lá cây tươi mát ở đâu nhỉ?",
    "Màu xanh lá",
    "Màu tím",
    "Tuyệt vời! Đúng là màu xanh lá cây rồi!",
    "Bé tìm màu xanh giống chiếc lá cây nhé!",
    "Wow! Con đã khám phá xong Màu sắc rực rỡ rồi! Giỏi quá!",
    "Một, hai, ba! Có tất cả ba quả táo! Bé hãy chọn số 3 nhé!",
    "Số 1",
    "Số 2",
    "Số 3",
    "Giỏi quá! Ba quả táo tương ứng với số 3!",
    "Mình cùng đếm lại nhé: một, hai, ba!",
    "Wow! Con đã khám phá xong Đếm số cùng Thỏ Mây rồi! Giỏi quá!",
    "Tiếng Mẹ có dấu nặng chấm tròn ở dưới chữ e! Bé chọn chữ Mẹ nhé!",
    "Mẹ",
    "Mé",
    "Mè",
    "Đúng rồi! Chữ Mẹ có dấu nặng thật ấm áp!",
    "Bé nhìn dấu chấm tròn nằm ở dưới chữ e nhé!",
    "Wow! Con đã khám phá xong Dấu Hỏi & Dấu Nặng rồi! Giỏi quá!",
    "Bờ a ba huyền Bà! Bé hãy chọn đúng chữ Bà có dấu huyền nhé!",
    "Bà",
    "Ba",
    "Cá",
    "Giỏi quá! Bờ a ba huyền Bà chính xác rồi!",
    "Mình nghe lại nha: Bờ a ba huyền Bà!",
    "Wow! Con đã khám phá xong Ghép vần Ba - Bà - Cá rồi! Giỏi quá!",
    "Gấu con có một chiếc bánh mật ong thơm phức và gặp bạn Sóc đang đói. Gấu con nên làm gì nhỉ?",
    "Chia sẻ cùng bạn",
    "Giấu đi",
    "Bé ngoan quá! Biết chia sẻ thật là đáng yêu!",
    "Khi chia sẻ cùng bạn thì cả hai đều vui đó bé!",
    "Wow! Con đã khám phá xong Gấu con chia bánh rồi! Giỏi quá!",
    "Ngoài vườn có bông hoa nhỏ đang khát nước! Bé hãy chọn bình tưới nước giúp cây nhé!",
    "Bình tưới nước",
    "Cái kéo",
    "Đôi giày",
    "Tuyệt vời! Bông hoa được uống nước tươi tỉnh rồi!",
    "Cây cần nước mát để lớn lên đó bé!",
    "Wow! Con đã khám phá xong Bé giúp mẹ tưới cây rồi! Giỏi quá!",
    # Lesson 18: Toán tư duy & IQ
    "Hai quả táo cộng thêm ba quả táo bằng mấy quả táo nhỉ?",
    "Số 4",
    "Số 5",
    "Số 6",
    "Số 7",
    "Siêu quá! Hai cộng ba bằng năm rồi!",
    "Mình đếm tất cả táo nhé: một, hai, ba, bốn, năm!",
    "Đố bé biết số liền sau của số 5 là số mấy?",
    "Chính xác! Liền sau số 5 là số 6!",
    "Mình đếm tiếp sau số 5 nhé: 5 rồi đến 6!",
    "Toán tách gộp: Gộp 4 và 2 được mấy nhỉ?",
    "Tuyệt vời! Gộp 4 và 2 được 6!",
    "Bé giơ 4 ngón tay rồi thêm 2 ngón nữa nhé!",
    "Bé hãy tìm chiếc đồng hồ chỉ 3 giờ đúng nhé!",
    "3 giờ",
    "6 giờ",
    "9 giờ",
    "Giỏi quá! Đồng hồ chỉ 3 giờ đúng đây rồi!",
    "Kim ngắn chỉ số 3, kim dài chỉ số 12 nha bé!",
    "Wow! Con đã khám phá xong Toán tư duy & IQ rồi! Giỏi quá!",
    # Figma Mini-Games: Đảo toán học (M01-M05), Ghép đôi (B04), Phân loại (B06)
    "Chào mừng bé đến với Đảo toán học! Qua 3 vòng để mở rương kho báu nhé!",
    "Vòng 1: Có mấy vỏ sò? Bé hãy chạm vào từng vỏ sò để đếm, rồi chọn số bên dưới nhé!",
    "Một!",
    "Hai!",
    "Ba!",
    "Bốn!",
    "Giỏi quá! Có tất cả 3 vỏ sò!",
    "Bé hãy chạm đủ vào từng vỏ sò trước rồi chọn số nhé!",
    "Vòng 2: Bên nào nhiều hơn? Bé hãy chạm vào giỏ có nhiều sao biển hơn nhé!",
    "Tuyệt vời! Giỏ này có nhiều sao biển hơn!",
    "Bé thử đếm số sao biển ở mỗi giỏ xem bên nào nhiều hơn nha!",
    "Vòng 3: Tiếp theo là gì? Bé hãy nhìn dãy hình lặp lại, rồi chạm hình còn thiếu nhé!",
    "Vỏ sò",
    "Sao biển",
    "Chính xác! Quy luật là vỏ sò rồi đến sao biển!",
    "Bé nhìn kỹ lại thứ tự: vỏ sò, sao biển, vỏ sò, rồi đến gì nhỉ?",
    "Hoan hô! Bé đã tìm thấy kho báu và nhận được 3 ngôi sao lấp lánh!",
    "Ghép hoa và thường! Bé hãy chọn một chữ hoa và một chữ thường giống nhau nhé!",
    "Đúng cặp rồi! Bé giỏi quá!",
    "Chưa đúng cặp rồi! Bé nhìn kỹ lại chữ hoa và chữ thường nhé!",
    "Phân loại vào giỏ! Bé hãy chạm vào đồ vật rồi chạm vào giỏ đúng nhóm nhé!",
    "Đúng giỏ rồi! Bé thật thông minh!",
    "Ồ chưa đúng giỏ rồi! Bé nghĩ xem đồ vật này thuộc nhóm nào nhé!",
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
            kwargs["voice"] = (
                vieneu_tts.get_preset_voice(voice)
                if hasattr(vieneu_tts, "get_preset_voice")
                else voice
            )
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
    parser.add_argument("--voice", default="Ngoc", help="VieNeu-TTS preset voice name (default: 'Ngoc' - Bích Ngọc nữ miền Bắc)")
    parser.add_argument("--force", action="store_true", help="Regenerate existing audio files")
    args = parser.parse_args()
    generate_all(engine=args.engine, voice=args.voice, force=args.force)
