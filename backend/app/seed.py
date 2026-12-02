from sqlalchemy.orm import Session
from . import models


def seed_database(db: Session):
    # Check if already seeded
    if db.query(models.LearningTopic).first():
        return

    # Age Groups
    age_groups = [
        models.AgeGroup(code="3-4", name="3–4 tuổi", description="Nghe, nhìn, nhận biết hình ảnh và âm thanh (2 lựa chọn)"),
        models.AgeGroup(code="4-5", name="4–5 tuổi", description="Nhận biết chữ cái, âm đầu, từ đơn giản (2–3 lựa chọn)"),
        models.AgeGroup(code="5-6", name="5–6 tuổi", description="Ghép tiếng, nhận biết dấu thanh, làm quen đọc viết (3–4 lựa chọn)"),
    ]
    db.add_all(age_groups)

    # Default Student Profile
    student = models.StudentProfile(
        id=1,
        name="Bé Bông",
        age_group_code="3-4",
        avatar="bunny",
        mascot_outfit="default",
        stars=3,
        flowers=1,
        hearts=2,
    )
    db.add(student)
    db.flush()

    db.add(
        models.ParentSetting(
            student_id=student.id,
            daily_limit_minutes=20,
            sound_enabled=True,
            bgm_enabled=True,
            allow_advanced_content=True,
        )
    )

    # 5 Discovery Topics
    t_alphabet = models.LearningTopic(
        slug="vuon-chu-cai",
        title="Vườn chữ cái",
        subtitle="Khám phá 29 chữ cái tiếng Việt",
        icon="alphabet",
        color_theme="sunny",
        sort_order=1,
    )
    t_animals = models.LearningTopic(
        slug="the-gioi-con-vat",
        title="Thế giới con vật",
        subtitle="Nghe tiếng kêu và gọi tên bạn nhỏ",
        icon="animals",
        color_theme="meadow",
        sort_order=2,
    )
    t_words = models.LearningTopic(
        slug="khu-vuon-tu-ngu",
        title="Khu vườn từ ngữ",
        subtitle="Trái cây, đồ chơi và thế giới quanh bé",
        icon="words",
        color_theme="berry",
        sort_order=3,
    )
    t_tones = models.LearningTopic(
        slug="ngoi-nha-dau-thanh",
        title="Ngôi nhà dấu thanh",
        subtitle="Làm quen sắc, huyền, hỏi, ngã, nặng",
        icon="tones",
        color_theme="sky",
        sort_order=4,
    )
    t_stories = models.LearningTopic(
        slug="goc-ke-chuyen",
        title="Góc kể chuyện",
        subtitle="Nghe truyện tranh tương tác cùng Thỏ Mây",
        icon="stories",
        color_theme="lavender",
        sort_order=5,
    )
    db.add_all([t_alphabet, t_animals, t_words, t_tones, t_stories])
    db.flush()

    # Lessons for Vườn chữ cái
    l_a = models.Lesson(
        topic_id=t_alphabet.id,
        slug="chu-a",
        title="Khu chữ A",
        badge_label="A a",
        icon_emoji="🍎",
        age_group_code="3-4",
        sort_order=1,
    )
    l_aw = models.Lesson(
        topic_id=t_alphabet.id,
        slug="chu-aw",
        title="Khu chữ Ă",
        badge_label="Ă ă",
        icon_emoji="🌙",
        age_group_code="3-4",
        sort_order=2,
    )
    l_aa = models.Lesson(
        topic_id=t_alphabet.id,
        slug="chu-aa",
        title="Khu chữ Â",
        badge_label="Â â",
        icon_emoji="🍄",
        age_group_code="4-5",
        sort_order=3,
    )
    l_b = models.Lesson(
        topic_id=t_alphabet.id,
        slug="chu-b",
        title="Khu chữ B",
        badge_label="B b",
        icon_emoji="⚽",
        age_group_code="4-5",
        sort_order=4,
    )
    l_c = models.Lesson(
        topic_id=t_alphabet.id,
        slug="chu-c",
        title="Khu chữ C",
        badge_label="C c",
        icon_emoji="🐟",
        age_group_code="4-5",
        sort_order=5,
    )

    # Lessons for Thế giới con vật
    l_animals_1 = models.Lesson(
        topic_id=t_animals.id,
        slug="ban-nho-trong-vuon",
        title="Bạn nhỏ trong vườn",
        badge_label="Con vật",
        icon_emoji="🐶",
        age_group_code="3-4",
        sort_order=1,
    )

    # Lessons for Khu vườn từ ngữ
    l_fruits = models.Lesson(
        topic_id=t_words.id,
        slug="trai-cay-ngot-lanh",
        title="Trái cây ngọt lành",
        badge_label="Hoa quả",
        icon_emoji="🍓",
        age_group_code="3-4",
        sort_order=1,
    )

    # Lessons for Ngôi nhà dấu thanh
    l_tones_1 = models.Lesson(
        topic_id=t_tones.id,
        slug="lam-quen-dau-thanh",
        title="Nhà của bé Ma - Má - Mà",
        badge_label="Dấu thanh",
        icon_emoji="🎶",
        age_group_code="5-6",
        sort_order=1,
    )

    # Lessons for Góc kể chuyện
    l_story_1 = models.Lesson(
        topic_id=t_stories.id,
        slug="tho-con-tim-ca-rot",
        title="Thỏ con tìm cà rốt",
        badge_label="Truyện",
        icon_emoji="🥕",
        age_group_code="3-4",
        sort_order=1,
    )

    db.add_all([l_a, l_aw, l_aa, l_b, l_c, l_animals_1, l_fruits, l_tones_1, l_story_1])
    db.flush()

    # Questions for Khu chữ A (Game 1: Tìm chữ cái, Game 2: Tìm đồ vật, Game 3: Nghe và chọn, Game 4: Bong bóng chữ cái)
    questions = [
        models.Question(
            lesson_id=l_a.id,
            activity_type="find_letter",
            prompt_text="Con hãy tìm chữ A nhé!",
            prompt_audio_text="Con ơi! Hãy chạm vào chữ A nào!",
            sample_audio_text="Chữ A",
            target_display="A a",
            options=[
                {"id": "a", "label": "A", "sublabel": "a", "emoji": "", "color": "sunny", "audioText": "Chữ A"},
                {"id": "b", "label": "B", "sublabel": "b", "emoji": "", "color": "sky", "audioText": "Chữ B"},
                {"id": "o", "label": "O", "sublabel": "o", "emoji": "", "color": "meadow", "audioText": "Chữ O"},
            ],
            correct_option_id="a",
            praise_text="Giỏi quá! Đúng là chữ A rồi!",
            encourage_text="Không sao đâu! Mình thử tìm lại chữ A nhé!",
            age_group_code="3-4",
            sort_order=1,
        ),
        models.Question(
            lesson_id=l_a.id,
            activity_type="find_object",
            prompt_text="Đâu là quả táo?",
            prompt_audio_text="Đâu là quả táo đỏ ngon lành nhỉ?",
            sample_audio_text="Quả táo",
            target_display="Quả táo",
            options=[
                {"id": "apple", "label": "Quả táo", "sublabel": "", "emoji": "🍎", "color": "berry", "audioText": "Quả táo"},
                {"id": "banana", "label": "Quả chuối", "sublabel": "", "emoji": "🍌", "color": "sunny", "audioText": "Quả chuối"},
                {"id": "fish", "label": "Con cá", "sublabel": "", "emoji": "🐟", "color": "sky", "audioText": "Con cá"},
            ],
            correct_option_id="apple",
            praise_text="Tuyệt vời! Quả táo đỏ mọng đây rồi!",
            encourage_text="Ồ chưa phải quả táo rồi! Bé chọn lại nhé!",
            age_group_code="3-4",
            sort_order=2,
        ),
        models.Question(
            lesson_id=l_a.id,
            activity_type="bubble_pop",
            prompt_text="Chạm vào bong bóng chữ A!",
            prompt_audio_text="Bong bóng bay lên rồi! Con hãy chạm vào bong bóng có chữ A nhé!",
            sample_audio_text="Chữ A",
            target_display="A",
            options=[
                {"id": "c", "label": "C", "sublabel": "", "emoji": "🫧", "color": "lavender", "audioText": "Chữ C"},
                {"id": "a", "label": "A", "sublabel": "", "emoji": "🫧", "color": "sunny", "audioText": "Chữ A"},
                {"id": "e", "label": "E", "sublabel": "", "emoji": "🫧", "color": "sky", "audioText": "Chữ E"},
            ],
            correct_option_id="a",
            praise_text="Bùm! Con bắt đúng bong bóng chữ A rồi!",
            encourage_text="Suýt nữa thì trúng rồi! Thử lại nào bé ơi!",
            age_group_code="3-4",
            sort_order=3,
        ),
        # Khu chữ Ă
        models.Question(
            lesson_id=l_aw.id,
            activity_type="find_letter",
            prompt_text="Con hãy tìm chữ Ă có chiếc mũ trăng khuyết nhé!",
            prompt_audio_text="Con ơi! Hãy tìm chữ Ă có chiếc mũ trăng khuyết nhỏ xinh nào!",
            sample_audio_text="Chữ Ă",
            target_display="Ă ă",
            options=[
                {"id": "a", "label": "A", "sublabel": "a", "emoji": "", "color": "sky", "audioText": "Chữ A"},
                {"id": "aw", "label": "Ă", "sublabel": "ă", "emoji": "", "color": "sunny", "audioText": "Chữ Ă"},
                {"id": "aa", "label": "Â", "sublabel": "â", "emoji": "", "color": "meadow", "audioText": "Chữ Â"},
            ],
            correct_option_id="aw",
            praise_text="Chính xác rồi! Chữ Ă có trăng khuyết ở trên đầu!",
            encourage_text="Chú ý chiếc mũ trăng khuyết nha! Mình thử lại nhé!",
            age_group_code="3-4",
            sort_order=1,
        ),
        models.Question(
            lesson_id=l_aw.id,
            activity_type="listen_choose",
            prompt_text="Nghe và chọn mặt trăng nhé!",
            prompt_audio_text="Nghe thật kỹ nhé: Mặt trăng! Con hãy chọn hình mặt trăng nào!",
            sample_audio_text="Mặt trăng",
            target_display="🔊 Nghe và chọn",
            options=[
                {"id": "moon", "label": "Mặt trăng", "sublabel": "", "emoji": "🌙", "color": "sunny", "audioText": "Mặt trăng"},
                {"id": "sun", "label": "Mặt trời", "sublabel": "", "emoji": "☀️", "color": "berry", "audioText": "Mặt trời"},
            ],
            correct_option_id="moon",
            praise_text="Con làm tốt lắm! Mặt trăng tỏa sáng lung linh!",
            encourage_text="Không sao đâu! Nghe lại và chọn hình mặt trăng nhé!",
            age_group_code="3-4",
            sort_order=2,
        ),
        # Khu chữ Â
        models.Question(
            lesson_id=l_aa.id,
            activity_type="find_letter",
            prompt_text="Tìm chữ Â đội chiếc nón xinh!",
            prompt_audio_text="Con hãy tìm chữ Â đội chiếc nón xinh xắn nhé!",
            sample_audio_text="Chữ Â",
            target_display="Â â",
            options=[
                {"id": "aa", "label": "Â", "sublabel": "â", "emoji": "", "color": "meadow", "audioText": "Chữ Â"},
                {"id": "a", "label": "A", "sublabel": "a", "emoji": "", "color": "sunny", "audioText": "Chữ A"},
                {"id": "aw", "label": "Ă", "sublabel": "ă", "emoji": "", "color": "sky", "audioText": "Chữ Ă"},
            ],
            correct_option_id="aa",
            praise_text="Giỏi quá! Chữ Â đội nón đây rồi!",
            encourage_text="Gần đúng rồi! Chữ Â có chiếc nón hình tam giác nha!",
            age_group_code="4-5",
            sort_order=1,
        ),
        # Khu chữ B
        models.Question(
            lesson_id=l_b.id,
            activity_type="find_letter",
            prompt_text="Con hãy tìm chữ B nhé!",
            prompt_audio_text="Con ơi! Hãy chạm vào chữ B nào!",
            sample_audio_text="Chữ B",
            target_display="B b",
            options=[
                {"id": "d", "label": "D", "sublabel": "d", "emoji": "", "color": "lavender", "audioText": "Chữ D"},
                {"id": "b", "label": "B", "sublabel": "b", "emoji": "", "color": "sky", "audioText": "Chữ B"},
                {"id": "c", "label": "C", "sublabel": "c", "emoji": "", "color": "sunny", "audioText": "Chữ C"},
            ],
            correct_option_id="b",
            praise_text="Tuyệt vời! Đúng là chữ B rồi!",
            encourage_text="Không sao đâu! Mình thử tìm lại chữ B nhé!",
            age_group_code="4-5",
            sort_order=1,
        ),
        models.Question(
            lesson_id=l_b.id,
            activity_type="find_object",
            prompt_text="Đâu là quả bóng?",
            prompt_audio_text="Đâu là quả bóng tròn lăn trên sân nhỉ?",
            sample_audio_text="Quả bóng",
            target_display="Quả bóng",
            options=[
                {"id": "ball", "label": "Quả bóng", "sublabel": "", "emoji": "⚽", "color": "sky", "audioText": "Quả bóng"},
                {"id": "bear", "label": "Gấu bông", "sublabel": "", "emoji": "🧸", "color": "sunny", "audioText": "Gấu bông"},
                {"id": "car", "label": "Ô tô", "sublabel": "", "emoji": "🚗", "color": "berry", "audioText": "Ô tô"},
            ],
            correct_option_id="ball",
            praise_text="Hoan hô! Quả bóng tròn đây rồi!",
            encourage_text="Chưa phải quả bóng rồi! Bé chọn lại nhé!",
            age_group_code="4-5",
            sort_order=2,
        ),
        # Thế giới con vật
        models.Question(
            lesson_id=l_animals_1.id,
            activity_type="listen_choose",
            prompt_text="Nghe và tìm bạn Chó con nhé!",
            prompt_audio_text="Gâu gâu! Bạn Chó con đang ở đâu nhỉ? Con hãy chạm vào bạn Chó con nhé!",
            sample_audio_text="Con chó",
            target_display="🔊 Gâu gâu!",
            options=[
                {"id": "dog", "label": "Con chó", "sublabel": "", "emoji": "🐶", "color": "sunny", "audioText": "Con chó"},
                {"id": "cat", "label": "Con mèo", "sublabel": "", "emoji": "🐱", "color": "berry", "audioText": "Con mèo"},
                {"id": "duck", "label": "Con vịt", "sublabel": "", "emoji": "🦆", "color": "sky", "audioText": "Con vịt"},
            ],
            correct_option_id="dog",
            praise_text="Gâu gâu! Con tìm đúng bạn Chó con rồi!",
            encourage_text="Ồ đây là bạn khác rồi! Mình tìm bạn Chó con nhé!",
            age_group_code="3-4",
            sort_order=1,
        ),
        models.Question(
            lesson_id=l_animals_1.id,
            activity_type="listen_choose",
            prompt_text="Nghe và tìm bạn Mèo con nhé!",
            prompt_audio_text="Meo meo! Bạn Mèo con ở đâu rồi nhỉ?",
            sample_audio_text="Con mèo",
            target_display="🔊 Meo meo!",
            options=[
                {"id": "frog", "label": "Con ếch", "sublabel": "", "emoji": "🐸", "color": "meadow", "audioText": "Con ếch"},
                {"id": "cat", "label": "Con mèo", "sublabel": "", "emoji": "🐱", "color": "berry", "audioText": "Con mèo"},
            ],
            correct_option_id="cat",
            praise_text="Meo meo! Giỏi quá đi mất!",
            encourage_text="Thử lại nha bé! Bạn Mèo con kêu meo meo đó!",
            age_group_code="3-4",
            sort_order=2,
        ),
        # Khu vườn từ ngữ
        models.Question(
            lesson_id=l_fruits.id,
            activity_type="find_object",
            prompt_text="Đâu là quả dâu tây?",
            prompt_audio_text="Bé ơi! Hãy tìm quả dâu tây đỏ ngọt ngào nào!",
            sample_audio_text="Quả dâu tây",
            target_display="Quả dâu tây",
            options=[
                {"id": "strawberry", "label": "Dâu tây", "sublabel": "", "emoji": "🍓", "color": "berry", "audioText": "Quả dâu tây"},
                {"id": "watermelon", "label": "Dưa hấu", "sublabel": "", "emoji": "🍉", "color": "meadow", "audioText": "Quả dưa hấu"},
                {"id": "orange", "label": "Quả cam", "sublabel": "", "emoji": "🍊", "color": "sunny", "audioText": "Quả cam"},
            ],
            correct_option_id="strawberry",
            praise_text="Ngon tuyệt! Đúng là quả dâu tây rồi!",
            encourage_text="Không sao đâu! Quả dâu tây màu đỏ có hạt nhỏ xinh đó!",
            age_group_code="3-4",
            sort_order=1,
        ),
        # Ngôi nhà dấu thanh
        models.Question(
            lesson_id=l_tones_1.id,
            activity_type="listen_choose",
            prompt_text="Nghe và chọn tiếng 'Má' (dấu sắc)!",
            prompt_audio_text="Nghe kỹ nhé: Má! Tiếng Má có dấu sắc đi lên. Con hãy chọn chữ Má nhé!",
            sample_audio_text="Má",
            target_display="🔊 Má",
            options=[
                {"id": "ma_sac", "label": "Má", "sublabel": "dấu sắc", "emoji": "↗️", "color": "berry", "audioText": "Má"},
                {"id": "ma_huyen", "label": "Mà", "sublabel": "dấu huyền", "emoji": "↘️", "color": "sky", "audioText": "Mà"},
                {"id": "ma_ngang", "label": "Ma", "sublabel": "thanh ngang", "emoji": "➡️", "color": "meadow", "audioText": "Ma"},
            ],
            correct_option_id="ma_sac",
            praise_text="Tuyệt vời! Tiếng Má có dấu sắc đi lên cao!",
            encourage_text="Mình nghe lại một lần nữa rồi chọn chữ Má nha!",
            age_group_code="5-6",
            sort_order=1,
        ),
        # Góc kể chuyện
        models.Question(
            lesson_id=l_story_1.id,
            activity_type="listen_choose",
            prompt_text="Thỏ con đang đi tìm gì nhỉ?",
            prompt_audio_text="Ngày xưa ở khu vườn xanh, bạn Thỏ con bụng đói meo đi tìm món ăn yêu thích. Đố bé Thỏ con đang tìm gì?",
            sample_audio_text="Củ cà rốt",
            target_display="🐰 Thỏ con tìm gì?",
            options=[
                {"id": "carrot", "label": "Củ cà rốt", "sublabel": "", "emoji": "🥕", "color": "sunny", "audioText": "Củ cà rốt"},
                {"id": "bone", "label": "Khúc xương", "sublabel": "", "emoji": "🦴", "color": "sky", "audioText": "Khúc xương"},
            ],
            correct_option_id="carrot",
            praise_text="Đúng rồi! Thỏ con thích ăn củ cà rốt giòn tan!",
            encourage_text="Thỏ con thích món màu cam dài dài đó bé!",
            age_group_code="3-4",
            sort_order=1,
        ),
    ]
    db.add_all(questions)
    db.commit()
