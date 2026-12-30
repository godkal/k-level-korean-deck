/* ==========================================================================
   K-Level: Korean Deck — Season 1 content
   --------------------------------------------------------------------------
   Every line below is 100% original writing made for K-Level (no drama
   scripts, no song lyrics, no celebrity photos). Edit the content here;
   the app reads window.KLEVEL_DATA at load time.
   Rarity tags: "Starter" | "Nuance" | "Culture"  (not random drops!)
   ========================================================================== */
window.KLEVEL_DATA = {
  season: "Season 1 · Everyday Nuance",
  cards: [
    {
      id: "01",
      korean: "진짜?",
      romanization: "jinjja?",
      rarity: "Starter",
      gloss: "Really? / No way!",
      literal: "real / genuine",
      meaning:
        "Really? / No way! — the all-purpose reaction to surprising news. The tone decides everything: flat and short can sound skeptical, stretched out (진짜아~) sounds warm, and polite speakers switch to 정말이에요?",
      levels: [
        { label: "Casual · curious", ko: "진짜?", en: "Really? (relaxed, between friends)" },
        { label: "Shocked · disbelief", ko: "진짜?! / 진짜야?!", en: "No way! Are you serious?!" },
        { label: "Polite", ko: "정말이에요?", en: "Really? (to elders, coworkers, strangers)" }
      ],
      context: "Group chat — a friend drops big news",
      dialogue: [
        { speaker: "지훈", ko: "나 다음 달에 서울로 이사 가!", en: "I'm moving to Seoul next month!" },
        { speaker: "민지", ko: "진짜? 축하해! 언제 가는데?", en: "Really? Congrats! When are you going?" }
      ],
      tip: "Stretch the last vowel (진짜아~) and it turns warm; keep it flat and short and it can sound skeptical.",
      quiz: {
        question:
          "Your friend says they just got their dream job. Which reply is the most natural casual Korean?",
        options: ["진짜요? 감사합니다.", "아깝다!", "진짜? 축하해!", "괜찮아."],
        answer: 2,
        explain:
          "진짜? is the casual go-to reaction; 진짜요? is polite. 아깝다 means 'what a waste' — the opposite feeling."
      }
    },
    {
      id: "02",
      korean: "아깝다",
      romanization: "akkapda",
      rarity: "Nuance",
      gloss: "What a waste / So close!",
      literal: "it is a pity",
      meaning:
        "What a waste / So close! — said when something good is lost or almost worked: a near win, a missed chance, leftovers you can't finish.",
      context: "Five minutes after a missed penalty kick",
      dialogue: [
        { speaker: "도윤", ko: "아, 아깝다! 골대 맞았어.", en: "Ah, so close! It hit the post." },
        { speaker: "서연", ko: "진짜 아깝다. 다음 슛은 들어가겠다.", en: "That really was close. The next shot will go in." }
      ],
      tip: "Also used for leftover food (아깝다, 버리지 마), a missed sale, or a chance you let slip.",
      quiz: {
        question: "Which moment fits saying 아깝다?",
        options: [
          "Your friend wins first prize.",
          "You are ordering an iced latte.",
          "Your team loses by one point in the last second.",
          "You meet a friend for the first time."
        ],
        answer: 2,
        explain:
          "아깝다 is the ache of 'almost' — a near win, a missed chance, something good going to waste."
      }
    },
    {
      id: "03",
      korean: "눈치",
      romanization: "nunchi",
      rarity: "Culture",
      gloss: "Reading the room",
      literal: "eye-measure",
      meaning:
        "Reading the room — the quiet skill of sensing someone's mood before they say a word. 눈치가 빠르다 = quick to read the room (a compliment); 눈치가 없다 = clueless.",
      context: "Family dinner — Mom's face just changed",
      dialogue: [
        { speaker: "지훈", ko: "엄마 표정이 안 좋아. 우리 눈치 보고 조용히 있자.", en: "Mom doesn't look happy. Let's read the room and keep quiet." },
        { speaker: "서연", ko: "맞아, 지금 떠들면 혼날 것 같아.", en: "Right, if we make noise now we're in trouble." }
      ],
      tip: "눈치가 빠르다 = quick to read the room (a compliment). 눈치가 없다 = clueless (not a compliment).",
      quiz: {
        question: "What is someone with 좋은 눈치 good at?",
        options: [
          "Speaking Korean very fast",
          "Noticing the mood before anyone says a word",
          "Cooking spicy food",
          "Remembering birthdays"
        ],
        answer: 1,
        explain:
          "눈치 is the quiet skill of sensing the room — who's tired, who's annoyed, what not to say right now."
      }
    },
    {
      id: "04",
      korean: "답답해",
      romanization: "dapdaphae",
      rarity: "Nuance",
      gloss: "Stuffy / So frustrating",
      literal: "it is blocked / stuffy",
      meaning:
        "Stuffy / frustrating — for a closed room, a tight chest, or a situation or person that just won't move. 'So frustrating!'",
      context: "Stuck on a delayed train with no air-conditioning",
      dialogue: [
        { speaker: "미나", ko: "왜 아직도 안 움직여? 진짜 답답해 죽겠다.", en: "Why aren't we moving yet? I'm so frustrated I could die." },
        { speaker: "준호", ko: "진정해. 앞에 사고가 있어서 그래.", en: "Calm down. There's an accident ahead — that's why." }
      ],
      tip: "Physical → a stuffy room (창문 좀 열어, 답답해). Emotional → a person who won't listen: 그 사람 진짜 답답해.",
      quiz: {
        question: "Which of these can a Korean describe with 답답해?",
        options: [
          "A very funny movie",
          "Food that tastes sweet",
          "A beautiful sunset",
          "A stuffy room with no windows — or a stubborn person who won't listen"
        ],
        answer: 3,
        explain:
          "From a closed room to a closed mind — 답답하다 is the physical and emotional feeling of being blocked."
      }
    },
    {
      id: "05",
      korean: "설렌다",
      romanization: "seollenda",
      rarity: "Nuance",
      gloss: "Butterflies / Excited",
      literal: "my heart flutters",
      meaning:
        "Butterflies / excited anticipation — the happy flutter before something you're looking forward to: a trip, a date, the night before.",
      context: "The night before a trip",
      dialogue: [
        { speaker: "하은", ko: "내일 제주도 가는 거 생각만 해도 설렌다.", en: "Just thinking about going to Jeju tomorrow gives me butterflies." },
        { speaker: "지우", ko: "나도! 여행 전날이 제일 설레는 것 같아.", en: "Me too! The night before a trip is the most exciting part." }
      ],
      tip: "Polite: 설레요. The noun is 설렘 — the butterflies themselves.",
      quiz: {
        question: "Which moment best fits 설렌다?",
        options: [
          "After an exam, feeling drained",
          "The night before a trip you've been waiting for",
          "When you're annoyed at a friend",
          "When you lose your wallet"
        ],
        answer: 1,
        explain:
          "설레다 is excited anticipation — the happy flutter before something you're looking forward to."
      }
    },
    {
      id: "06",
      korean: "수고했어",
      romanization: "sugohaesseo",
      rarity: "Culture",
      gloss: "Thanks for your hard work",
      literal: "you worked hard",
      meaning:
        "Thanks for your hard work / You did well — a warm pat on the back after someone finishes a task, a long day, or a big effort. Often heard even when the result wasn't perfect.",
      context: "After a friend finally finishes an exam",
      dialogue: [
        { speaker: "유진", ko: "시험 끝! 이제 진짜 쉬어야겠다.", en: "Exams are over! Now I really need to rest." },
        { speaker: "현우", ko: "수고했어. 오늘은 푹 쉬어.", en: "You worked hard. Get a proper rest today." }
      ],
      tip: "Polite: 수고했어요. To a group or senior: 수고하셨습니다. Koreans say it for big efforts and small favors alike.",
      quiz: {
        question: "Your teammate finishes a long presentation. Which phrase is the most natural warm close?",
        options: ["아깝다!", "헐!", "수고했어!", "대박?"],
        answer: 2,
        explain:
          "수고했어(요) acknowledges the effort, not just the result — a warm 'you did well, thanks for the work.'"
      }
    },
    {
      id: "07",
      korean: "괜찮아",
      romanization: "gwaenchana",
      rarity: "Nuance",
      gloss: "It's okay / No thanks",
      literal: "it is fine",
      meaning:
        "It's okay — but context flips it: 'Are you okay?' (comfort), 'No thanks, I'm fine' (polite refusal), or 'It's fine…' with a sigh (mild annoyance).",
      context: "A friend offers to carry your heavy bag",
      dialogue: [
        { speaker: "소민", ko: "무거워 보이는데 내가 들어 줄까?", en: "That looks heavy — want me to carry it?" },
        { speaker: "재현", ko: "아, 괜찮아. 금방이야.", en: "Ah, I'm fine, thanks. It's only a short way." }
      ],
      tip: "Three moods: 괜찮아? = Are you okay? / 괜찮아요 = No thanks, I'm fine. / 괜찮아… (sigh) = It's fine… (not fine).",
      quiz: {
        question: "You offer to help, and your coworker smiles and says '아, 괜찮아요.' What does it usually mean?",
        options: [
          "No thanks, I'm fine.",
          "Please help me right now.",
          "Yes, I'm angry with you.",
          "I'd like some food."
        ],
        answer: 0,
        explain: "괜찮아요 is a soft, polite refusal — not an invitation to insist."
      }
    },
    {
      id: "08",
      korean: "대박",
      romanization: "daebak",
      rarity: "Starter",
      gloss: "Wow! / Jackpot",
      literal: "a great shot / jackpot",
      meaning:
        "Wow! / That's insane! / Jackpot — shock and admiration for something big. It works both ways: good news = 'Amazing!', bad news + sigh = 'Unbelievable…'",
      context: "A friend's video hits one million views",
      dialogue: [
        { speaker: "나라", ko: "우리 동생 영상 조회수 100만 찍었어!", en: "My little sibling's video hit a million views!" },
        { speaker: "태윤", ko: "대박! 진짜? 축하해!", en: "No way! For real? Congrats!" }
      ],
      tip: "Good surprise: 대박! Bad surprise: also 대박… (sigh). 대박 나다 = to hit the jackpot.",
      quiz: {
        question: "Which word best captures 'Whoa, that's incredible!'?",
        options: ["아깝다", "눈치", "대박", "괜찮아"],
        answer: 2,
        explain:
          "대박 started as a word for 'jackpot' and became the everyday exclamation for something huge."
      }
    },
    {
      id: "09",
      korean: "밥 먹었어?",
      romanization: "bap meogeosseo?",
      rarity: "Culture",
      gloss: "Have you eaten? (care)",
      literal: "did you eat rice?",
      meaning:
        "Have you eaten? — not always an invitation. From family, elders, or close friends it's a care-based greeting, like 'How are you? Are you taking care of yourself?'",
      context: "A phone call from Grandma",
      dialogue: [
        { speaker: "할머니", ko: "우리 손주, 밥은 먹었어?", en: "My dear, have you eaten?" },
        { speaker: "민재", ko: "네 할머니, 방금 먹었어요. 할머니는 드셨어요?", en: "Yes, Grandma, I just ate. Have you eaten?" }
      ],
      tip: "Not always a dinner invitation — it's care: 'Are you eating well? Are you okay?' To an elder, use 드셨어요? instead of 먹었어요?",
      quiz: {
        question: "Your Korean friend's mom asks '밥 먹었어?' over the phone. What is she most likely doing?",
        options: [
          "Anger about rice",
          "An invitation to a restaurant tonight",
          "Asking for a recipe",
          "Showing care — like asking 'How are you doing?'"
        ],
        answer: 3,
        explain:
          "밥 먹었어? blends a greeting with genuine care. A natural reply: '네, 먹었어요. 감사합니다.'"
      }
    },
    {
      id: "10",
      korean: "헐",
      romanization: "heol",
      rarity: "Starter",
      gloss: "OMG / Whoa",
      literal: "(no literal meaning — a gasp)",
      meaning:
        "OMG / Whoa / Uh-oh — a quick exclamation of shock or disbelief. Very casual and text-friendly: '헐, 진짜?'",
      context: "Seeing a shocking text message",
      dialogue: [
        { speaker: "지아", ko: "헐, 아까 지하철에서 지갑 떨어뜨린 것 같아.", en: "OMG, I think I dropped my wallet on the subway earlier." },
        { speaker: "수아", ko: "헐, 빨리 역무실에 전화해 봐!", en: "OMG, call the station office right now!" }
      ],
      tip: "Very casual and text-friendly. With elders or at work, avoid 헐 — try 아이고 or a polite surprise like 정말요?",
      quiz: {
        question: "Which feeling does 헐 carry?",
        options: ["Deep gratitude", "Surprise or disbelief (whoa / omg)", "Romantic love", "Boredom"],
        answer: 1,
        explain:
          "헐 is a quick gasp in word form — surprise, disbelief, or 'uh-oh.' Keep it for friends."
      }
    },
    {
      id: "11",
      korean: "화이팅",
      romanization: "hwaiting",
      rarity: "Starter",
      gloss: "You've got this!",
      literal: "fighting! (from English)",
      meaning:
        "You've got this! / Go for it! — a cheer before a test, match, or big day. Common replies: 화이팅! or 고마워!",
      context: "Before a friend's big interview",
      dialogue: [
        { speaker: "윤아", ko: "나 오늘 면접이야. 너무 떨려.", en: "I have my interview today. I'm so nervous." },
        { speaker: "시우", ko: "다 잘 될 거야. 화이팅!", en: "It's all going to go well. You've got this!" }
      ],
      tip: "Also written 파이팅. To a friend who's struggling, 힘내! (stay strong) works too.",
      quiz: {
        question: "When do Koreans say 화이팅?",
        options: [
          "When someone sneezes",
          "When paying a bill",
          "When apologizing",
          "To cheer someone on before a challenge"
        ],
        answer: 3,
        explain: "Borrowed from English 'fighting,' 화이팅 means 'keep going — you can do it!'"
      }
    },
    {
      id: "12",
      korean: "정",
      romanization: "jeong",
      rarity: "Culture",
      gloss: "Quiet, lasting bond",
      literal: "(no exact English word)",
      meaning:
        "The quiet, lasting bond between people — affection that builds over time, even without words. 정이 들다 = to grow attached; 정이 많다 = someone with a big heart.",
      context: "Moving out of a neighborhood you've lived in for years",
      dialogue: [
        { speaker: "미영", ko: "이 동네 떠나려니까 정이 많이 들었나 봐.", en: "Leaving this neighborhood, I guess I've grown really attached." },
        { speaker: "현지", ko: "맞아, 몇 년 살았으니까 정 들 만해.", en: "True — after living here for years, of course you'd feel attached." }
      ],
      tip: "정이 들다 = to grow attached over time. 정을 주다 = to give warmth. There's no single English word for it.",
      quiz: {
        question: "What does '정이 들다' mean?",
        options: ["To lose money", "To catch a cold", "To grow attached over time", "To move houses"],
        answer: 2,
        explain:
          "정 is the quiet, lasting bond that builds over time — attachment you only notice when you leave."
      }
    }
  ],

  /* Season 2 teasers — locked preview tiles only. */
  season2: [
    { korean: "분위기", gloss: "The vibe / atmosphere" },
    { korean: "어쩔 수 없지", gloss: "It can't be helped" },
    { korean: "꼭", gloss: "For sure / make sure to" },
    { korean: "오글오글", gloss: "So cringey!" }
  ],

  /* 5-question placement check. Badge bands: 0–2 Bronze, 3–4 Silver, 5 Gold. */
  placement: [
    {
      question:
        "Your friend texts: '나 다음 주에 제주도 가!' Which reply means 'Really? Congrats!' in casual Korean?",
      options: ["아깝다!", "진짜? 축하해!", "진짜요? 감사합니다.", "밥 먹었어?"],
      answer: 1
    },
    {
      question: "At a restaurant your friend says '여기 진짜 맛있어.' What did they just say?",
      options: [
        "This place is really expensive.",
        "Is this place real?",
        "This place is really delicious.",
        "This place is closed."
      ],
      answer: 2
    },
    {
      question: "Your friend misses the bus by one second. Which word fits: 'So close!'",
      options: ["설렌다", "답답해", "괜찮아", "아깝다"],
      answer: 3
    },
    {
      question: "Mom looks annoyed and your older brother goes quiet. In Korean, he is reading the ___.",
      options: ["정", "눈치", "헐", "화이팅"],
      answer: 1
    },
    {
      question: "Your Korean friend's grandmother asks '밥 먹었어?' What is she really showing?",
      options: [
        "Anger about rice",
        "A joke about diets",
        "An invitation to a restaurant",
        "Care — like asking 'How are you doing?'"
      ],
      answer: 3
    }
  ],

  badges: {
    Bronze: {
      color: "#D08A4E",
      colorDeep: "#8A4F22",
      topik: "Roughly TOPIK Level 1–2 (unofficial estimate)",
      blurb:
        "You're just starting out — perfect. Season 1's Starter cards are built to get you reacting like a local."
    },
    Silver: {
      color: "#B9C4D3",
      colorDeep: "#7B8AA0",
      topik: "Roughly TOPIK Level 3 (unofficial estimate)",
      blurb:
        "You already catch everyday phrases. Now let's sharpen the nuance — tone, context, and what people really mean."
    },
    Gold: {
      color: "#F5C542",
      colorDeep: "#B37F0A",
      topik: "Roughly TOPIK Level 4–6 (unofficial estimate)",
      blurb:
        "You read between the lines. The Culture cards will feel like home — and the weekly league is yours to win."
    }
  },

  /* Sample preview leaderboards (illustrative demo players, not real accounts). */
  leagues: {
    Bronze: {
      promoteTo: "Silver",
      demoteTo: null,
      players: [
        ["minji.learns", 190], ["sofi_kr", 160], ["junho_daily", 140], ["amelie.k", 120],
        ["haneul_99", 100], ["pedro.kr", 80], ["yuki.kr", 60], ["noor_study", 45],
        ["lucas.k", 30], ["rin.learns", 20], ["aya_kr", 10], ["tom.korean", 0]
      ]
    },
    Silver: {
      promoteTo: "Gold",
      demoteTo: "Bronze",
      players: [
        ["hana.studies", 360], ["leo_kr", 330], ["maya_reads", 300], ["sora.daily", 270],
        ["diego.kr", 240], ["jina_k", 210], ["emma.korean", 180], ["tae_k", 150],
        ["nina.study", 120], ["omar.kr", 90], ["clara_k", 60], ["seojin.learns", 30]
      ]
    },
    Gold: {
      promoteTo: null,
      demoteTo: "Silver",
      players: [
        ["yuna.fluent", 480], ["marco.kr", 450], ["jisoo_daily", 420], ["iva_korean", 390],
        ["kento.kr", 360], ["sumin_k", 330], ["lina.learns", 300], ["noah.kr", 270],
        ["ria_daily", 240], ["hyun_kr", 200], ["elena.study", 160], ["dohyun.k", 120]
      ]
    }
  }
};
