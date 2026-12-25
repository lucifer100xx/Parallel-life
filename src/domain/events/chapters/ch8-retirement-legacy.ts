import type { StoryEvent } from "@/domain/events/schema";

export const CH8_EVENTS: StoryEvent[] = [
  {
    code: "ch8_veranda_morning_tea",
    chapter: 8,
    minAge: 60,
    maxAge: 72,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "chapter-legacy",
    titleEn: "First Monday Morning Without an Alarm",
    titleBn: "অ্যালার্ম ছাড়া প্রথম শান্ত সকাল",
    descriptionEn:
      "The morning after your formal farewell from work, sunlight spills across the veranda tiles. A steaming cup of Rong Cha and the morning newspaper wait beside your armchair—no office rush, no traffic jam, just birdsong.",
    descriptionBn:
      "কর্মজীবন থেকে আনুষ্ঠানিক বিদায়ের পরদিন সকালে বারান্দায় মিষ্টি রোদ পড়েছে। হাতলওয়ালা চেয়ারের পাশে ধোঁয়া ওঠা রঙ চা আর খবরের কাগজ—অফিসের তাড়া নেই, যানজট নেই, শুধু পাখির ডাক।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["retirement", "veranda", "tea", "morning"],
    choices: [
      {
        id: "embrace_unhurried_rhythm",
        labelEn: "Savor the silence and design a gentle daily rhythm of reading, walking, and tea",
        labelBn: "এই নীরবতা উপভোগ করুন এবং হাঁটা, বই পড়া ও চায়ের শান্ত রুটিন গড়ুন",
        outcomeEn:
          "For the first time in forty years you notice how light shifts across the mango leaves at 8 AM. Unhurried mornings become your favorite wealth.",
        outcomeBn:
          "চল্লিশ বছরে এই প্রথম খেয়াল করেন সকাল আটটার রোদ আমপাতায় কেমন ঝিলিক তোলে। তাড়াহুড়োহীন সকালগুলোই এখন আপনার সবচেয়ে বড় সম্পদ।",
        attributeDeltas: {
          personalSatisfaction: 15,
          availableTime: 14,
          personalFreedom: 14,
        },
        addSkills: ["Unhurried Living"],
        setFlags: { ch8PeacefulRetiree: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "life",
          titleEn: "Entered Graceful Retirement",
          titleBn: "প্রশান্ত অবসর জীবনের সূচনা",
          summaryEn: "Welcomed the golden chapter with tea, books, and serenity.",
          summaryBn: "চা, বই ও প্রশান্তি নিয়ে জীবনের সোনালি অধ্যায়ে প্রবেশ করলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "keep_part_time_purpose",
        labelEn: "Enjoy one calm week, then dedicate mornings to community and mentoring projects",
        labelBn: "এক সপ্তাহ বিশ্রাম নিয়ে সকালের সময়টা সমাজসেবা ও তরুণদের পথদেখানোয় দিন",
        outcomeEn:
          "You love the freedom from office politics, yet your curious mind thrives on staying useful. Your calendar fills only with work that warms your heart.",
        outcomeBn:
          "অফিসের চাপ থেকে মুক্ত হয়েও আপনার সক্রিয় মন অর্থবহ কাজে আনন্দ পায়। এখন কেবল মন ভালো করা কাজগুলোতেই সময় দেন।",
        attributeDeltas: {
          personalSatisfaction: 13,
          socialConnections: 12,
          availableTime: 8,
          personalFreedom: 10,
        },
        addSkills: ["Purposeful Retirement"],
        setFlags: { ch8ActiveRetiree: true },
        ageStep: 3,
        isTurningPoint: true,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_writing_bilingual_memoir",
    chapter: 8,
    minAge: 62,
    maxAge: 82,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "nostalgic",
    illustrationKey: "mode-memories",
    titleEn: "Writing Your Life Memoir",
    titleBn: "বাংলা ও ইংরেজিতে আত্মজীবনী লেখা",
    descriptionEn:
      "You have witnessed Bangladesh transform across decades—steamers, radio bulletins, monsoon floods, neighborhood cricket, and new bridges. Your children urge you to write down your memories before details fade.",
    descriptionBn:
      "দশকের পর দশক ধরে বাংলাদেশের বদলে যাওয়া আপনি নিজের চোখে দেখেছেন—স্টিমার, রেডিওর খবর, বর্ষার বন্যা, পাড়ার ক্রিকেট আর নতুন সেতু। সন্তানেরা অনুরোধ করে, স্মৃতি ম্লান হওয়ার আগেই সব লিখে রাখতে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["memoir", "writing", "bilingual", "history"],
    choices: [
      {
        id: "write_full_bilingual_memoir",
        labelEn: "Write a candid bilingual memoir every morning with fountain pen and laptop",
        labelBn: "প্রতিদিন সকালে ফাউন্টেন পেন ও ল্যাপটপে বাংলা-ইংরেজি আত্মজীবনী লিখুন",
        outcomeEn:
          "Page by page, forgotten faces return—your grandmother's lantern, your first rainy rickshaw ride, your quiet triumphs and honest mistakes. Writing heals and illuminates the whole journey.",
        outcomeBn:
          "পাতায় পাতায় ফিরে আসে হারিয়ে যাওয়া মুখ—দাদির হারিকেন, প্রথম বৃষ্টির রিকশা ভ্রমণ, নীরব সাফল্য আর সরল ভুল। লেখার মধ্য দিয়ে পুরো জীবন নতুন আলোয় ধরা দেয়।",
        attributeDeltas: {
          creativeDevelopment: 18,
          personalSatisfaction: 16,
          educationExperience: 8,
        },
        financialDelta: {
          savingsBdt: -35000,
        },
        addSkills: ["Memoir Writing"],
        setFlags: { ch8WroteMemoir: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "culture",
          titleEn: "Completed Personal Memoir",
          titleBn: "ব্যক্তিগত আত্মজীবনী রচনা সম্পন্ন",
          summaryEn: "Preserved a lived history of Bangladesh for grandchildren and readers.",
          summaryBn: "নাতি-নাতনি ও পাঠকদের জন্য বাংলাদেশের এক জীবন্ত স্মৃতিকথা রেখে গেলেন।",
        },
        delayedEffects: [
          {
            triggerInYears: 4,
            triggerTag: "memoir_family_treasure",
            effectType: "attribute_delta",
            attributeDeltas: { personalSatisfaction: 10, socialConnections: 8 },
            reasonEn: "Relatives across continents read your chapters aloud during winter gatherings.",
            reasonBn: "দেশ-বিদেশের স্বজনেরা শীতের আড্ডায় আপনার স্মৃতিকথার অধ্যায়গুলো পড়ে শোনান।",
          },
        ],
        followUpEventCode: "ch8_memoir_family_launch",
      },
      {
        id: "record_voice_chapters",
        labelEn: "Record spoken Bangla story episodes so grandchildren can hear your actual voice",
        labelBn: "নাতি-নাতনিরা যেন আপনার কণ্ঠ শুনতে পায় সেজন্য বাংলায় অডিও স্মৃতিকথা রেকর্ড করুন",
        outcomeEn:
          "Your warm chuckle and regional idioms stay preserved forever in digital audio folders—a living voice across generations.",
        outcomeBn:
          "আপনার স্নেহময় হাসি আর আঞ্চলিক টানের গল্পগুলো ডিজিটাল অডিওতে চিরস্থায়ী হয়ে থাকে—প্রজন্ম থেকে প্রজন্মে জীবন্ত কণ্ঠস্বর।",
        attributeDeltas: {
          creativeDevelopment: 12,
          personalSatisfaction: 14,
          socialConnections: 8,
        },
        addSkills: ["Oral Storytelling"],
        setFlags: { ch8RecordedAudioMemoir: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_village_library_founding",
    chapter: 8,
    minAge: 61,
    maxAge: 78,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "milestone",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "A Brick-and-Veranda Village Library",
    titleBn: "গ্রামে ছোট্ট পাঠাগার প্রতিষ্ঠা",
    descriptionEn:
      "A corner of your ancestral homestead sits shaded by a banyan and krishnachura. You imagine a clean whitewashed room stocked with Rabindranath, Humayun Ahmed, science journals, and chessboards for village youth.",
    descriptionBn:
      "পৈতৃক ভিটার এক কোণে বট আর কৃষ্ণচূড়ার ছায়ায় পড়ে আছে শান্ত জায়গা। আপনি স্বপ্ন দেখেন—সেখানে রবীন্দ্রনাথ, হুমায়ূন আহমেদ, বিজ্ঞান বই আর দাবার বোর্ড নিয়ে গ্রামের ছেলেমেয়েদের একটি পাঠাগার হবে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["village_library", "legacy", "books", "education"],
    choices: [
      {
        id: "build_village_pathagar",
        labelEn: "Build the village Pathagar and endow a local young librarian's stipend",
        labelBn: "গ্রামের পাঠাগারটি গড়ে তুলুন ও স্থানীয় এক তরুণ গ্রন্থাগারিকের ভাতা ঠিক করুন",
        outcomeEn:
          "On opening morning, barefoot children carefully turn glossy pages of astronomy and folk tales. A shy seventh-grader whispers, 'May I borrow this tonight?'",
        outcomeBn:
          "উদ্বোধনের সকালেই গ্রামের শিশুরা পরম যত্নে জ্যোতির্বিজ্ঞান আর রূপকথার পাতা ওল্টায়। সপ্তম শ্রেণির এক লাজুক কিশোর ফিসফিস করে বলে—'এটা কি আজ রাতে বাড়ি নিয়ে পড়তে পারি?'",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 16,
          educationExperience: 10,
          financialResources: -10,
        },
        financialDelta: {
          savingsBdt: -500000,
          monthlyExpenseBdt: 8000,
        },
        addSkills: ["Legacy Philanthropy"],
        setFlags: { ch8FoundedVillageLibrary: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Founded a Village Library",
          titleBn: "গ্রামীণ পাঠাগার প্রতিষ্ঠা",
          summaryEn: "Gave generations of rural children a bright sanctuary of books.",
          summaryBn: "প্রজন্মের পর প্রজন্ম গ্রামীণ শিশুদের জন্য বইয়ের আলোকিত ভুবন গড়লেন।",
        },
        relationshipDelta: {
          name: "Village Readers",
          role: "COMMUNITY",
          closenessDelta: 24,
          notesEn: "Every afternoon's quiet reading hour carries your kindness forward.",
          notesBn: "প্রতিটি বিকেলের শান্ত পাঠঘণ্টায় আপনার মমতা বেঁচে আছে।",
        },
        delayedEffects: [
          {
            triggerInYears: 6,
            triggerTag: "library_alumni_blossom",
            effectType: "attribute_delta",
            attributeDeltas: { personalSatisfaction: 12, socialConnections: 10 },
            reasonEn: "Local students who studied in your Pathagar win national university scholarships.",
            reasonBn: "আপনার পাঠাগারে পড়ে বেড়ে ওঠা শিক্ষার্থীরা দেশের সেরা বিশ্ববিদ্যালয়গুলোতে সুযোগ পাচ্ছে।",
          },
        ],
        followUpEventCode: "ch8_village_library_ten_years",
      },
      {
        id: "start_mobile_book_van_or_club",
        labelEn: "Partner with the village high school to fund a weekly circulating book trunk",
        labelBn: "গ্রামের হাইস্কুলের সাথে মিলে সাপ্তাহিক ভ্রাম্যমাণ বইয়ের ট্রাঙ্ক চালু করুন",
        outcomeEn:
          "With modest funds and zero building maintenance, two hundred bright books travel from classroom to classroom every single week.",
        outcomeBn:
          "রক্ষণাবেক্ষণের ঝামেলা ছাড়াই প্রতি সপ্তাহে দুইশ সুন্দর বই শ্রেণিকক্ষ থেকে শ্রেণিকক্ষে ঘুরে বেড়ায়।",
        attributeDeltas: {
          personalSatisfaction: 13,
          socialConnections: 10,
          financialResources: -3,
        },
        financialDelta: {
          savingsBdt: -90000,
        },
        addSkills: [],
        setFlags: { ch8SupportedSchoolBooks: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_scholarship_fund_launch",
    chapter: 8,
    minAge: 62,
    maxAge: 80,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "milestone",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "A Quiet Scholarship in Your Parents' Name",
    titleBn: "বাবা-মায়ের নামে মেধাবৃত্তি তহবিল",
    descriptionEn:
      "You hear that brilliant girls and boys at your old district high school still drop out before SSC or HSC simply because they cannot afford exam registration fees and textbooks.",
    descriptionBn:
      "শুনতে পান, আপনার পুরোনো জেলা স্কুলে এখনো অনেক মেধাবী ছেলেমেয়ে শুধু পরীক্ষার ফর্ম পূরণ আর বই কেনার অভাবে এসএসসি বা এইচএসসির আগেই ঝরে পড়ে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["scholarship", "education", "parents", "legacy"],
    choices: [
      {
        id: "create_endowed_scholarship",
        labelEn: "Place a dedicated fixed deposit whose annual return funds five students every year",
        labelBn: "একটি স্থায়ী আমানত রেখে তার বার্ষিক মুনাফা থেকে প্রতি বছর পাঁচজন শিক্ষার্থীর বৃত্তি চালু করুন",
        outcomeEn:
          "Named quietly after your parents, the scholarship pays exam fees and books year after year—turning your life's thrift into a permanent ladder for others.",
        outcomeBn:
          "বাবা-মায়ের নামে নীরবে চালু হওয়া এই বৃত্তি প্রতি বছর পাঁচজন শিক্ষার্থীর বই ও পরীক্ষার খরচ জোগায়; আপনার সারা জীবনের সঞ্চয় অন্যদের এগিয়ে যাওয়ার সিঁড়ি হয়।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 12,
          financialResources: -8,
          educationExperience: 6,
        },
        financialDelta: {
          savingsBdt: -600000,
        },
        addSkills: ["Endowment Stewardship"],
        setFlags: { ch8CreatedScholarship: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Established a Permanent Student Scholarship",
          titleBn: "স্থায়ী শিক্ষার্থী বৃত্তি তহবিল গঠন",
          summaryEn: "Ensured talented rural students stay in school for generations.",
          summaryBn: "মেধাবী গ্রামীণ শিক্ষার্থীদের শিক্ষাজীবন অব্যাহত রাখতে স্থায়ী তহবিল গড়লেন।",
        },
        delayedEffects: [],
      },
      {
        id: "rally_alumni_shared_stipend",
        labelEn: "Invite ten old classmates to jointly sponsor a dozen students annually",
        labelBn: "দশজন পুরোনো সহপাঠীকে যুক্ত করে যৌথভাবে বারোজন শিক্ষার্থীর দায়িত্ব নিন",
        outcomeEn:
          "Pooling modest contributions multiplies the impact without straining your own medical reserve, and reunites old friends around a noble cause.",
        outcomeBn:
          "নিজের চিকিৎসা সঞ্চয়ে চাপ না ফেলেই বন্ধুদের নিয়ে সম্মিলিতভাবে বারোজন শিক্ষার্থীর স্বপ্ন বাঁচিয়ে রাখেন।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 14,
          financialResources: -2,
        },
        financialDelta: {
          savingsBdt: -60000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_grandchild_chess_and_stories",
    chapter: 8,
    minAge: 63,
    maxAge: 84,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "celebratory",
    illustrationKey: "mode-memories",
    titleEn: "Rainy Afternoon Chess & Thakurmar Jhuli",
    titleBn: "বৃষ্টির বিকেলে নাতি-নাতনির সাথে দাবা ও গল্প",
    descriptionEn:
      "Monsoon rain drums steadily against the windowpanes and the Wi-Fi drops out. Your eight-year-old grandchild sighs over an offline tablet—until you pull out a wooden chessboard and begin a tale from Thakurmar Jhuli.",
    descriptionBn:
      "ঝুম বৃষ্টিতে ওয়াই-ফাই বন্ধ হয়ে যাওয়ায় আট বছরের নাতি বা নাতনি মন খারাপ করে ট্যাব নামিয়ে রাখে। ঠিক তখনই আপনি কাঠের দাবার বোর্ড বের করে ঠাকুরমার ঝুলির গল্প শুরু করেন।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["grandchildren", "chess", "folk_tales", "monsoon"],
    choices: [
      {
        id: "teach_chess_and_bengali_folktales",
        labelEn: "Teach how the knight leaps while weaving folk tales and your own childhood pranks",
        labelBn: "ঘোড়ার চাল শেখানোর সাথে রূপকথা আর নিজের শৈশবের দুষ্টুমির গল্প শোনান",
        outcomeEn:
          "Wide-eyed laughter fills the room! When Wi-Fi returns an hour later, your grandchild ignores the tablet and begs for 'one more game and one more story, Dada/Dadu!'",
        outcomeBn:
          "খিলখিল হাসিতে ঘর ভরে ওঠে! এক ঘণ্টা পর ইন্টারনেট ফিরলেও নাতি-নাতনি ট্যাব ছোঁয় না, আবদার করে—'আর একটা চাল আর আর একটা গল্প বলো না!'",
        attributeDeltas: {
          personalSatisfaction: 16,
          creativeDevelopment: 8,
          socialConnections: 8,
        },
        addSkills: ["Grandparent Storytelling"],
        setFlags: { ch8BelovedStoryteller: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Grandchild",
          role: "FAMILY",
          closenessDelta: 24,
          notesEn: "Will carry your stories and chessboard lessons for the rest of their life.",
          notesBn: "আপনার গল্প আর দাবার চাল সে সারা জীবন মনে রাখবে।",
        },
        delayedEffects: [],
      },
      {
        id: "make_paper_boats_and_cricket",
        labelEn: "Fold paper boats for the rainwater and teach them indoor corridor cricket",
        labelBn: "বৃষ্টির পানিতে কাগজের নৌকা বানানো আর বারান্দায় ইনডোর ক্রিকেট শেখান",
        outcomeEn:
          "You laugh harder than you have in years watching paper boats race along the veranda drain while gently bowling slow off-spin.",
        outcomeBn:
          "বারান্দার পানিতে কাগজের নৌকা ভাসানো আর মৃদু স্পিন বোলিং করতে গিয়ে বহু বছর পর প্রাণ খুলে হাসেন।",
        attributeDeltas: {
          personalSatisfaction: 15,
          availableTime: 4,
          personalFreedom: 6,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Grandchild",
          role: "FAMILY",
          closenessDelta: 20,
          notesEn: "Thinks you are the coolest playmate in the entire family.",
          notesBn: "পুরো পরিবারে আপনাকেই সবচেয়ে প্রিয় খেলার সাথী মনে করে।",
        },
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_campus_return_forty_years",
    chapter: 8,
    minAge: 62,
    maxAge: 78,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "nostalgic",
    illustrationKey: "mode-memories",
    titleEn: "Walking Back Through Campus Gates After 40 Years",
    titleBn: "চল্লিশ বছর পর পুরোনো ক্যাম্পাসে ফেরা",
    descriptionEn:
      "On a golden winter morning, you step back inside your old university or college grounds—Curzon Hall's red bricks, TSC's tea stalls, Rajshahi's Motihar greenery, or your hometown Zilla School corridor.",
    descriptionBn:
      "সোনালি শীতের সকালে চল্লিশ বছর পর আবার পা রাখেন প্রিয় ক্যাম্পাসে—কার্জন হলের লাল ইট, টিএসসির চায়ের আড্ডা, মতিহারের সবুজ চত্বর কিংবা নিজ জেলার স্কুলের বারান্দা।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["campus", "nostalgia", "memory", "youth"],
    choices: [
      {
        id: "sit_at_old_tea_bench_talk_to_students",
        labelEn: "Sit at the old canteen bench, buy tea for curious students, and listen to their dreams",
        labelBn: "পুরোনো ক্যান্টিনের বেঞ্চে বসে তরুণ শিক্ষার্থীদের চা খাইয়ে তাদের স্বপ্নের কথা শুনুন",
        outcomeEn:
          "Different phones, different clothes—yet the same restless hope shines in twenty-year-old eyes. You leave feeling reassured that Bangladesh's future is in earnest hands.",
        outcomeBn:
          "পোশাক আর ফোন বদলেছে, কিন্তু বিশ বছর বয়সী চোখে সেই একই স্বপ্ন আর চঞ্চলতা। নতুন প্রজন্মের চোখে আস্থা খুঁজে নিয়ে প্রশান্ত মনে ফেরেন।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 10,
          creativeDevelopment: 6,
        },
        financialDelta: {
          savingsBdt: -1500,
        },
        addSkills: [],
        setFlags: { ch8RevisitedCampus: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "walk_silently_remembering_youth",
        labelEn: "Walk slowly alone past your old classroom and hall room, thanking your younger self",
        labelBn: "পুরোনো শ্রেণিকক্ষ ও হলের বারান্দা দিয়ে একা হেঁটে নিজের তারুণ্যকে ধন্যবাদ জানান",
        outcomeEn:
          "You remember the nervous student who once stood here wondering if everything would turn out okay. Quietly you whisper back across forty years: 'You did just fine.'",
        outcomeBn:
          "চল্লিশ বছর আগে এই বারান্দায় দাঁড়িয়ে ভবিষ্যৎ নিয়ে উদ্বিগ্ন সেই তরুণ মানুষটার কথা মনে পড়ে। মনে মনে তাকে বলে ওঠেন—'তুমি দারুণ লড়েছ।'",
        attributeDeltas: {
          personalSatisfaction: 16,
          personalFreedom: 8,
        },
        addSkills: [],
        setFlags: { ch8RevisitedCampus: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_planting_mango_jackfruit",
    chapter: 8,
    minAge: 60,
    maxAge: 78,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "hopeful",
    illustrationKey: "chapter-legacy",
    titleEn: "Trees Whose Shade Belongs to Tomorrow",
    titleBn: "আগামী প্রজন্মের জন্য আম-কাঁঠালের চারা",
    descriptionEn:
      "At the start of Ashar monsoon, you hold healthy saplings of Himsagar mango, jackfruit, coconut, and scarlet krishnachura. A neighbor jokes: 'At our age, who knows who will eat fruit from these trees?'",
    descriptionBn:
      "আষাঢ়ের শুরুতে হাতে হিমসাগর আম, কাঁঠাল, নারকেল আর কৃষ্ণচূড়ার চারা। এক প্রতিবেশী হাসতে হাসতে বলেন—'আমাদের এই বয়সে গাছ লাগিয়ে ফল কে খাবে?'",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["trees", "nature", "legacy", "monsoon"],
    choices: [
      {
        id: "plant_orchard_with_grandchildren",
        labelEn: "Smile and reply 'My grandchildren and the birds!'—planting twenty trees together",
        labelBn: "হেসে বলুন—'আমার নাতি-নাতনি আর পাখিরা খাবে!'—সবাইকে নিয়ে বিশটি গাছ লাগান",
        outcomeEn:
          "Muddy hands, monsoon drizzle, and small children patting soil around saplings turn an ordinary morning into a living green prayer that will outlive you by a century.",
        outcomeBn:
          "কাদামাখা হাত, আষাঢ়ের ঝিরিঝিরি বৃষ্টি আর শিশুদের যত্নে রোপণ করা গাছগুলো শতাব্দী ধরে আপনার মমতার ছায়া বিলিয়ে যাবে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          creativeDevelopment: 6,
          socialConnections: 8,
          financialResources: -2,
        },
        financialDelta: {
          savingsBdt: -15000,
        },
        addSkills: ["Ecological Stewardship"],
        setFlags: { ch8PlantedLegacyTrees: true },
        ageStep: 3,
        isTurningPoint: false,
        milestone: {
          category: "legacy",
          titleEn: "Planted a Grove for Future Generations",
          titleBn: "আগামী প্রজন্মের জন্য ফলের বাগান রোপণ",
          summaryEn: "Left shade, fruit, and birdsong on Bangladeshi soil.",
          summaryBn: "বাংলার মাটিতে আগামী প্রজন্মের জন্য ছায়া, ফল আর পাখির আশ্রয় রেখে গেলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "line_village_road_with_shade_trees",
        labelEn: "Organize local youth to plant shade trees along the hot village school road",
        labelBn: "গ্রামের রোদে পোড়া স্কুলের রাস্তার দুই পাশে স্থানীয় তরুণদের নিয়ে ছায়াগাছ লাগান",
        outcomeEn:
          "Bamboo cages guard each sapling along the lane. Within years, travelers and schoolchildren walk beneath a cool green tunnel.",
        outcomeBn:
          "বাঁশের খাঁচায় ঘেরা চারাগুলো কয়েক বছরেই পথচারী ও স্কুলশিশুদের মাথার ওপর শীতল সবুজ ছাতা হয়ে ওঠে।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 14,
          financialResources: -3,
        },
        financialDelta: {
          savingsBdt: -25000,
        },
        addSkills: [],
        setFlags: { ch8PlantedLegacyTrees: true },
        ageStep: 3,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_eid_three_generations",
    chapter: 8,
    minAge: 62,
    maxAge: 88,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "celebratory",
    illustrationKey: "mode-memories",
    titleEn: "Three Generations Under One Eid Roof",
    titleBn: "একই ছাদের নিচে তিন প্রজন্মের ঈদ",
    descriptionEn:
      "Chand Raat arrives with the scent of lachcha semai, henna-stained little palms, and suitcases stacked by the doorway. Children and grandchildren have traveled from Dhaka, Chattogram, and abroad to spend Eid with you.",
    descriptionBn:
      "চাঁদরাতে লাচ্ছা সেমাইয়ের সুবাস, ছোট্ট হাতে মেহেদির রঙ আর দরজার পাশে সারি সারি সুটকেস। দেশ-বিদেশ থেকে সন্তান ও নাতি-নাতনিরা আপনার সাথে ঈদ করতে এসেছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["eid", "salami", "family_reunion", "generations"],
    choices: [
      {
        id: "hand_out_crisp_salami_and_cook_together",
        labelEn: "Hand out crisp new Taka notes as Salami and lead a joyful three-generation kitchen",
        labelBn: "নতুন কড়কড়ে টাকার সালামি দিন এবং তিন প্রজন্ম মিলে আনন্দে রান্নাবান্না করুন",
        outcomeEn:
          "Even grown-up children line up sheepishly for Salami from your hands. The house rings with overlapping voices until midnight—every bit of chaos feels like pure blessing.",
        outcomeBn:
          "বড় হয়ে যাওয়া সন্তানেরাও লাজুক হেসে আপনার হাত থেকে সালামি নিতে লাইনে দাঁড়ায়। মাঝরাত পর্যন্ত হাসি-গল্পের এই কোলাহলই আপনার জীবনের সেরা আশীর্বাদ।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 12,
          financialResources: -3,
        },
        financialDelta: {
          savingsBdt: -35000,
        },
        addSkills: [],
        setFlags: { ch8EidPatriarchMatriarch: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Whole Family",
          role: "FAMILY",
          closenessDelta: 22,
          notesEn: "Your home remains the warm center of gravity for the entire clan.",
          notesBn: "পুরো পরিবারের ভালোবাসার কেন্দ্রবিন্দু হয়ে আছেন আপনি।",
        },
        delayedEffects: [],
      },
      {
        id: "invite_lonely_neighbors_to_feast",
        labelEn: "Set extra plates for lonely elderly neighbors and household helpers' families too",
        labelBn: "নিঃসঙ্গ প্রবীণ প্রতিবেশী ও গৃহকর্মীদের পরিবারকেও ঈদের দাওয়াতে বসান",
        outcomeEn:
          "Your grandchildren watch quietly as you serve everyone with the same warmth and finest porcelain—learning hospitality without a single sermon.",
        outcomeBn:
          "সমান মর্যাদায় সবাইকে আপ্যায়ন করতে দেখে আপনার নাতি-নাতনিরা কোনো উপদেশ ছাড়াই বাঙালির আসল আতিথেয়তা শিখে নেয়।",
        attributeDeltas: {
          personalSatisfaction: 17,
          socialConnections: 15,
          financialResources: -4,
        },
        financialDelta: {
          savingsBdt: -45000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_reconciling_old_friend",
    chapter: 8,
    minAge: 64,
    maxAge: 84,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "relationship",
    emotionalTone: "bittersweet",
    illustrationKey: "mode-memories",
    titleEn: "A Phone Call Across Thirty Silent Years",
    titleBn: "ত্রিশ বছরের নীরবতা ভেঙে পুরোনো বন্ধুর ডাক",
    descriptionEn:
      "An unfamiliar landline number rings on a rainy afternoon. On the other end is a trembling, unmistakable voice—the close friend you parted ways with thirty years ago over pride and a foolish misunderstanding.",
    descriptionBn:
      "বৃষ্টিভেজা দুপুরে অচেনা নম্বর থেকে ফোন আসে। ওপাশে কাঁপা অথচ চেনা কণ্ঠ—ত্রিশ বছর আগে সামান্য অভিমান আর ভুল বোঝাবুঝিতে যে প্রিয় বন্ধুর সাথে কথা বন্ধ হয়ে গিয়েছিল।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["reconciliation", "forgiveness", "friendship", "peace"],
    choices: [
      {
        id: "invite_for_tea_and_forgive_completely",
        labelEn: "Say 'Come over for tea tomorrow—life is too short for old pride'",
        labelBn: "বলুন—'কালই চা খেতে এসো, পুরোনো অভিমান বয়ে বেড়ানোর জন্য জীবনটা বড্ড ছোট'",
        outcomeEn:
          "When you embrace at the gate, neither of you can even remember who was right in 1996. Two hours of laughter lift a thirty-year stone off both hearts.",
        outcomeBn:
          "গেটে দাঁড়িয়ে জড়িয়ে ধরার পর দুজনের কারোই মনে পড়ে না ত্রিশ বছর আগে কার দোষ বেশি ছিল। দুই ঘণ্টার হাসি-গল্পে বুকের ওপর থেকে বিশাল পাথর নেমে যায়।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 14,
          personalFreedom: 10,
        },
        addSkills: ["Deep Forgiveness"],
        setFlags: { ch8ReconciledOldFriend: true },
        ageStep: 2,
        isTurningPoint: true,
        relationshipDelta: {
          name: "Estranged Old Friend",
          role: "FRIEND",
          closenessDelta: 30,
          notesEn: "A healed friendship in old age tastes sweeter than youth itself.",
          notesBn: "শেষ বয়সে জোড়া লাগা পুরোনো বন্ধুত্ব তারুণ্যের চেয়েও মধুর।",
        },
        delayedEffects: [],
      },
      {
        id: "speak_warmly_and_wish_well",
        labelEn: "Talk warmly for an hour, let go of every grudge, and keep gentle occasional contact",
        labelBn: "এক ঘণ্টা আন্তরিকভাবে কথা বলে সব তিক্ততা মুছে ফেলুন এবং সৌজন্য বজায় রাখুন",
        outcomeEn:
          "Even if you live in different cities now, knowing there is zero bitterness left between you brings quiet comfort.",
        outcomeBn:
          "আলাদা শহরে থাকলেও মনের ভেতর আর কোনো তিক্ততা নেই—এই অনুভূতিই গভীর স্বস্তি দেয়।",
        attributeDeltas: {
          personalSatisfaction: 12,
          socialConnections: 8,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_preserving_family_albums",
    chapter: 8,
    minAge: 63,
    maxAge: 85,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "nostalgic",
    illustrationKey: "mode-memories",
    titleEn: "The Tin Trunk of Black-and-White Photographs",
    titleBn: "টিনের ট্রাঙ্কে পুরোনো সাদাকালো অ্যালবাম",
    descriptionEn:
      "Inside an old camphor-scented tin trunk lie sepia studio portraits from New Market, faded Eid greeting cards, handwritten inland letters, and yellowing wedding snaps. Soon only you will know every face's name.",
    descriptionBn:
      "কর্পূরের গন্ধমাখা পুরোনো টিনের ট্রাঙ্কে আছে নিউমার্কেটের স্টুডিওর সাদাকালো ছবি, বিবর্ণ ঈদ কার্ড, হাতে লেখা ইনল্যান্ড চিঠি আর বিয়ের অ্যালবাম। কিছুদিন পর এই মানুষগুলোর নাম কেবল আপনারই মনে থাকবে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["photographs", "archive", "family_tree", "memories"],
    choices: [
      {
        id: "digitize_and_annotate_archive",
        labelEn: "Sit with a grandchild to scan every photo, label each name, and draw a family tree",
        labelBn: "নাতি-নাতনির সাথে বসে প্রতিটি ছবি স্ক্যান করে নাম-পরিচয় ও বংশলতিকা লিখে রাখুন",
        outcomeEn:
          "Between scanning portraits and explaining who 'Choto Chacha' and 'Nani's elder sister' were, history turns from dusty paper into living kinship shared across the whole family.",
        outcomeBn:
          "ছোট চাচা আর নানির বড় বোনের গল্প বলতে বলতে প্রতিটি ছবি স্ক্যান করায় পুরোনো ইতিহাস পুরো পরিবারের জীবন্ত উত্তরাধিকারে পরিণত হয়।",
        attributeDeltas: {
          creativeDevelopment: 12,
          personalSatisfaction: 15,
          technicalExperience: 5,
          socialConnections: 10,
        },
        financialDelta: {
          savingsBdt: -12000,
        },
        addSkills: ["Family Archiving"],
        setFlags: { ch8PreservedFamilyArchive: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Grandchild",
          role: "FAMILY",
          closenessDelta: 16,
          notesEn: "Fascinated to see your twenty-year-old self in bell-bottoms and saris.",
          notesBn: "আপনার বিশ বছর বয়সের সাদাকালো ছবি দেখে দারুণ বিস্মিত ও আনন্দিত।",
        },
        delayedEffects: [],
      },
      {
        id: "curate_printed_memory_box",
        labelEn: "Hand-write dates and tiny stories on the back of each photograph in archival albums",
        labelBn: "প্রতিটি ছবির পেছনে নিজ হাতে তারিখ ও ছোট্ট গল্প লিখে নতুন অ্যালবামে সাজিয়ে রাখুন",
        outcomeEn:
          "Your tidy handwriting on the reverse of every faded print becomes a tactile keepsake future generations can hold in their palms.",
        outcomeBn:
          "প্রতিটি ছবির উল্টো পিঠে আপনার পরিচ্ছন্ন হাতের লেখা ভবিষ্যৎ প্রজন্মের জন্য স্পর্শযোগ্য স্মৃতিচিহ্ন হয়ে থাকবে।",
        attributeDeltas: {
          personalSatisfaction: 13,
          creativeDevelopment: 8,
        },
        financialDelta: {
          savingsBdt: -6000,
        },
        addSkills: [],
        setFlags: { ch8PreservedFamilyArchive: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_padma_meghna_boat_journey",
    chapter: 8,
    minAge: 61,
    maxAge: 80,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "chapter-legacy",
    titleEn: "Twilight Across the Padma and Meghna",
    titleBn: "পদ্মা-মেঘনার বুকে গোধূলির নৌকাভ্রমণ",
    descriptionEn:
      "On a tranquil autumn afternoon, you step onto a slow wooden country boat—or the open deck of a southern river steamer—as the sun melts into copper across the vast Padma or Meghna.",
    descriptionBn:
      "শরতের এক শান্ত বিকেলে আপনি উঠে বসেন ধীরগতির নৌকায় কিংবা দক্ষিণাঞ্চলের স্টিমারের খোলা ডেকে। বিশাল পদ্মা বা মেঘনার বুকে সূর্য গলে তামাটে আলো ছড়াচ্ছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["padma", "meghna", "river", "bhatiali", "serenity"],
    choices: [
      {
        id: "sail_and_listen_to_bhatiali",
        labelEn: "Sit by the prow listening to the boatman hum Bhatiali and watch white kashful drift past",
        labelBn: "নৌকার গলুইয়ে বসে মাঝির ভাটিয়ালি গান শুনুন আর তীরের কাশফুল দেখুন",
        outcomeEn:
          "Like the river itself, a human life gathers tributaries, shifts banks, and flows unhurriedly toward the sea. A vast stillness settles inside your chest.",
        outcomeBn:
          "নদীর মতোই মানুষের জীবনও নানা বাঁক পেরিয়ে শান্তভাবে সাগরের দিকে বয়ে যায়। আপনার বুকের ভেতর এক গভীর প্রশান্তি নেমে আসে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          personalFreedom: 12,
          creativeDevelopment: 8,
        },
        financialDelta: {
          savingsBdt: -10000,
        },
        addSkills: [],
        setFlags: { ch8RiverSerenity: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "bring_old_friends_on_steamer_trip",
        labelEn: "Take two lifelong friends on an overnight Barishal steamer deck trip with tea and hilsa",
        labelBn: "দুজন পুরোনো বন্ধুকে নিয়ে চা আর ইলিশ ভাজা খেতে খেতে বরিশাল স্টিমার ভ্রমণে যান",
        outcomeEn:
          "Sharing hot ilish-bhaja and midnight stars on the open deck feels like stealing one last golden weekend from your twenties.",
        outcomeBn:
          "খোলা ডেকে তারার নিচে গরম ইলিশ ভাজা আর বন্ধুদের আড্ডা যেন তারুণ্যের সেই সোনালি দিনগুলোকেই ফিরিয়ে আনে।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 14,
          personalFreedom: 8,
        },
        financialDelta: {
          savingsBdt: -18000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Lifelong Friends",
          role: "FRIEND",
          closenessDelta: 18,
          notesEn: "A twilight voyage you will joke about for the rest of your years.",
          notesBn: "বাকি জীবন মনে রাখার মতো এক অসাধারণ নদীভ্রমণ।",
        },
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_passing_on_craft",
    chapter: 8,
    minAge: 62,
    maxAge: 80,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "Handing Down a Lifetime's Craft",
    titleBn: "সারা জীবনের দক্ষতা নতুন হাতে তুলে দেওয়া",
    descriptionEn:
      "A patient young apprentice—whether in engineering intuition, embroidery, classical sitar, woodcraft, or accounting ethics—asks to learn the subtle nuances you spent forty years mastering.",
    descriptionBn:
      "একজন আগ্রহী তরুণ-তরুণী—তা প্রকৌশল, সূচিশিল্প, শাস্ত্রীয় সংগীত, কাঠের কাজ বা নৈতিক হিসাবরক্ষণ যাই হোক—আপনার চল্লিশ বছরের অর্জিত সূক্ষ্ম দক্ষতা শিখতে চায়।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["craft", "apprentice", "wisdom", "mentorship"],
    choices: [
      {
        id: "mentor_apprentice_freely",
        labelEn: "Teach everything openly without holding back a single trade secret",
        labelBn: "কোনো কৌশল গোপন না রেখে উদারমনে সারা জীবনের শিক্ষা তুলে দিন",
        outcomeEn:
          "Watching your apprentice surpass one of your own old techniques brings not envy, but a pure, unmistakable pride that your craft will endure.",
        outcomeBn:
          "শিষ্যকে আপনার নিজের পুরোনো কৌশলও ছাড়িয়ে যেতে দেখে ঈর্ষা নয়, বরং নির্মল গর্ব হয়—আপনার শিল্প বেঁচে থাকবে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 12,
          creativeDevelopment: 10,
          careerExperience: 6,
        },
        addSkills: ["Master Mentorship"],
        setFlags: { ch8PassedOnCraft: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Passed on a Lifetime's Craft",
          titleBn: "নতুন প্রজন্মে শিল্প-দক্ষতার উত্তরাধিকার",
          summaryEn: "Trained a worthy torchbearer to carry forward forty years of mastery.",
          summaryBn: "চল্লিশ বছরের অর্জিত দক্ষতা যোগ্য উত্তরসূরির হাতে তুলে দিলেন।",
        },
        relationshipDelta: {
          name: "Apprentice",
          role: "MENTOR",
          closenessDelta: 24,
          notesEn: "Honors you as their Ustad for life.",
          notesBn: "আজীবন আপনাকে নিজের ওস্তাদ হিসেবে শ্রদ্ধা করে।",
        },
        delayedEffects: [],
      },
      {
        id: "publish_free_bangla_guidebook",
        labelEn: "Record a clear, free Bangla handbook and video lessons for hundreds of learners",
        labelBn: "শত শত শিক্ষার্থীর জন্য সহজ বাংলায় বিনামূল্যে নির্দেশিকা ও ভিডিও তৈরি করুন",
        outcomeEn:
          "Your practical notes travel to polytechnic hostels and small workshops from Dinajpur to Cox's Bazar.",
        outcomeBn:
          "দিনাজপুর থেকে কক্সবাজার—দেশের নানা প্রান্তের কারিগরি শিক্ষার্থীদের হাতে পৌঁছে যায় আপনার সহজবোধ্য বাংলা নির্দেশিকা।",
        attributeDeltas: {
          educationExperience: 12,
          creativeDevelopment: 10,
          personalSatisfaction: 14,
        },
        addSkills: ["Knowledge Documentation"],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_road_not_taken_peace",
    chapter: 8,
    minAge: 65,
    maxAge: 88,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "bittersweet",
    illustrationKey: "mode-memories",
    titleEn: "Peace With the Road Not Taken",
    titleBn: "না-হাঁটা পথটির সাথে শান্ত মীমাংসা",
    descriptionEn:
      "On a quiet twilight evening, thoughts drift back to the great 'what ifs' of your youth—the scholarship never taken, the city left behind, the unspoken goodbye. You sit with those parallel versions of yourself.",
    descriptionBn:
      "নীরব গোধূলিতে মনে ভেসে ওঠে জীবনের বড় 'যদি'গুলো—না-নেওয়া বৃত্তি, ছেড়ে আসা শহর কিংবা না-বলা বিদায়। নিজের সেই সমান্তরাল জীবনগুলোর মুখোমুখি হয়ে চুপচাপ বসে থাকেন।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["reflection", "parallel_life", "peace", "gratitude"],
    choices: [
      {
        id: "bless_both_roads_with_gratitude",
        labelEn: "Smile gently at the unlived lives and thank the road that gave you the people you love",
        labelBn: "না-কাটানো জীবনগুলোর দিকে মৃদু হেসে তাকান এবং প্রিয়জনদের এনে দেওয়া পথটিকে ধন্যবাদ জানান",
        outcomeEn:
          "You realize no single life can hold every bloom, yet this imperfect, hard-won life gave you laughter, resilience, and love you would never trade.",
        outcomeBn:
          "বুঝতে পারেন, একটি জীবনে সব ফুল ফোটে না; তবু এই অসম্পূর্ণ, সংগ্রামী জীবন আপনাকে যে ভালোবাসা আর মানুষগুলো দিয়েছে, তা কোনো কিছুর বিনিময়ে বদলাতে চান না।",
        attributeDeltas: {
          personalSatisfaction: 18,
          personalFreedom: 14,
          creativeDevelopment: 6,
        },
        addSkills: ["Serene Acceptance"],
        setFlags: { ch8PeaceWithPast: true },
        ageStep: 3,
        isTurningPoint: true,
        delayedEffects: [],
      },
      {
        id: "write_a_poem_to_alternate_self",
        labelEn: "Write a short Bangla letter to your parallel self and tuck it inside your diary",
        labelBn: "আপনার সমান্তরাল আমিকে উদ্দেশ্য করে ডায়েরিতে একটি ছোট্ট বাংলা চিঠি লিখুন",
        outcomeEn:
          "Putting wonder into ink transforms longing into tender poetry. You close the diary with a light heart.",
        outcomeBn:
          "অপূর্ণতার কৌতূহল কাগজে লিখতেই তা মধুর কবিতায় বদলে যায়। হালকা মনে ডায়েরিটি বন্ধ করেন।",
        attributeDeltas: {
          creativeDevelopment: 12,
          personalSatisfaction: 14,
          personalFreedom: 8,
        },
        addSkills: [],
        setFlags: { ch8PeaceWithPast: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_morning_adda_tea_stall",
    chapter: 8,
    minAge: 60,
    maxAge: 82,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "relationship",
    emotionalTone: "celebratory",
    illustrationKey: "chapter-legacy",
    titleEn: "The Corner Tea-Stall Parliament",
    titleBn: "মোড়ের চায়ের দোকানে প্রবীণদের আড্ডা",
    descriptionEn:
      "Every morning at 7:30 AM, a spirited band of retired bank managers, poets, doctors, and shopkeepers gathers on wooden benches at the para tea stall to debate Bangladesh cricket, inflation, and Rabindranath.",
    descriptionBn:
      "প্রতিদিন সকাল সাড়ে সাতটায় পাড়ার মোড়ের চায়ের দোকানে কাঠের বেঞ্চে জমে ওঠে অবসরপ্রাপ্ত ব্যাংকার, কবি, চিকিৎসক ও ব্যবসায়ীদের আসর—বিষয় ক্রিকেট, বাজারদর আর রবীন্দ্রনাথ।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["adda", "tea_stall", "friendship", "community"],
    choices: [
      {
        id: "become_heart_of_morning_adda",
        labelEn: "Become a joyful regular—keeping debates witty, kind, and welcoming to newcomers",
        labelBn: "নিয়মিত যোগ দিন এবং রসবোধ ও আন্তরিকতায় আড্ডাটি সবার জন্য প্রাণবন্ত রাখুন",
        outcomeEn:
          "Doctors say loneliness ages the heart faster than anything. Your daily tea-stall parliament keeps you laughing, sharp, and watched over by ten caring friends.",
        outcomeBn:
          "একাকীত্বের চেয়ে বড় রোগ নেই। প্রতিদিনের এই চায়ের আড্ডা আপনাকে হাসিখুশি, চনমনে আর দশজন দরদি বন্ধুর ছায়ায় রাখে।",
        attributeDeltas: {
          socialConnections: 16,
          personalSatisfaction: 14,
          availableTime: 4,
        },
        financialDelta: {
          monthlyExpenseBdt: 2500,
        },
        addSkills: ["Art of Adda"],
        setFlags: { ch8MorningAddaRegular: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Tea-Stall Friends",
          role: "FRIEND",
          closenessDelta: 20,
          notesEn: "If you miss one morning, two of them ring your doorbell to check your health.",
          notesBn: "একদিন না এলেই দুজন বন্ধু বাসায় এসে আপনার কুশল জেনে যায়।",
        },
        delayedEffects: [],
      },
      {
        id: "host_rotating_veranda_tea",
        labelEn: "Invite the group to your veranda once a week for homemade muri-chanachur and tea",
        labelBn: "সপ্তাহে একদিন সবাইকে নিজের বারান্দায় মুড়ি-চানাচুর আর চায়ের দাওয়াত দিন",
        outcomeEn:
          "Your veranda becomes the neighborhood's favorite Wednesday sanctuary of gentle humor and honest companionship.",
        outcomeBn:
          "প্রতি বুধবার আপনার বারান্দা হয়ে ওঠে মহল্লার সবচেয়ে প্রিয় হাসি-গল্পের ঠিকানা।",
        attributeDeltas: {
          socialConnections: 14,
          personalSatisfaction: 13,
        },
        financialDelta: {
          monthlyExpenseBdt: 3500,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_winter_pitha_village_gathering",
    chapter: 8,
    minAge: 61,
    maxAge: 85,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "celebratory",
    illustrationKey: "mode-memories",
    titleEn: "Misty Poush Morning & Steaming Bhapa Pitha",
    titleBn: "পৌষের কুয়াশা আর ভাপা পিঠার আসর",
    descriptionEn:
      "Thick winter mist blankets the courtyard at dawn. Fresh khejur gur (date-palm jaggery) arrives from Jashore, and the warmth of a clay chula invites everyone to wrap up in shawls.",
    descriptionBn:
      "ভোরবেলা ঘন কুয়াশায় ঢাকা আঙিনা। যশোর থেকে এসেছে খাঁটি খেজুরের গুড়; মাটির চুলার উষ্ণতা আর চাদর মুড়ি দিয়ে পিঠা খাওয়ার আমেজ ছড়িয়ে পড়েছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["pitha", "winter", "poush", "tradition"],
    choices: [
      {
        id: "host_courtyard_pitha_morning",
        labelEn: "Host an open courtyard Pitha morning with bhapa, chitoi, and patishapta for family and neighbors",
        labelBn: "পরিবার ও প্রতিবেশীদের নিয়ে ভাপা, চিতই আর পাটিসাপটা পিঠার শীতের আসর বসান",
        outcomeEn:
          "Steam rises into the cold blue sky as children lick warm jaggery off their fingers. Even city-born grandchildren fall in love with winter in Bengal.",
        outcomeBn:
          "শীতের নীল আকাশে পিঠার ভাপ ওঠে আর শিশুরা আঙুল চেটে খেজুর গুড় খায়। শহরে বড় হওয়া নাতি-নাতনিরাও বাংলার শীতের প্রেমে পড়ে যায়।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 14,
          creativeDevelopment: 6,
          financialResources: -2,
        },
        financialDelta: {
          savingsBdt: -18000,
        },
        addSkills: [],
        setFlags: { ch8PithaHost: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "send_pitha_baskets_around_para",
        labelEn: "Prepare neat bowls of dudh-puli and send them to neighbors, guards, and old friends",
        labelBn: "দুধপুলি ও পাটিসাপটা বানিয়ে প্রতিবেশী, দারোয়ান আর পুরোনো বন্ধুদের বাড়ি পাঠান",
        outcomeEn:
          "The classic Bangladeshi custom of exchanging steel tiffin carriers of homemade winter sweets sparks warm phone calls all evening.",
        outcomeBn:
          "স্টিলের টিফিন ক্যারিয়ারে করে শীতের পিঠা পাঠানোর চিরচেনা বাঙালি রীতি সন্ধ্যা জুড়ে সবার আন্তরিক ফোনে ঘর ভরিয়ে দেয়।",
        attributeDeltas: {
          personalSatisfaction: 13,
          socialConnections: 12,
        },
        financialDelta: {
          savingsBdt: -10000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_visiting_children_abroad",
    chapter: 8,
    minAge: 62,
    maxAge: 79,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "bittersweet",
    illustrationKey: "chapter-legacy",
    titleEn: "Three Months in a Quiet Foreign Suburb",
    titleBn: "বিদেশে সন্তানের বাসায় তিন মাস",
    descriptionEn:
      "You fly overseas to spend summer with your child and grandchildren. The parks are spotless and hugs are plentiful, yet on silent weekday afternoons you ache for the familiar Dhaka Azan, rickshaw bells, and Bangla chatter.",
    descriptionBn:
      "সন্তান ও নাতি-নাতনিদের সাথে গ্রীষ্ম কাটাতে বিদেশে এসেছেন। পার্কগুলো ঝকঝকে আর ভালোবাসার কমতি নেই, তবু কাজের দিনের নিস্তব্ধ দুপুরে দেশের আজান, রিকশার টুংটাং আর বাংলা আড্ডার জন্য মন কাঁদে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["diaspora", "visiting_abroad", "homesickness", "family"],
    choices: [
      {
        id: "cherish_visit_then_return_rooted",
        labelEn: "Fill their freezer with homemade curries, savor every hug, and return proudly to your own home",
        labelBn: "ঘরোয়া রান্নায় ওদের ফ্রিজ ভরিয়ে আর নাতি-নাতনিদের আদর নিয়ে স্বসম্মানে দেশে ফিরুন",
        outcomeEn:
          "You realize loving your children doesn't mean losing your independence. Returning to your own Bangladeshi veranda feels twice as sweet after a joyful three-month stay.",
        outcomeBn:
          "বুঝতে পারেন সন্তানদের ভালোবাসা মানে নিজের স্বাধীনতা হারানো নয়। তিন মাসের মধুর সফর শেষে নিজের চেনা বারান্দায় ফেরা আরও মধুময় লাগে।",
        attributeDeltas: {
          personalSatisfaction: 14,
          personalFreedom: 12,
          socialConnections: 6,
          financialResources: -4,
        },
        financialDelta: {
          savingsBdt: -140000,
        },
        addSkills: ["Cross-Border Grandparenting"],
        setFlags: { ch8VisitedAbroadHappily: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Child Abroad",
          role: "FAMILY",
          closenessDelta: 18,
          notesEn: "Treasured watching you walk the grandkids to the park each morning.",
          notesBn: "প্রতি সকালে নাতি-নাতনিদের নিয়ে পার্কে হাঁটার স্মৃতি ওদের মন ভরিয়ে রাখল।",
        },
        delayedEffects: [],
      },
      {
        id: "befriend_local_bengali_seniors_abroad",
        labelEn: "Join the local expatriate Bengali seniors' park walk and make the visit feel like home",
        labelBn: "বিদেশের স্থানীয় প্রবাসী বাঙালি প্রবীণদের হাঁটার দলে মিশে প্রবাসেই স্বদেশ খুঁজুন",
        outcomeEn:
          "Over thermoses of cardamom tea on foreign park benches, you trade stories with fellow elders from Sylhet, Barishal, and Dhaka—discovering Bengal lives wherever Bengalis gather.",
        outcomeBn:
          "বিদেশের পার্কের বেঞ্চে ফ্লাস্কের এলাচ-চা খেতে খেতে সিলেট, বরিশাল আর ঢাকার প্রবীণদের সাথে আড্ডা জমে; বুঝতে পারেন বাঙালি যেখানে, বাংলাও সেখানে।",
        attributeDeltas: {
          personalSatisfaction: 13,
          socialConnections: 12,
          personalFreedom: 6,
        },
        financialDelta: {
          savingsBdt: -120000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_senior_advisory_board",
    chapter: 8,
    minAge: 60,
    maxAge: 72,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "career",
    emotionalTone: "hopeful",
    illustrationKey: "chapter-legacy",
    titleEn: "Invited to the Ethics & Advisory Council",
    titleBn: "উপদেষ্টা পরিষদে সম্মানজনক আমন্ত্রণ",
    descriptionEn:
      "A hospital trust, university syndicate, or clean-tech company invites you to join its advisory board—four meetings a year, modest honorarium, and a real chance to protect good governance.",
    descriptionBn:
      "একটি হাসপাতাল ট্রাস্ট, বিশ্ববিদ্যালয় কমিটি বা তরুণ প্রতিষ্ঠান আপনাকে উপদেষ্টা পরিষদে আমন্ত্রণ জানিয়েছে—বছরে চারটি সভা, সম্মানজনক সম্মানী আর সুশাসন রক্ষার সুযোগ।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["advisory", "governance", "respect", "post_retirement"],
    choices: [
      {
        id: "join_as_independent_conscience",
        labelEn: "Accept on one condition: your voice stays independent and transparent",
        labelBn: "স্বাধীন ও স্বচ্ছ মতামত দেওয়ার শর্তে উপদেষ্টা পদে যোগ দিন",
        outcomeEn:
          "With nothing left to fear or chase in your career, your calm, fearless integrity becomes the board's greatest asset.",
        outcomeBn:
          "কর্মজীবনে আর হারানোর বা পাওয়ার কিছু না থাকায় আপনার নির্ভীক সততাই পরিষদের সবচেয়ে বড় শক্তি হয়ে ওঠে।",
        attributeDeltas: {
          careerExperience: 8,
          socialConnections: 10,
          personalSatisfaction: 12,
          financialResources: 6,
        },
        financialDelta: {
          monthlyIncomeBdt: 25000,
        },
        addSkills: ["Board Stewardship"],
        setFlags: { ch8TrustedAdvisor: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "decline_politely_guard_peace",
        labelEn: "Decline warmly and recommend a sharp mid-career successor instead",
        labelBn: "বিনয়ের সাথে না করে একজন যোগ্য মধ্যবয়সী উত্তরসূরির নাম সুপারিশ করুন",
        outcomeEn:
          "Stepping back so the next generation can lead earns admiration—and keeps your calendar delightfully free.",
        outcomeBn:
          "নতুন প্রজন্মকে নেতৃত্বের সুযোগ করে দেওয়ায় সবাই আপনাকে শ্রদ্ধা করে, আর আপনার সময়ও সম্পূর্ণ নিজের থাকে।",
        attributeDeltas: {
          personalFreedom: 12,
          availableTime: 10,
          personalSatisfaction: 10,
          socialConnections: 6,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_gentle_health_routine",
    chapter: 8,
    minAge: 64,
    maxAge: 84,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "challenge",
    emotionalTone: "reflective",
    illustrationKey: "chapter-legacy",
    titleEn: "Listening Gently to an Aging Body",
    titleBn: "বয়সের শরীরের যত্ন ও শৃঙ্খলা",
    descriptionEn:
      "Stiff morning knees, stronger reading glasses, and a gentle reminder from your cardiologist signal that your body now asks for patience rather than bravado.",
    descriptionBn:
      "সকালে হাঁটুর জড়তা, চশমার পাওয়ার বাড়া আর চিকিৎসকের স্নেহময় পরামর্শ মনে করিয়ে দেয়—শরীর এখন জেদ নয়, ধৈর্য আর নিয়মিত যত্ন চায়।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["health", "aging", "wellness", "discipline"],
    choices: [
      {
        id: "adopt_gentle_mobility_and_diet",
        labelEn: "Start morning stretching, unhurried evening walks, and regular checkups without stubbornness",
        labelBn: "একগুঁয়েমি ছেড়ে সকালের হালকা ব্যায়াম, হাঁটা ও নিয়মিত স্বাস্থ্য পরীক্ষা মেনে চলুন",
        outcomeEn:
          "By respecting your body's signals instead of fighting them, you stay independent on your own two feet well into your golden years.",
        outcomeBn:
          "শরীরের সংকেতকে সম্মান জানানোয় শেষ বয়স পর্যন্ত নিজের পায়ে হেঁটে স্বাচ্ছন্দ্যে চলতে পারেন।",
        attributeDeltas: {
          personalSatisfaction: 12,
          personalFreedom: 10,
          availableTime: 6,
        },
        financialDelta: {
          monthlyExpenseBdt: 5000,
        },
        addSkills: ["Longevity Care"],
        setFlags: { ch8HealthyElder: true },
        ageStep: 3,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "join_senior_yoga_or_laughing_club",
        labelEn: "Join the sunrise breathing and laughter club at Dhanmondi Lake or your local park",
        labelBn: "ধানমন্ডি লেক বা স্থানীয় পার্কের ভোরের শ্বাস-প্রশ্বাস ও হাসির দলে যোগ দিন",
        outcomeEn:
          "Deep pranayama, gentle stretching, and shared jokes under green trees turn healthcare into the happiest hour of your day.",
        outcomeBn:
          "গাছের ছায়ায় প্রাণায়াম আর প্রবীণ বন্ধুদের সাথে প্রাণখোলা হাসি স্বাস্থ্যচর্চাকে দিনের সবচেয়ে আনন্দের ঘণ্টায় পরিণত করে।",
        attributeDeltas: {
          personalSatisfaction: 14,
          socialConnections: 12,
          personalFreedom: 8,
        },
        addSkills: [],
        setFlags: { ch8HealthyElder: true },
        ageStep: 3,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_learning_new_at_seventy",
    chapter: 8,
    minAge: 66,
    maxAge: 82,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "education",
    emotionalTone: "hopeful",
    illustrationKey: "chapter-legacy",
    titleEn: "A Beginner Again at Seventy",
    titleBn: "সত্তরে নতুন করে শিক্ষার্থী হওয়া",
    descriptionEn:
      "People often say 'it is too late to learn new things after sixty-five.' Yet curiosity still hums inside you—watercolor painting, tabla rhythms, gardening botany, or editing short family films.",
    descriptionBn:
      "অনেকেই বলেন পঁয়ষট্টির পর নতুন কিছু শেখার বয়স থাকে না। তবু আপনার মনে কৌতূহল জাগে—জলরঙ আঁকা, তবলা বাজানো, উদ্ভিদবিজ্ঞান কিংবা পারিবারিক ভিডিও সম্পাদনা শেখার।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["lifelong_learning", "curiosity", "creativity", "joy"],
    choices: [
      {
        id: "pick_up_watercolor_or_instrument",
        labelEn: "Buy fresh brushes or a tabla and laugh joyfully at your clumsy first attempts",
        labelBn: "নতুন রঙতুলি বা তবলা কিনে আনন্দে কাঁচা হাতের চর্চা শুরু করুন",
        outcomeEn:
          "Being a beginner with zero ego makes you feel astonishingly young. Your slightly crooked watercolor of a Bengal river boat becomes your grandchild's favorite framed art.",
        outcomeBn:
          "অহংকারহীন নতুন শিক্ষার্থী হয়ে ওঠা আপনাকে অদ্ভুতভাবে তরুণ করে তোলে। আপনার আঁকা বাংলার নৌকার জলরঙ ছবি নাতি-নাতনির ঘরের প্রিয় ফ্রেম হয়ে ওঠে।",
        attributeDeltas: {
          creativeDevelopment: 16,
          personalSatisfaction: 15,
          educationExperience: 8,
        },
        financialDelta: {
          savingsBdt: -12000,
        },
        addSkills: ["Late-Life Artistry"],
        setFlags: { ch8SeventyBeginner: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "audit_university_literature_or_history",
        labelEn: "Attend open lectures on Bengal history, astronomy, and philosophy at the cultural center",
        labelBn: "সাংস্কৃতিক কেন্দ্রে বাংলার ইতিহাস, জ্যোতির্বিজ্ঞান ও দর্শনের উন্মুক্ত বক্তৃতায় যোগ দিন",
        outcomeEn:
          "Without exams or grades, learning returns to pure wonder. Young attendees adore debating history with someone who lived through it.",
        outcomeBn:
          "পরীক্ষা আর নম্বরের চাপ ছাড়াই শেখা আবার নির্মল বিস্ময়ে ফিরে আসে। তরুণ শ্রোতারা আপনার কাছ থেকে জীবন্ত ইতিহাস শুনতে ভালোবাসে।",
        attributeDeltas: {
          educationExperience: 12,
          socialConnections: 10,
          personalSatisfaction: 14,
        },
        addSkills: ["Lifelong Scholarship"],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_monsoon_veranda_music",
    chapter: 8,
    minAge: 62,
    maxAge: 86,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "nostalgic",
    illustrationKey: "mode-memories",
    titleEn: "Ashar Rain, Khichuri & Old Records",
    titleBn: "আষাঢ়ের বৃষ্টি, খিচুড়ি আর পুরোনো গান",
    descriptionEn:
      "Dark Shrabon clouds roll over the skyline and rain sheets down the balcony grille. The aroma of bhuna khichuri and fried eggplant drifts from the kitchen while timeless Rabindra Sangeet plays softly.",
    descriptionBn:
      "আকাশ কালো করে শ্রাবণের ঝুম বৃষ্টি নেমেছে। রান্নাঘর থেকে ভুনা খিচুড়ি আর বেগুন ভাজার ঘ্রাণ ভেসে আসছে, আর মৃদু স্বরে বাজছে চিরচেনা রবীন্দ্রসংগীত।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["monsoon", "music", "khichuri", "nostalgia"],
    choices: [
      {
        id: "call_children_and_hum_together",
        labelEn: "Pour ginger tea, call loved ones just to hear their voices, and hum along to the rain",
        labelBn: "আদা-চা হাতে নিয়ে প্রিয়জনদের ফোন করে খোঁজ নিন এবং বৃষ্টির সুরে গান গুনগুন করুন",
        outcomeEn:
          "You need no grand occasion to celebrate being alive. Rain on Bengal leaves, warm khichuri, and the voices of loved ones feel like heaven enough.",
        outcomeBn:
          "বেঁচে থাকার আনন্দ উদযাপন করতে বড় উপলক্ষ লাগে না। বাংলার বৃষ্টি, গরম খিচুড়ি আর প্রিয়জনদের কণ্ঠস্বরই স্বর্গীয় প্রশান্তি দেয়।",
        attributeDeltas: {
          personalSatisfaction: 14,
          creativeDevelopment: 6,
          socialConnections: 6,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "invite_neighbor_couple_for_khichuri",
        labelEn: "Invite the quiet elderly couple next door to share hot khichuri and old songs",
        labelBn: "পাশের ফ্ল্যাটের নিঃসঙ্গ প্রবীণ দম্পতিকে গরম খিচুড়ি আর গানের আড্ডায় ডাকুন",
        outcomeEn:
          "Rainy afternoons can feel heavy when a home is quiet; your spontaneous invitation turns a gloomy Tuesday into sparkling warmth for everyone.",
        outcomeBn:
          "নিঃসঙ্গ ঘরে বৃষ্টির দুপুর ভারী হয়ে ওঠে; আপনার অপ্রত্যাশিত আমন্ত্রণ সবার জন্য দিনটিকে উষ্ণ আনন্দে ভরিয়ে তোলে।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 12,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Neighbors",
          role: "COMMUNITY",
          closenessDelta: 16,
          notesEn: "Shared a magical monsoon afternoon of songs and laughter.",
          notesBn: "বর্ষার দুপুরে গান আর খিচুড়ির অবিস্মরণীয় আড্ডা।",
        },
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_will_and_fair_stewardship",
    chapter: 8,
    minAge: 65,
    maxAge: 84,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "reflective",
    illustrationKey: "chapter-legacy",
    titleEn: "Leaving Clarity Instead of Disputes",
    titleBn: "বিবাদের বদলে স্বচ্ছ উত্তরাধিকার",
    descriptionEn:
      "You have seen too many loving Bangladeshi families torn apart in courtrooms over unspoken property wishes. While your mind is clear and calm, you decide to settle your affairs transparently.",
    descriptionBn:
      "অস্পষ্ট সম্পত্তি-বণ্টনের কারণে অনেক ভালোবাসার পরিবারকে আদালতের বারান্দায় ভেঙে পড়তে দেখেছেন। সুস্থ ও সচেতন থাকা অবস্থাতেই সবকিছু স্বচ্ছভাবে গুছিয়ে রাখার সিদ্ধান্ত নেন।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["will", "estate", "fairness", "wisdom"],
    choices: [
      {
        id: "transparent_family_will_and_charity",
        labelEn: "Draft a fair legal will with all children present, setting aside a portion for charity",
        labelBn: "সন্তানদের সামনে ন্যায্য উইল সম্পন্ন করুন এবং একটি অংশ জনকল্যাণে বরাদ্দ রাখুন",
        outcomeEn:
          "Speaking openly removes secrecy and suspicion forever. Your children embrace you with tears—relieved not about money, but that their sibling bond is safeguarded.",
        outcomeBn:
          "খোলামেলা আলোচনায় সব গোপনীয়তা ও সন্দেহ দূর হয়। ভাইবোনদের সম্পর্ক সুরক্ষিত করে দেওয়ায় সন্তানেরা অশ্রুসিক্ত কৃতজ্ঞতায় আপনাকে জড়িয়ে ধরে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 10,
          personalFreedom: 10,
          financialResources: 2,
        },
        financialDelta: {
          savingsBdt: -25000,
        },
        addSkills: ["Wise Stewardship"],
        setFlags: { ch8ClearWillCompleted: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "family",
          titleEn: "Secured Family Harmony for Generations",
          titleBn: "পরিবারের ঐক্য ও স্বচ্ছ উত্তরাধিকার নিশ্চিতকরণ",
          summaryEn: "Left clear deeds, fair shares, and charitable purpose.",
          summaryBn: "স্বচ্ছ দলিল, ন্যায্য বণ্টন ও জনকল্যাণমূলক উইল সম্পন্ন করলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "gift_keepsakes_and_savings_early",
        labelEn: "Keep your lifelong medical reserve safe, and distribute cherished keepsakes while alive",
        labelBn: "নিজের চিকিৎসা তহবিল সুরক্ষিত রেখে প্রিয় স্মৃতিচিহ্নগুলো জীবদ্দশাতেই ভাগ করে দিন",
        outcomeEn:
          "Watching your daughter wear your heirloom Jamdani or your son carry your old watch while you are still here to tell its story is priceless.",
        outcomeBn:
          "আপনার সামনেই সন্তানের হাতে পুরোনো ঘড়ি বা ঐতিহ্যবাহী জামদানি তুলে দিয়ে তার গল্প শোনানোর আনন্দ অতুলনীয়।",
        attributeDeltas: {
          personalSatisfaction: 15,
          personalFreedom: 8,
          socialConnections: 8,
        },
        addSkills: [],
        setFlags: { ch8ClearWillCompleted: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_empty_nest_quiet_home",
    chapter: 8,
    minAge: 61,
    maxAge: 76,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "relationship",
    emotionalTone: "reflective",
    illustrationKey: "mode-memories",
    titleEn: "Two Cups of Tea in a Quiet House",
    titleBn: "নীরব ঘরে দুকাপ চায়ের সাহচর্য",
    descriptionEn:
      "After decades of schoolbags, exam tension, and wedding errands, the bedrooms stay neatly folded and the house falls gentle and quiet. Just you and your lifelong partner—or your own calm self—under the ceiling fan.",
    descriptionBn:
      "বহু বছর পর স্কুলব্যাগ, পরীক্ষার চাপ আর বিয়ের ব্যস্ততা থেমে বাড়িটা নিরিবিলি হয়ে এসেছে। ঘূর্ণায়মান পাখার নিচে শান্ত ঘরে শুধু আপনি আর আপনার চিরসাথি—অথবা নিজের একান্ত নিস্তব্ধতা।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["companionship", "empty_nest", "tenderness", "home"],
    choices: [
      {
        id: "cherish_evening_walks_and_cooking",
        labelEn: "Cook simple favorite meals together and take slow sunset strolls side by side",
        labelBn: "দুজনে মিলে পছন্দের সহজ রান্না করুন এবং গোধূলিতে পাশাপাশি হাঁটুন",
        outcomeEn:
          "Without rushing anywhere, companionship ripens into effortless grace. A quiet glance across the tea tray says everything words no longer need to.",
        outcomeBn:
          "কোনো তাড়াহুড়ো না থাকায় দাম্পত্য বা বন্ধুত্বের সাহচর্য হয়ে ওঠে সহজ ও গভীর। চায়ের টেবিলে নীরব দৃষ্টিতেই সব কথা বলা হয়ে যায়।",
        attributeDeltas: {
          personalSatisfaction: 16,
          personalFreedom: 8,
          availableTime: 6,
        },
        addSkills: [],
        setFlags: { ch8TenderGoldenYears: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Spouse",
          role: "PARTNER",
          closenessDelta: 20,
          notesEn: "Golden years filled with gentleness and quiet laughter.",
          notesBn: "মমতা আর শান্ত হাসিতে ভরা সোনালি প্রহর।",
        },
        delayedEffects: [],
      },
      {
        id: "turn_spare_room_into_study_and_guest_haven",
        labelEn: "Turn a spare bedroom into a sunlit study and welcoming room for visiting friends",
        labelBn: "খালি ঘরটিকে রোদেলা পড়ার ঘর ও অতিথি-বন্ধুদের আশ্রয় বানিয়ে নিন",
        outcomeEn:
          "Shelves of beloved Bangla books and an always-ready guest bed keep your home lively with ideas and warm visits.",
        outcomeBn:
          "প্রিয় বাংলা বইয়ের আলমারি আর অতিথিদের জন্য খোলা ঘর আপনার বাড়িকে সারাবছর সজীব ও উষ্ণ রাখে।",
        attributeDeltas: {
          personalSatisfaction: 14,
          socialConnections: 12,
          creativeDevelopment: 8,
        },
        financialDelta: {
          savingsBdt: -30000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_teaching_neighborhood_kids",
    chapter: 8,
    minAge: 62,
    maxAge: 80,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "education",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "The Veranda School at 4 PM",
    titleBn: "বিকেল চারটার বারান্দা পাঠশালা",
    descriptionEn:
      "You notice the security guard's daughter and the rickshaw puller's son struggling with English grammar and fractions because their parents cannot afford private coaching.",
    descriptionBn:
      "খেয়াল করেন, দারোয়ানের মেয়ে আর রিকশাচালকের ছেলে প্রাইভেট টিউশনির অভাবে ইংরেজি ব্যাকরণ আর ভগ্নাংশে হিমশিম খাচ্ছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["teaching", "kindness", "veranda", "children"],
    choices: [
      {
        id: "start_free_veranda_tuition",
        labelEn: "Spread a woven shitalpati mat every afternoon at 4 PM and teach them for free",
        labelBn: "প্রতিদিন বিকেল চারটায় শীতলপাটি বিছিয়ে ওদের বিনামূল্যে পড়ান",
        outcomeEn:
          "Soon six bright kids sit cross-legged on your veranda with biscuits and sharpened pencils. When they bring home top marks, their parents' tearful blessings are worth more than gold.",
        outcomeBn:
          "অল্প দিনেই ছয়টি শিশু পেন্সিল আর খাতা নিয়ে আপনার বারান্দায় বসে। ওরা পরীক্ষায় ভালো ফল করলে বাবা-মায়ের অশ্রুসজল দোয়া সোনার চেয়েও দামি মনে হয়।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 14,
          educationExperience: 10,
          availableTime: -4,
        },
        financialDelta: {
          monthlyExpenseBdt: 3000,
        },
        addSkills: ["Grassroots Teaching"],
        setFlags: { ch8VerandaTeacher: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "community",
          titleEn: "Ran a Free Veranda School",
          titleBn: "বিনামূল্যে বারান্দা পাঠশালা পরিচালনা",
          summaryEn: "Guided neighborhood working-class children to academic confidence.",
          summaryBn: "পাড়ার শ্রমজীবী পরিবারের শিশুদের পড়াশোনায় আত্মবিশ্বাসী করে তুললেন।",
        },
        relationshipDelta: {
          name: "Veranda Students",
          role: "COMMUNITY",
          closenessDelta: 24,
          notesEn: "Call you 'Dadu-Sir' or 'Dadi-Apa' with boundless affection.",
          notesBn: "অফুরান ভালোবাসায় ওরা আপনাকে দাদু-স্যার বা দাদি-আপা বলে ডাকে।",
        },
        delayedEffects: [],
      },
      {
        id: "buy_workbooks_and_pair_college_tutor",
        labelEn: "Sponsor their notebooks and hire a needy university student to tutor them daily",
        labelBn: "তাদের বইখাতা কিনে দিন এবং একজন অসচ্ছল বিশ্ববিদ্যালয় শিক্ষার্থীকে গৃহশিক্ষক রাখুন",
        outcomeEn:
          "One quiet act helps two generations at once—supporting a college student's pocket money while lighting up young children's education.",
        outcomeBn:
          "একই উদ্যোগে এক বিশ্ববিদ্যালয় শিক্ষার্থীর আয়ও হয়, আবার শিশুদের পড়াশোনাও দারুণ এগিয়ে যায়।",
        attributeDeltas: {
          personalSatisfaction: 14,
          socialConnections: 10,
          financialResources: -3,
        },
        financialDelta: {
          monthlyExpenseBdt: 6000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_hometown_river_erosion_memory",
    chapter: 8,
    minAge: 64,
    maxAge: 86,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "bittersweet",
    illustrationKey: "mode-memories",
    titleEn: "Where the Childhood Ghat Once Stood",
    titleBn: "নদীগর্ভে হারিয়ে যাওয়া শৈশবের ঘাট",
    descriptionEn:
      "Returning to the riverside of your childhood, you find the shifting Bengal river has swallowed the old bazaar banyan and ferry ghat where you once bought warm jilapi. New golden chars rise across the water.",
    descriptionBn:
      "শৈশবের নদীর পাড়ে ফিরে গিয়ে দেখেন, ভাঙা-গড়ার নদী গিলে নিয়েছে সেই পুরোনো বটগাছ আর খেয়াঘাট, যেখানে গরম জিলাপি কিনতেন। ওপারে জেগে উঠেছে নতুন সোনালি চর।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["river", "impermanence", "hometown", "philosophy"],
    choices: [
      {
        id: "reflect_on_impermanence_and_renewal",
        labelEn: "Stand by the water with quiet awe—accepting how rivers and lives both erode and renew",
        labelBn: "নদীর তীরে নীরবে দাঁড়িয়ে ভাঙা-গড়ার এই চিরন্তন ছন্দকে শ্রদ্ধা জানান",
        outcomeEn:
          "What lasts is never brick or riverbank, but the kindness carried inside people's hearts. You walk away deeply at peace with change.",
        outcomeBn:
          "ইট-পাথর নয়, মানুষের হৃদয়ে রেখে যাওয়া মমতাই চিরস্থায়ী। পরিবর্তনের এই নিয়মের সাথে গভীর শান্তিতে একাত্ম হন।",
        attributeDeltas: {
          personalSatisfaction: 14,
          personalFreedom: 12,
          creativeDevelopment: 8,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "sketch_and_describe_lost_bazaar",
        labelEn: "Sketch the vanished bazaar from memory for the local museum and younger relatives",
        labelBn: "স্মৃতি থেকে হারিয়ে যাওয়া সেই বাজার ও ঘাটের নকশা ও বিবরণ এঁকে রাখুন",
        outcomeEn:
          "Even though water claimed the lane, your careful map and stories let grandchildren walk through your 1970s hometown in their imagination.",
        outcomeBn:
          "নদী গিলে নিলেও আপনার আঁকা নকশা আর বর্ণনায় নাতি-নাতনিরা কল্পনায় হেঁটে বেড়ায় সত্তরের দশকের সেই শহরে।",
        attributeDeltas: {
          creativeDevelopment: 14,
          personalSatisfaction: 13,
          educationExperience: 6,
        },
        addSkills: ["Memory Mapping"],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_recording_oral_history",
    chapter: 8,
    minAge: 66,
    maxAge: 86,
    periodStartYear: 2005,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "inspiring",
    illustrationKey: "mode-memories",
    titleEn: "Witness to Decades of Bangladesh",
    titleBn: "বাংলাদেশের সময়ের জীবন্ত সাক্ষী",
    descriptionEn:
      "A university oral-history researcher and your college-going grandchild ask to interview you on camera about everyday life across decades—language, monsoon survival, music, and how ordinary Bengalis rebuilt hope.",
    descriptionBn:
      "একজন তরুণ ইতিহাস-গবেষক ও আপনার নাতি-নাতনি ক্যামেরার সামনে বসে আপনার কাছে জানতে চায়—কয়েক দশকের বাংলাদেশের সাধারণ মানুষের জীবন, সংগ্রাম, গান আর আশার গল্প।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["oral_history", "archive", "documentary", "bangladesh"],
    choices: [
      {
        id: "sit_for_full_oral_history",
        labelEn: "Sit calmly for two afternoons sharing vivid everyday details of ordinary heroes",
        labelBn: "দুই বিকেল সময় দিয়ে সাধারণ মানুষের অসাধারণ সাহস ও জীবনের গল্প বলে যান",
        outcomeEn:
          "You talk not of politicians, but of boatmen, schoolteachers, mothers stretching rice during lean years, and neighbors sharing lanterns. The archive preserves your witness for a century.",
        outcomeBn:
          "বড় মঞ্চের কথা নয়—আপনি বলেন মাঝি, স্কুলশিক্ষক, অভাবের দিনে মায়ের সংগ্রাম আর প্রতিবেশীর হারিকেন ভাগাভাগির কথা। শত বছরের আর্কাইভে আপনার সাক্ষ্য সংরক্ষিত হয়।",
        attributeDeltas: {
          personalSatisfaction: 16,
          creativeDevelopment: 10,
          educationExperience: 8,
          socialConnections: 10,
        },
        addSkills: ["Historical Witness"],
        setFlags: { ch8OralHistoryRecorded: true },
        ageStep: 2,
        isTurningPoint: false,
        milestone: {
          category: "culture",
          titleEn: "Preserved Living History",
          titleBn: "জীবন্ত ইতিহাস সংরক্ষণ",
          summaryEn: "Contributed personal eyewitness memories to Bangladesh's oral archive.",
          summaryBn: "বাংলাদেশের মৌখিক ইতিহাস সংরক্ষণে নিজের প্রত্যক্ষ স্মৃতি যুক্ত করলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "gather_three_elders_for_roundtable",
        labelEn: "Invite two old friends to join the recording so multiple voices weave the era together",
        labelBn: "আরও দুই পুরোনো বন্ধুকে ডেকে একসাথে সেই সময়ের বহুমাত্রিক গল্প তুলে ধরুন",
        outcomeEn:
          "Gentle bickering over which cinema hall showed which film in 1982 turns the interview into pure documentary magic.",
        outcomeBn:
          "১৯৮২ সালে কোন হলে কোন সিনেমা চলেছিল তা নিয়ে মধুর খুনসুটি প্রামাণ্যচিত্রটিকে অনবদ্য করে তোলে।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 14,
          creativeDevelopment: 8,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_cricket_afternoon_with_youth",
    chapter: 8,
    minAge: 60,
    maxAge: 78,
    periodStartYear: 1998,
    periodEndYear: 2075,
    category: "relationship",
    emotionalTone: "celebratory",
    illustrationKey: "chapter-legacy",
    titleEn: "Umpire of the Para Cricket Final",
    titleBn: "পাড়ার ক্রিকেট ফাইনালে সম্মানিত আম্পায়ার",
    descriptionEn:
      "Teenagers on the neighborhood field argue furiously over a close LBW in their Friday tape-tennis final. Seeing you walk by in your panjabi, both captains shout: 'Dadu, please be our umpire—everyone trusts you!'",
    descriptionBn:
      "পাড়ার মাঠে শুক্রবারের টেপ-টেনিস ক্রিকেট ফাইনালে এলবিডব্লিউ নিয়ে তুমুল তর্ক। আপনাকে দেখে দুই অধিনায়ক একসাথে ডেকে ওঠে—'দাদু, আপনি আম্পায়ার হন, আপনার সিদ্ধান্ত সবাই মানবে!'",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["cricket", "youth", "community", "joy"],
    choices: [
      {
        id: "umpire_and_buy_winning_tea",
        labelEn: "Step onto the grass with a broad smile, call a fair match, and treat both teams to lemonade",
        labelBn: "হাসিমুখে মাঠে নেমে নিরপেক্ষ আম্পায়ারিং করুন ও শেষে দুই দলকেই শরবত খাওয়ান",
        outcomeEn:
          "When you raise your finger for a clean out, nobody protests. Afterward you tell them stories of the 1997 ICC Trophy night when all of Bangladesh danced in the streets.",
        outcomeBn:
          "আপনার ন্যায্য সিদ্ধান্তে কেউ টু শব্দটি করে না। ম্যাচ শেষে ওদের শোনান ১৯৯৭-এর আইসিসি ট্রফি জয়ের রাতে সারা বাংলাদেশের আনন্দের গল্প।",
        attributeDeltas: {
          personalSatisfaction: 14,
          socialConnections: 14,
          personalFreedom: 6,
        },
        financialDelta: {
          savingsBdt: -2500,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Neighborhood Youth",
          role: "COMMUNITY",
          closenessDelta: 16,
          notesEn: "Greet you with joyful salams and smiles every time you pass the lane.",
          notesBn: "রাস্তায় দেখলেই হাসিমুখে সালাম ও কুশল বিনিময় করে।",
        },
        delayedEffects: [],
      },
      {
        id: "watch_from_shade_and_cheer",
        labelEn: "Take a shady chair at boundary line, keep the scorecard, and cheer every good catch",
        labelBn: "গাছের ছায়ায় চেয়ারে বসে স্কোরকার্ড রাখুন ও প্রতিটি ভালো ক্যাচে হাততালি দিন",
        outcomeEn:
          "Your knees thank you for the chair, and the boys grin from ear to ear whenever you applaud a clean cover drive.",
        outcomeBn:
          "চেয়ারে বসেই প্রতিটি সুন্দর শটে আপনার করতালি কিশোরদের মুখে গর্বের হাসি ফোটায়।",
        attributeDeltas: {
          personalSatisfaction: 11,
          socialConnections: 10,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_pohela_boishakh_dawn",
    chapter: 8,
    minAge: 62,
    maxAge: 84,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "celebratory",
    illustrationKey: "chapter-legacy",
    titleEn: "Esho He Boishakh Under Golden Light",
    titleBn: "বটমূলের ভোরে এসো হে বৈশাখ",
    descriptionEn:
      "Bengali New Year dawns fresh and bright. Whether walking slowly toward Ramna Batamul in crisp white-and-red cotton or listening by your sunlit balcony radio, the chorus of 'Esho He Boishakh' stirs your heart.",
    descriptionBn:
      "নববর্ষের স্নিগ্ধ ভোর। লাল-সাদা সুতি পোশাকে ধীর পায়ে রমনা বটমূলে যাওয়া হোক কিংবা রোদেলা বারান্দায় রেডিওতে শোনা—'এসো হে বৈশাখ' সুরটি আজও মনকে শিহরিত করে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["pohela_boishakh", "culture", "renewal", "ramna"],
    choices: [
      {
        id: "go_early_with_family_to_batamul",
        labelEn: "Dress in white-and-red handloom and take grandchildren to greet the dawn music",
        labelBn: "লাল-সাদা তাঁতের পোশাকে নাতি-নাতনিদের নিয়ে ভোরের প্রভাতী গানে শামিল হন",
        outcomeEn:
          "Holding a small hand amid jasmine garlands and joyful crowds, you feel the unbroken thread connecting your childhood Boishakhs to theirs.",
        outcomeBn:
          "বেলি ফুলের মালা আর উৎসবের ভিড়ে ছোট্ট হাত ধরে হাঁটতে হাঁটতে নিজের শৈশবের বৈশাখের সাথে ওদের বৈশাখের অটুট সেতু অনুভব করেন।",
        attributeDeltas: {
          personalSatisfaction: 15,
          creativeDevelopment: 8,
          socialConnections: 10,
        },
        financialDelta: {
          savingsBdt: -6000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "host_morning_panta_and_bhortha",
        labelEn: "Stay comfortably home and host a cheerful family breakfast of bhorta, shutki, and sweets",
        labelBn: "বাড়িতেই আরামে থেকে পরিবারসহ নানা রকম ভর্তা, মিষ্টি ও বাংলা গানে নববর্ষ বরণ করুন",
        outcomeEn:
          "Without fighting crowds in April heat, your dining table blooms with color, marigold petals, and three generations wishing 'Shubho Noboborsho!'",
        outcomeBn:
          "রোদের ভিড় এড়িয়ে বাড়ির টেবিলেই গাঁদা ফুল, রকমারি ভর্তা আর তিন প্রজন্মের 'শুভ নববর্ষ' শুভেচ্ছায় দিনটি রঙিন হয়।",
        attributeDeltas: {
          personalSatisfaction: 14,
          socialConnections: 10,
          personalFreedom: 6,
        },
        financialDelta: {
          savingsBdt: -8000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_medical_clinic_donation",
    chapter: 8,
    minAge: 64,
    maxAge: 84,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "milestone",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "Restoring Sight at the Upazila Eye Camp",
    titleBn: "উপজেলায় চক্ষু শিবির ও চিকিৎসার আলো",
    descriptionEn:
      "Many elderly villagers in your upazila live in dim haze simply because a routine cataract surgery feels unaffordable. A reputable charitable eye hospital offers to run a free two-day camp if local patrons sponsor it.",
    descriptionBn:
      "আপনার উপজেলার বহু প্রবীণ গ্রামবাসী শুধু সামান্য ছানি অপারেশনের অভাবে ঝাপসা অন্ধকারে দিন কাটাচ্ছেন। একটি বিশ্বস্ত দাতব্য চক্ষু হাসপাতাল স্থানীয় পৃষ্ঠপোষকতা পেলে বিনামূল্যে চক্ষু শিবির করতে চায়।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["healthcare", "charity", "eye_camp", "legacy"],
    choices: [
      {
        id: "sponsor_fifty_cataract_surgeries",
        labelEn: "Sponsor fifty cataract surgeries and sit beside patients when bandages come off",
        labelBn: "পঞ্চাশজন প্রবীণের ছানি অপারেশনের খরচ দিন এবং চোখের বাঁধন খোলার দিন পাশে থাকুন",
        outcomeEn:
          "When an eighty-year-old grandmother removes her eye patch and sees her toddler great-grandson's face clearly for the first time, you know this is the finest investment of your entire life.",
        outcomeBn:
          "আশি বছর বয়সী এক বৃদ্ধা চোখের ব্যান্ডেজ খুলে প্রথমবার তাঁর ছোট্ট পুতির মুখ স্পষ্ট দেখে কেঁদে ফেলেন—সে মুহূর্তে মনে হয়, সারা জীবনের সেরা বিনিয়োগ আজই হলো।",
        attributeDeltas: {
          personalSatisfaction: 20,
          socialConnections: 14,
          financialResources: -6,
        },
        financialDelta: {
          savingsBdt: -250000,
        },
        addSkills: ["Compassionate Giving"],
        setFlags: { ch8SponsoredEyeCamp: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Restored Sight to Fifty Elders",
          titleBn: "পঞ্চাশজন প্রবীণের দৃষ্টিশক্তি ফিরিয়ে দেওয়া",
          summaryEn: "Funded a rural cataract camp that brought daylight back to fifty families.",
          summaryBn: "গ্রামীণ চক্ষু শিবিরের মাধ্যমে পঞ্চাশটি পরিবারে আলো ফিরিয়ে আনলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "co_fund_maternal_clinic_equipment",
        labelEn: "Pool with relatives to donate vital monitoring gear to the upazila maternal health ward",
        labelBn: "স্বজনদের সাথে মিলে উপজেলা মাতৃস্বাস্থ্য কেন্দ্রে জরুরি চিকিৎসা সরঞ্জাম উপহার দিন",
        outcomeEn:
          "Every healthy newborn crying in that ward becomes a quiet continuation of your family's care.",
        outcomeBn:
          "সেই কেন্দ্রে জন্ম নেওয়া প্রতিটি সুস্থ শিশুর কান্না আপনার পরিবারের মমতার নীরব ধারাবাহিকতা হয়ে থাকে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 12,
          financialResources: -4,
        },
        financialDelta: {
          savingsBdt: -120000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_golden_anniversary_celebration",
    chapter: 8,
    minAge: 68,
    maxAge: 84,
    periodStartYear: 2005,
    periodEndYear: 2075,
    category: "relationship",
    emotionalTone: "celebratory",
    illustrationKey: "mode-memories",
    titleEn: "Decades of Devotion & Gratitude",
    titleBn: "দীর্ঘ পথচলার সুবর্ণজয়ন্তী সন্ধ্যা",
    descriptionEn:
      "Your children and friends secretly organize a warm evening honoring your decades of partnership—or lifelong devotion to family and community—complete with fairy lights, old songs, and framed milestones.",
    descriptionBn:
      "সন্তানেরা ও বন্ধুরা মিলে গোপনে আয়োজন করেছে এক আন্তরিক সন্ধ্যার—মরিচবাতি, পুরোনো দিনের গান আর বাঁধানো ছবির মাঝে আপনার দীর্ঘ পথচলা ও ভালোবাসার উদযাপন।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["anniversary", "love", "celebration", "gratitude"],
    choices: [
      {
        id: "share_toast_of_humor_and_gratitude",
        labelEn: "Stand up, joke gently about surviving each other's quirks, and thank everyone with full heart",
        labelBn: "মৃদু রসিকতায় দীর্ঘ পথচলার গল্প বলুন এবং হৃদয় উজাড় করে সবাইকে ধন্যবাদ জানান",
        outcomeEn:
          "Laughter and wet eyes ripple around the garden as grandchildren hear how love is built not in dramatic movie scenes, but in ten thousand ordinary cups of tea.",
        outcomeBn:
          "সিনেমার নাটকীয়তায় নয়, বরং দশ হাজার সাধারণ সকালের চা আর ধৈর্যেই যে ভালোবাসা গড়ে ওঠে—এই গল্প শুনে সবার চোখে জল আর মুখে হাসি ফোটে।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 14,
          creativeDevelopment: 4,
        },
        addSkills: [],
        setFlags: { ch8GoldenCelebration: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Spouse & Family",
          role: "PARTNER",
          closenessDelta: 22,
          notesEn: "A luminous evening remembered by every generation present.",
          notesBn: "উপস্থিত প্রতিটি প্রজন্মের মনে গেঁথে থাকা এক উজ্জ্বল সন্ধ্যা।",
        },
        delayedEffects: [],
      },
      {
        id: "turn_gift_envelope_into_charity_meal",
        labelEn: "Ask guests to bring no gifts, and celebrate by serving a festive meal at a local orphanage",
        labelBn: "উপহারের বদলে স্থানীয় এতিমখানার শিশুদের সাথে উৎসবের খাবার ভাগ করে দিনটি উদযাপন করুন",
        outcomeEn:
          "Watching sixty children enjoy polao, roast, and ice cream makes the celebration radiate twice as much joy.",
        outcomeBn:
          "ষাটজন শিশুর হাসিমুখে পোলাও-রোস্ট খাওয়া দেখে আপনার আনন্দের সন্ধ্যা দ্বিগুণ সার্থক হয়ে ওঠে।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 12,
          financialResources: -2,
        },
        financialDelta: {
          savingsBdt: -40000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_decluttering_a_lifetime",
    chapter: 8,
    minAge: 68,
    maxAge: 86,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "mode-memories",
    titleEn: "Opening the Old Rosewood Almirah",
    titleBn: "পুরোনো সেগুন আলমারির স্মৃতি গোছানো",
    descriptionEn:
      "Drawers overflow with fifty years of fountain pens, silk shawls, university medals, yellowing diaries, and brass lamps. Rather than leaving boxes for grieving children to sort one day, you open the doors yourself.",
    descriptionBn:
      "পঞ্চাশ বছরের জমানো ফাউন্টেন পেন, রেশমি শাল, পুরোনো পদক, ডায়েরি আর পিতলের প্রদীপে আলমারি ভরে আছে। একদিনের শোকাহত সন্তানদের ওপর এই ভার না রেখে আজ নিজেই সব গুছিয়ে বসলেন।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["decluttering", "keepsakes", "simplicity", "legacy"],
    choices: [
      {
        id: "gift_each_keepsake_with_its_story",
        labelEn: "Choose one meaningful keepsake for each loved one and hand it over with its story",
        labelBn: "প্রতিটি প্রিয়জনের জন্য একটি করে অর্থবহ স্মৃতিচিহ্ন বেছে গল্পসহ হাতে তুলে দিন",
        outcomeEn:
          "Your fountain pen goes to a writing grandchild, your mother's shawl to a niece, your library books to students. Your room grows wonderfully airy and light.",
        outcomeBn:
          "ফাউন্টেন পেন পায় লেখালেখি ভালোবাসা নাতি, মায়ের শাল পায় ভাগ্নি, আর বইগুলো যায় শিক্ষার্থীদের কাছে। ঘরটা যেমন হালকা হয়, মনটাও তেমন নির্ভার হয়।",
        attributeDeltas: {
          personalSatisfaction: 16,
          personalFreedom: 14,
          socialConnections: 10,
        },
        addSkills: ["Graceful Simplicity"],
        setFlags: { ch8GiftedKeepsakes: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "donate_books_and_clothes_generously",
        labelEn: "Keep only what brings daily comfort and donate every spare shelf and wardrobe generously",
        labelBn: "প্রতিদিনের প্রয়োজনীয়টুকু রেখে বাকি বই ও পোশাক উদারহস্তে দান করে দিন",
        outcomeEn:
          "Letting go of excess things feels surprisingly liberating—like setting down a heavy suitcase at the end of a long train journey.",
        outcomeBn:
          "বাড়তি জিনিসপত্রের মায়া ছাড়তে পেরে মনে হয় যেন দীর্ঘ ট্রেনযাত্রা শেষে ভারী সুটকেসটা নামিয়ে রাখলেন।",
        attributeDeltas: {
          personalFreedom: 16,
          personalSatisfaction: 14,
          availableTime: 6,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_festival_sharing_neighbors",
    chapter: 8,
    minAge: 62,
    maxAge: 86,
    periodStartYear: 1995,
    periodEndYear: 2075,
    category: "culture",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "Plates of Halwa, Payesh & Harmony",
    titleBn: "উৎসবের দিনে প্রতিবেশীর ঘরে মিষ্টি পাঠানো",
    descriptionEn:
      "Whether it is Shab-e-Barat halwa-ruti, Eid semai, Durga Puja naru, or Christmas cake, the old Bangladeshi tradition of sharing festival plates across every doorstep regardless of faith is slowly fading in hurried high-rises.",
    descriptionBn:
      "শবে বরাতের হালুয়া-রুটি, ঈদের সেমাই, পূজার নাড়ু কিংবা বড়দিনের কেক—ধর্ম-বর্ণ নির্বিশেষে প্রতিবেশীর ঘরে উৎসবের খাবার পাঠানোর চিরন্তন বাঙালি রীতি ব্যস্ত ফ্ল্যাটবাড়িতে ধীরে ধীরে ম্লান হচ্ছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["harmony", "festivals", "neighbors", "tradition"],
    choices: [
      {
        id: "revive_doorstep_sharing_tradition",
        labelEn: "Prepare fragrant plates and send your grandchildren knocking on every neighbor's door",
        labelBn: "সুগন্ধি হালুয়া-পায়েস সাজিয়ে নাতি-নাতনিদের হাতে প্রতি প্রতিবেশীর দরজায় পাঠান",
        outcomeEn:
          "Surprised smiles bloom across every floor. By the next festival, neighbors return the kindness—and your quiet gesture revives the soul of the whole building.",
        outcomeBn:
          "প্রতি তলায় বিস্মিত হাসির ঝিলিক ফোটে। পরের উৎসবেই প্রতিবেশীরাও পাল্টা মিষ্টি পাঠায়; আপনার ছোট্ট উদ্যোগ পুরো ভবনের প্রাণ ফিরিয়ে আনে।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 16,
          creativeDevelopment: 4,
        },
        financialDelta: {
          savingsBdt: -6000,
        },
        addSkills: ["Harmony Building"],
        setFlags: { ch8RevivedFestivalSharing: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "share_quietly_with_street_workers",
        labelEn: "Pack warm festival boxes for the rickshaw pullers, cleaners, and guards on your street",
        labelBn: "পাড়ার রিকশাচালক, পরিচ্ছন্নতাকর্মী ও নিরাপত্তাকর্মীদের জন্য উৎসবের খাবার সাজিয়ে দিন",
        outcomeEn:
          "Handing warm boxes with a respectful smile turns an ordinary night into one filled with quiet prayers and human dignity.",
        outcomeBn:
          "সম্মান ও হাসিমুখে উৎসবের খাবার তুলে দেওয়ায় সন্ধ্যাটি নিঃশব্দ দোয়া আর মানবিক সৌন্দর্যে ভরে ওঠে।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 10,
        },
        financialDelta: {
          savingsBdt: -8000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_grandchild_career_counsel",
    chapter: 8,
    minAge: 68,
    maxAge: 88,
    periodStartYear: 2005,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "hopeful",
    illustrationKey: "chapter-legacy",
    titleEn: "A Twenty-Something Grandchild's Quiet Panic",
    titleBn: "ভবিষ্যৎ নিয়ে উদ্বিগ্ন নাতি-নাতনির ভরসা",
    descriptionEn:
      "Late one evening, your twenty-two-year-old grandchild sits on the edge of your bed looking defeated—rejected from a dream job or unsure whether to leave Bangladesh, afraid of disappointing their parents.",
    descriptionBn:
      "এক রাতে বাইশ বছরের নাতি বা নাতনি মন খারাপ করে আপনার বিছানার কোণে বসে—স্বপ্নের চাকরিতে ব্যর্থ হয়েছে কিংবা বিদেশে যাবে কি না বুঝতে পারছে না, বাবা-মাকে হতাশ করার ভয়ে কাতর।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["grandchildren", "wisdom", "mentorship", "perspective"],
    choices: [
      {
        id: "offer_calm_perspective_no_lecture",
        labelEn: "Listen without lecturing and tell them about the detours that turned out to be blessings",
        labelBn: "উপদেশ না ঝেড়ে মন দিয়ে শুনুন এবং নিজের জীবনের বাঁকবদল কীভাবে আশীর্বাদ হয়েছিল তা বলুন",
        outcomeEn:
          "Hearing that even their admired grandparent stumbled in their twenties melts their panic into relief. You pour two cups of warm milk-tea and let them breathe again.",
        outcomeBn:
          "শ্রদ্ধেয় দাদু-দাদিও যে বিশের কোঠায় হোঁচট খেয়েছিলেন, তা শুনেই ওদের বুকের চাপ নেমে যায়। দুকাপ চায়ের সাথে ওরা আবার বুক ভরে শ্বাস নেয়।",
        attributeDeltas: {
          personalSatisfaction: 17,
          socialConnections: 10,
          personalFreedom: 6,
        },
        addSkills: ["Elder Wisdom"],
        setFlags: { ch8WiseGrandparent: true },
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Grandchild",
          role: "FAMILY",
          closenessDelta: 24,
          notesEn: "Walked out of your room feeling brave enough to try again.",
          notesBn: "আপনার ঘর থেকে বেরিয়ে নতুন করে লড়ার সাহস ফিরে পেল।",
        },
        delayedEffects: [],
      },
      {
        id: "introduce_them_to_old_mentee",
        labelEn: "Reassure them warmly and introduce them to a trusted former mentee for honest advice",
        labelBn: "সাহস দিয়ে আপনার এক বিশ্বস্ত প্রাক্তন শিষ্যের সাথে কথা বলার সুযোগ করে দিন",
        outcomeEn:
          "Not asking for favors—just an honest coffee conversation—opens a fresh perspective that changes their career trajectory.",
        outcomeBn:
          "কোনো তদবির নয়—কেবল সৎ পরামর্শের একটি সাক্ষাৎ ওদের সামনে নতুন সম্ভাবনার দরজা খুলে দেয়।",
        attributeDeltas: {
          personalSatisfaction: 15,
          socialConnections: 12,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_sundarbans_haor_pilgrimage",
    chapter: 8,
    minAge: 62,
    maxAge: 78,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "hopeful",
    illustrationKey: "chapter-legacy",
    titleEn: "Tanguar Haor & the Quiet Sundarbans",
    titleBn: "টাঙ্গুয়ার হাওর কিংবা সুন্দরবনের নিস্তব্ধতা",
    descriptionEn:
      "For decades you postponed seeing Bangladesh's wildest natural wonders—the emerald mirror of Tanguar Haor under Meghalaya clouds, or the silent mangrove creeks of the Sundarbans at dawn.",
    descriptionBn:
      "ব্যস্ততার কারণে বহু দশক ধরে দেখা হয়নি বাংলার সবচেয়ে বিস্ময়কর প্রকৃতি—মেঘালয়ের পাহাড়তলে টাঙ্গুয়ার হাওরের স্বচ্ছ জলরাশি, অথবা ভোরবেলার নিস্তব্ধ সুন্দরবনের খাল।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["sundarbans", "tanguar_haor", "nature", "bucket_list"],
    choices: [
      {
        id: "take_comfortable_houseboat_journey",
        labelEn: "Book a safe, comfortable boat journey with family before mobility fades",
        labelBn: "শরীর সাথ দিতেই পরিবারসহ নিরাপদ ও আরামদায়ক হাউসবোট ভ্রমণে বেরিয়ে পড়ুন",
        outcomeEn:
          "Waking up to kingfishers skimming crystal water and mist curling over sundari trees feels like meeting the timeless soul of Bengal face to face.",
        outcomeBn:
          "স্বচ্ছ জলে মাছরাঙার ওড়া আর সুন্দরী বনের কুয়াশা দেখে মনে হয়, চিরন্তন বাংলার আত্মার মুখোমুখি এসে দাঁড়িয়েছেন।",
        attributeDeltas: {
          personalSatisfaction: 17,
          creativeDevelopment: 10,
          personalFreedom: 10,
          financialResources: -4,
        },
        financialDelta: {
          savingsBdt: -65000,
        },
        addSkills: [],
        setFlags: { ch8NaturePilgrimage: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "visit_quiet_botanical_or_river_sanctuary",
        labelEn: "Choose a gentle nearby river eco-resort so you can rest unhurriedly amidst greenery",
        labelBn: "দীর্ঘ ভ্রমণের ধকল এড়িয়ে কাছাকাছি শান্ত নদীতীরের সবুজ আশ্রয়ে দুদিন কাটান",
        outcomeEn:
          "Watching herons wade through lotus ponds from a shaded cane chair gives all the wonder of nature with zero exhaustion.",
        outcomeBn:
          "ছায়াঘেরা বেতের চেয়ারে বসে পদ্মপুকুরে বকের ওড়া দেখা আপনাকে ক্লান্তি ছাড়াই প্রকৃতির অপার প্রশান্তি দেয়।",
        attributeDeltas: {
          personalSatisfaction: 13,
          personalFreedom: 8,
        },
        financialDelta: {
          savingsBdt: -25000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_handling_loss_with_grace",
    chapter: 8,
    minAge: 68,
    maxAge: 88,
    periodStartYear: 2000,
    periodEndYear: 2075,
    category: "challenge",
    emotionalTone: "bittersweet",
    illustrationKey: "mode-memories",
    titleEn: "Carrying Love Beyond Goodbye",
    titleBn: "প্রিয়জনের বিদায়ে শোক ও মমতার শক্তি",
    descriptionEn:
      "The hardest part of living a long life arrives—bidding farewell to a lifelong sibling, dearest friend, or partner whose voice shaped half a century of your days. The veranda feels terribly wide in the stillness.",
    descriptionBn:
      "দীর্ঘ জীবনের সবচেয়ে কঠিন অধ্যায় আসে—পঞ্চাশ বছরের পথচলার সঙ্গী কোনো প্রিয় ভাইবোন, ঘনিষ্ঠ বন্ধু কিংবা জীবনসঙ্গীকে চিরবিদায় জানাতে হয়। নীরব বারান্দাটা হঠাৎ বড্ড ফাঁকা লাগে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["loss", "grief", "resilience", "love"],
    choices: [
      {
        id: "honor_grief_and_stay_open_to_living",
        labelEn: "Let the tears fall honestly, plant a flowering tree in their memory, and keep loving those still here",
        labelBn: "অশ্রু গোপন না করে তাঁদের স্মৃতিতে একটি ফুলগাছ লাগান এবং বেঁচে থাকা প্রিয়জনদের আগলে রাখুন",
        outcomeEn:
          "Grief never completely vanishes, yet over seasons it softens into a tender lantern—reminding you how deeply fortunate you were to love someone so well.",
        outcomeBn:
          "শোক পুরোপুরি মোছে না, তবে ঋতু বদলের সাথে তা মৃদু প্রদীপ হয়ে ওঠে—মনে করিয়ে দেয় এমন গভীর ভালোবাসা পাওয়াটাই জীবনের কত বড় সৌভাগ্য।",
        attributeDeltas: {
          personalSatisfaction: 10,
          socialConnections: 8,
          personalFreedom: 6,
        },
        addSkills: ["Grief Resilience"],
        setFlags: { ch8GraceInLoss: true },
        ageStep: 3,
        isTurningPoint: true,
        delayedEffects: [],
      },
      {
        id: "gather_family_for_remembrance_meal",
        labelEn: "Gather family and neighbors for a quiet prayer and cook their favorite dish in remembrance",
        labelBn: "পরিবার ও প্রতিবেশীদের নিয়ে নীরব দোয়া ও তাঁদের প্রিয় খাবার রান্না করে স্মরণ করুন",
        outcomeEn:
          "Sharing their funny quirks and gentle habits over dinner keeps their spirit unmistakably warm in the room.",
        outcomeBn:
          "খাবার টেবিলে তাঁদের মজার অভ্যাস আর মমতার গল্প বলতে বলতে মনে হয় তাঁরা যেন আজও ঘরের মধ্যেই আছেন।",
        attributeDeltas: {
          personalSatisfaction: 11,
          socialConnections: 12,
        },
        financialDelta: {
          savingsBdt: -20000,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_memoir_family_launch",
    chapter: 8,
    minAge: 66,
    maxAge: 88,
    periodStartYear: 1999,
    periodEndYear: 2075,
    category: "milestone",
    emotionalTone: "celebratory",
    illustrationKey: "chapter-legacy",
    titleEn: "Holding Your Printed Memoir",
    titleBn: "হাতে ছাপা আত্মজীবনীর প্রথম কপি",
    descriptionEn:
      "A neat cardboard box arrives from the press in Nilkhet—fifty freshly bound copies of your bilingual memoir! Your children gather in the drawing room eager to hear you read the preface aloud.",
    descriptionBn:
      "নীলক্ষেতের ছাপাখানা থেকে চলে এসেছে পঞ্চাশ কপি বাঁধাই করা আপনার বাংলা-ইংরেজি আত্মজীবনী! বসার ঘরে সন্তানেরা আর নাতি-নাতনিরা অধীর আগ্রহে বসে আছে আপনার মুখে ভূমিকা শোনার জন্য।",
    locationConstraints: {},
    eligibilityConditions: {
      requiredFlags: ["ch8WroteMemoir"],
    },
    prerequisites: ["ch8_writing_bilingual_memoir"],
    tags: ["memoir", "family_launch", "legacy", "followup"],
    choices: [
      {
        id: "sign_personal_dedications",
        labelEn: "Hand-sign a personal blessing inside each copy and donate ten copies to local libraries",
        labelBn: "প্রতিটি বইয়ে নিজ হাতে আশীর্বাদ লিখে স্বাক্ষর করুন ও দশটি কপি স্থানীয় পাঠাগারে উপহার দিন",
        outcomeEn:
          "Reading your opening paragraph with a slightly trembling voice, you see three generations leaning forward—captivated by the ordinary magic of a Bangladeshi life.",
        outcomeBn:
          "হালকা কাঁপা কণ্ঠে প্রথম অনুচ্ছেদ পড়তে পড়তে দেখেন, তিন প্রজন্ম মুগ্ধ হয়ে শুনছে একটি সাধারণ বাঙালি জীবনের অসাধারণ গল্প।",
        attributeDeltas: {
          creativeDevelopment: 14,
          personalSatisfaction: 18,
          socialConnections: 12,
        },
        financialDelta: {
          savingsBdt: -20000,
        },
        addSkills: [],
        setFlags: { ch8MemoirLaunched: true },
        ageStep: 2,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Published Family Memoir",
          titleBn: "পারিবারিক আত্মজীবনীর মোড়ক উন্মোচন",
          summaryEn: "Placed your lived stories forever into the hands of future generations.",
          summaryBn: "ভবিষ্যৎ প্রজন্মের হাতে নিজের জীবনের গল্প স্থায়ীভাবে তুলে দিলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "share_free_pdf_across_diaspora",
        labelEn: "Also send a clean digital edition to relatives and old friends scattered around the world",
        labelBn: "দেশ-বিদেশে ছড়িয়ে থাকা সব আত্মীয় ও পুরোনো বন্ধুদের কাছে ডিজিটাল সংস্করণও পাঠিয়ে দিন",
        outcomeEn:
          "Messages pour in from London, Sydney, Toronto, and Bogura—old classmates weeping happily at seeing their nicknames immortalized in print.",
        outcomeBn:
          "লন্ডন, সিডনি, টরন্টো আর বগুড়া থেকে পুরোনো সহপাঠীরা আনন্দে ফোন করে—বইয়ের পাতায় নিজেদের ডাকনাম দেখে তারা অভিভূত।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 16,
          creativeDevelopment: 8,
        },
        addSkills: [],
        setFlags: { ch8MemoirLaunched: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_village_library_ten_years",
    chapter: 8,
    minAge: 68,
    maxAge: 88,
    periodStartYear: 2002,
    periodEndYear: 2075,
    category: "milestone",
    emotionalTone: "inspiring",
    illustrationKey: "chapter-legacy",
    titleEn: "A Reader Returns in a White Coat",
    titleBn: "পাঠাগারের সেই কিশোরের প্রত্যাবর্তন",
    descriptionEn:
      "Years after you opened the village Pathagar, a confident young doctor or engineer walks up your veranda steps carrying a box of rosogolla. 'Do you remember the seventh-grader who borrowed your astronomy book?'",
    descriptionBn:
      "গ্রামের পাঠাগার প্রতিষ্ঠার বহু বছর পর এক তরুণ চিকিৎসক বা প্রকৌশলী মিষ্টির বাক্স হাতে আপনার বারান্দায় এসে সালাম করে—'মনে আছে, সপ্তম শ্রেণির যে ছেলেটি আপনার পাঠাগার থেকে প্রথম জ্যোতির্বিজ্ঞানের বই নিয়েছিল?'",
    locationConstraints: {},
    eligibilityConditions: {
      requiredFlags: ["ch8FoundedVillageLibrary"],
    },
    prerequisites: ["ch8_village_library_founding"],
    tags: ["library", "legacy_fruit", "gratitude", "followup"],
    choices: [
      {
        id: "invite_them_to_lead_library_trust",
        labelEn: "Embrace them warmly and invite them onto the library's next-generation trustee board",
        labelBn: "তাঁকে বুকে জড়িয়ে ধরুন এবং পাঠাগারের নতুন প্রজন্মের ট্রাস্টি বোর্ডের দায়িত্ব দিন",
        outcomeEn:
          "They immediately pledge to add a digital science corner for village girls and boys. Tears of quiet fulfillment roll down your cheeks—your little room will outlive you by decades.",
        outcomeBn:
          "তিনি সাথে সাথেই গ্রামের ছেলেমেয়েদের জন্য পাঠাগারে একটি বিজ্ঞান কর্নার গড়ার ঘোষণা দেন। আপনার চোখে আনন্দের অশ্রু—আপনার ছোট্ট পাঠাগার প্রজন্মের পর প্রজন্ম টিকে থাকবে।",
        attributeDeltas: {
          personalSatisfaction: 20,
          socialConnections: 16,
          educationExperience: 8,
        },
        addSkills: [],
        setFlags: { ch8LibrarySecuredForFuture: true },
        ageStep: 2,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Saw the Village Library Blossom Across Generations",
          titleBn: "গ্রামীণ পাঠাগারের প্রজন্মান্তর সাফল্য",
          summaryEn: "A young reader you inspired returned to carry the library forward.",
          summaryBn: "আপনার অনুপ্রেরণায় বেড়ে ওঠা পাঠকই পাঠাগারের হাল ধরল।",
        },
        delayedEffects: [],
      },
      {
        id: "celebrate_with_village_students",
        labelEn: "Bring them straight to the Pathagar veranda so current kids can see what reading builds",
        labelBn: "তাঁকে পাঠাগারের বারান্দায় নিয়ে যান, যাতে বর্তমান শিশুরা পড়ার শক্তি চোখের সামনে দেখে",
        outcomeEn:
          "Thirty village kids listen wide-eyed as one of their own shares how books carried them across the world without ever forgetting home.",
        outcomeBn:
          "ত্রিশজন গ্রামীণ শিশু মুগ্ধ হয়ে শোনে—কীভাবে বই একজন গ্রামের সন্তানকে বিশ্বজয়ে এগিয়ে দিয়েও শিকড়ের কাছে ফিরিয়ে আনে।",
        attributeDeltas: {
          personalSatisfaction: 18,
          socialConnections: 14,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_letters_to_future_kin",
    chapter: 8,
    minAge: 72,
    maxAge: 90,
    periodStartYear: 2005,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "mode-memories",
    titleEn: "Sealed Letters for Unseen Tomorrows",
    titleBn: "অদেখা আগামীকালের জন্য খামবন্দী চিঠি",
    descriptionEn:
      "You buy crisp cream envelopes and sit by the window on a peaceful winter morning to write sealed letters for your grandchildren—to be opened on their graduation day, wedding morning, or first hard storm.",
    descriptionBn:
      "শান্ত শীতের সকালে জানালার পাশে বসে সুন্দর খাম বের করেন। নাতি-নাতনিদের জন্য চিঠি লিখছেন—যেগুলো তারা খুলবে তাদের সমাবর্তন, বিয়ের সকাল কিংবা জীবনের প্রথম বড় ঝড়ের দিনে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["letters", "grandchildren", "blessing", "legacy"],
    choices: [
      {
        id: "write_three_milestone_letters",
        labelEn: "Write honest, tender letters about courage, kindness, and never losing their Bangla roots",
        labelBn: "সাহস, দয়া আর বাঙালি শিকড় না ভোলার মমতাময় চিঠি লিখে খামে সিল করুন",
        outcomeEn:
          "Long after your chair on the veranda sits empty, your steady ink will meet your grandchildren right when they need your hand on their shoulder most.",
        outcomeBn:
          "একদিন বারান্দার চেয়ারটি খালি হয়ে যাওয়ার বহু পরও, ঠিক যেদিন ওদের সবচেয়ে বেশি প্রয়োজন হবে, সেদিন আপনার হাতের লেখা ওদের কাঁধে স্নেহের হাত রাখবে।",
        attributeDeltas: {
          personalSatisfaction: 18,
          creativeDevelopment: 12,
          personalFreedom: 10,
        },
        addSkills: [],
        setFlags: { ch8WroteFutureLetters: true },
        ageStep: 2,
        isTurningPoint: true,
        delayedEffects: [],
      },
      {
        id: "include_pressed_flowers_and_proverbs",
        labelEn: "Tuck pressed shiuli petals and favorite Bengali proverbs inside each envelope",
        labelBn: "প্রতিটি খামের ভেতর শুকনো শিউলি ফুল আর প্রিয় বাংলা প্রবাদ জুড়ে দিন",
        outcomeEn:
          "A faint fragrance of autumn Bengal waits patiently inside each folded sheet like a timeless hug.",
        outcomeBn:
          "প্রতিটি ভাঁজ করা কাগজের ভেতর শরতের বাংলার মৃদু সুবাস চিরন্তন আলিঙ্গনের মতো অপেক্ষা করে থাকবে।",
        attributeDeltas: {
          creativeDevelopment: 14,
          personalSatisfaction: 16,
        },
        addSkills: [],
        setFlags: { ch8WroteFutureLetters: true },
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_twilight_walk_under_kadam",
    chapter: 8,
    minAge: 74,
    maxAge: 90,
    periodStartYear: 2005,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "mode-memories",
    titleEn: "Evening Stroll Beneath Blooming Kadam",
    titleBn: "কদম ফুলের নিচে গোধূলির ধীর হাঁটা",
    descriptionEn:
      "With a polished walking cane—or simply a grandchild's steady elbow—you stroll slowly down the quiet lane as golden kadam blossoms glow under newly lit streetlamps and evening crickets begin to sing.",
    descriptionBn:
      "হাতে ছড়ি কিংবা নাতি-নাতনির ভরসার বাহু ধরে শান্ত গলিপথে ধীরে ধীরে হাঁটেন। সন্ধ্যাবাতির আলোয় ফোটা কদম ফুল ঝলমল করছে আর ঝিঁঝি পোকার ডাক শুরু হয়েছে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["twilight", "kadam", "serenity", "evening"],
    choices: [
      {
        id: "pause_and_savor_ordinary_beauty",
        labelEn: "Pause beneath the kadam tree to breathe in the damp earth and smile at passing children",
        labelBn: "কদম গাছের নিচে একটু থেমে ভেজা মাটির গন্ধ নিন এবং পথচলতি শিশুদের দেখে হাসুন",
        outcomeEn:
          "There is nowhere you must rush, nothing left to prove. Every ordinary breath feels unexpectedly luminous.",
        outcomeBn:
          "কোথাও পৌঁছানোর তাড়া নেই, কাউকে কিছু প্রমাণ করার নেই। প্রতিটি সাধারণ শ্বাসই এখন অপ্রত্যাশিত আলোয় উজ্জ্বল।",
        attributeDeltas: {
          personalSatisfaction: 16,
          personalFreedom: 14,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        delayedEffects: [],
      },
      {
        id: "stop_for_warm_jhalmuri_with_grandchild",
        labelEn: "Split a paper cone of mild jhalmuri with your grandchild and laugh over old neighborhood tales",
        labelBn: "নাতি-নাতনির সাথে কাগজের ঠোঙায় হালকা ঝালমুড়ি খেতে খেতে পুরোনো পাড়ার গল্প করুন",
        outcomeEn:
          "Sharing mustard-oil muri on a twilight bench makes seventy-eight feel just as tender as eight.",
        outcomeBn:
          "সন্ধ্যার বেঞ্চে বসে সরিষার তেলমাখা মুড়ি খেতে খেতে আঠাত্তর আর আট বছরের ব্যবধান নিমেষে ঘুচে যায়।",
        attributeDeltas: {
          personalSatisfaction: 16,
          socialConnections: 10,
        },
        addSkills: [],
        setFlags: {},
        ageStep: 2,
        isTurningPoint: false,
        relationshipDelta: {
          name: "Grandchild",
          role: "FAMILY",
          closenessDelta: 14,
          notesEn: "Treasures these unhurried evening walks more than any gift.",
          notesBn: "কোনো উপহারের চেয়েও এই শান্ত সন্ধ্যার হাঁটাগুলো ওদের কাছে বেশি প্রিয়।",
        },
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_octogenarian_birthday_circle",
    chapter: 8,
    minAge: 78,
    maxAge: 89,
    periodStartYear: 2010,
    periodEndYear: 2075,
    category: "family",
    emotionalTone: "celebratory",
    illustrationKey: "chapter-legacy",
    titleEn: "Eighty Candles & Bowls of Payesh",
    titleBn: "আশি বছরের জন্মদিন ও পায়েসের বাটি",
    descriptionEn:
      "Your eightieth birthday arrives! The living room overflows with marigold garlands, video calls beaming in from cousins abroad, homemade kheer-payesh, and small grandchildren arguing over who gets to sit beside you.",
    descriptionBn:
      "আপনার আশি বছরের জন্মদিন! বসার ঘর ভরে গেছে গাঁদা ফুলের মালা, বিদেশ থেকে আসা ভিডিও কল, ঘরোয়া পায়েস আর আপনার পাশে বসার জন্য নাতি-নাতনিদের মধুর খুনসুটিতে।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["birthday", "eighty", "family", "blessing"],
    choices: [
      {
        id: "bless_everyone_with_three_words",
        labelEn: "Feed everyone a spoonful of payesh and share your life's simple motto: 'Be kind, stay curious, forgive fast'",
        labelBn: "সবাইকে পায়েস খাইয়ে জীবনের সহজ মন্ত্র দিন—'দয়ালু থেকো, কৌতূহলী থেকো, দ্রুত ক্ষমা কোরো'",
        outcomeEn:
          "Your simple motto gets written inside family notebooks and remembered across continents long after the candles fade.",
        outcomeBn:
          "আপনার সহজ তিনটি কথা পরিবারের সবার ডায়েরিতে লেখা হয়ে যায় এবং বহু বছর পরও সবার পথচলার আলো হয়ে থাকে।",
        attributeDeltas: {
          personalSatisfaction: 20,
          socialConnections: 16,
          personalFreedom: 10,
        },
        addSkills: [],
        setFlags: { ch8OctogenarianMilestone: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "life",
          titleEn: "Celebrated 80 Years Surrounded by Love",
          titleBn: "ভালোবাসার মাঝে আশি বছর উদযাপন",
          summaryEn: "Marked eight rich decades surrounded by family and enduring goodwill.",
          summaryBn: "পরিবার ও অগণিত শুভাকাঙ্ক্ষীর ভালোবাসায় জীবনের আট দশক উদযাপন করলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "ask_everyone_to_tell_their_favorite_memory",
        labelEn: "Ask each person in the room to tell one funny story from the years you shared",
        labelBn: "ঘরের সবাইকে আপনার সাথে কাটানো সবচেয়ে মজার একটি স্মৃতি বলতে বলুন",
        outcomeEn:
          "For two radiant hours you hear your own life echoed back in laughter, gratitude, and unexpected tenderness.",
        outcomeBn:
          "দুই ঘণ্টা ধরে সবার হাসি, কৃতজ্ঞতা আর ভালোবাসার গল্পে নিজের জীবনটাকেই নতুন রূপে ফিরে পান।",
        attributeDeltas: {
          personalSatisfaction: 19,
          socialConnections: 15,
        },
        addSkills: [],
        setFlags: { ch8OctogenarianMilestone: true },
        ageStep: 3,
        isTurningPoint: true,
        delayedEffects: [],
      },
    ],
  },
  {
    code: "ch8_final_gratitude_horizon",
    chapter: 8,
    minAge: 80,
    maxAge: 90,
    periodStartYear: 2010,
    periodEndYear: 2075,
    category: "reflection",
    emotionalTone: "reflective",
    illustrationKey: "chapter-legacy",
    titleEn: "Golden Hour by the Open Window",
    titleBn: "খোলা জানালার পাশে গোধূলির কৃতজ্ঞতা",
    descriptionEn:
      "A gentle breeze carrying the scent of jasmine and distant river rain drifts through the open window. Looking back across childhood monsoons, struggles, friendships, and quiet mercies, your heart feels full and unafraid.",
    descriptionBn:
      "খোলা জানালা দিয়ে ভেসে আসছে বেলি ফুল আর দূরের বৃষ্টির মিষ্টি হাওয়া। শৈশবের বর্ষা, সংগ্রাম, বন্ধুত্ব আর অগণিত নীরব করুণার দিকে তাকিয়ে আপনার হৃদয় আজ পরিপূর্ণ ও নির্ভয়।",
    locationConstraints: {},
    eligibilityConditions: {},
    prerequisites: [],
    tags: ["gratitude", "legacy", "peace", "finale"],
    choices: [
      {
        id: "rest_in_deep_gratitude",
        labelEn: "Close your eyes for a moment in serene gratitude for every hand that ever held yours",
        labelBn: "জীবনে যাঁরা কখনো আপনার হাত ধরেছিলেন, তাঁদের সবার প্রতি গভীর কৃতজ্ঞতায় চোখ বুজে হাসুন",
        outcomeEn:
          "One life, infinite memories. You did not live without storms, yet you lived with heart, honesty, and love—leaving Bangladesh a little gentler than you found it.",
        outcomeBn:
          "একটি জীবন, অসীম স্মৃতি। ঝড় ছাড়া জীবন কাটেনি, তবু হৃদয়, সততা আর ভালোবাসা নিয়ে বেঁচেছেন—বাংলাদেশকে যেমন পেয়েছিলেন, তার চেয়ে একটুখানি সুন্দর করে রেখে গেলেন।",
        attributeDeltas: {
          personalSatisfaction: 20,
          personalFreedom: 16,
          socialConnections: 10,
        },
        addSkills: ["Complete Peace"],
        setFlags: { ch8LegacyComplete: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "A Life Lived With Grace & Gratitude",
          titleBn: "কৃতজ্ঞতা ও মমতায় পরিপূর্ণ একটি জীবন",
          summaryEn: "Completed the journey with peace, dignity, and enduring love.",
          summaryBn: "প্রশান্তি, মর্যাদা ও চিরন্তন ভালোবাসায় জীবনের যাত্রা পূর্ণ করলেন।",
        },
        delayedEffects: [],
      },
      {
        id: "whisper_blessing_for_next_generation",
        labelEn: "Look out at the evening sky and whisper a blessing for the children who will write tomorrow's stories",
        labelBn: "সন্ধ্যার আকাশের দিকে তাকিয়ে আগামী দিনের গল্প লিখবে যে শিশুরা, তাদের জন্য আশীর্বাদ করুন",
        outcomeEn:
          "As twilight lamps blink on across the town, you smile knowing every ending is simply room made for new beginnings.",
        outcomeBn:
          "শহরের ঘরে ঘরে সন্ধ্যাবাতি জ্বলে উঠতে দেখে আপনি হাসেন—জানেন প্রতিটি সমাপ্তিই নতুন শুরুর জন্য জায়গা করে দেওয়া।",
        attributeDeltas: {
          personalSatisfaction: 20,
          personalFreedom: 15,
          creativeDevelopment: 8,
        },
        addSkills: ["Generational Blessing"],
        setFlags: { ch8LegacyComplete: true },
        ageStep: 3,
        isTurningPoint: true,
        milestone: {
          category: "legacy",
          titleEn: "Passed the Torch to Tomorrow",
          titleBn: "আগামী প্রজন্মের হাতে জীবনের আলো",
          summaryEn: "Left hope and blessing for generations yet to bloom.",
          summaryBn: "আগামী প্রজন্মের জন্য আশা ও আশীর্বাদ রেখে গেলেন।",
        },
        delayedEffects: [],
      },
    ],
  },
];
