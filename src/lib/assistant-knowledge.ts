import { ALL_STUDENT_SERVICE_ITEMS } from "./assistant/studentServices.ts";
import { TRAINING_PAGE_ITEM, TRAINING_RESOURCES } from "./assistant/trainingResources.ts";
import type {
  AcademicSubject,
  AssistantCategory,
  AssistantKnowledgeItem,
  QuickSuggestion,
  ResourceType,
} from "./assistant/types.ts";

export type {
  AcademicSubject,
  AssistantCategory,
  AssistantKnowledgeItem,
  AssistantSearchResponse,
  ConversationContext,
  IntentType,
  QuickSuggestion,
  ResourceType,
} from "./assistant/types.ts";

export const COMMUNITY_KNOWLEDGE: AssistantKnowledgeItem[] = [
  {
    id: "news-main-group",
    category: "news-group",
    title: "مجتمع الأخبار الرئيسية والهامة",
    description: "تابع أخبار HTI والإعلانات والمعلومات المهمة للطلاب.",
    url: "https://chat.whatsapp.com/D0VRuMK7qbXLewzBPoDiCn",
    actionLabel: "انضم للجروب",
    aliases: ["جروب الأخبار", "الأخبار الرئيسية", "الأخبار المهمة", "جروب NEWS", "مجتمع الأخبار"],
  },
  {
    id: "news-shared-subjects-group",
    category: "news-group",
    title: "مجتمع جروبات المواد المشتركة",
    description: "مجتمع جروبات المواد المشتركة بين طلاب HTI.",
    url: "https://chat.whatsapp.com/EwD5y46g9S0HMCZEwxj6Od",
    actionLabel: "انضم للجروب",
    aliases: ["جروبات المواد المشتركة", "جروب المواد", "مواد مشتركة", "مجتمع المواد"],
  },
  {
    id: "news-telegram",
    category: "news-group",
    title: "قناة Telegram الخاصة بـ NEWS",
    description: "تابع منشورات مجتمع NEWS على تيليجرام.",
    url: "https://t.me/+OPBTFWlIwQIxMzdk",
    actionLabel: "افتح قناة Telegram",
    aliases: ["تلجرام", "تيليجرام", "telegram", "قناة التليجرام", "قناة تيليجرام"],
  },
  {
    id: "batch-2024",
    category: "batch-group",
    title: "مجتمع جروبات مواد دفعة 2024",
    description: "رابط مجتمع جروبات مواد دفعة 2024.",
    url: "https://chat.whatsapp.com/ILtaxG6FAHbGmfEr3hJha1",
    actionLabel: "انضم لجروب دفعة 2024",
    aliases: ["دفعة 2024", "دفعة 24", "جروب 2024", "كميونتي 2024", "مجتمع دفعة 2024", "batch 2024"],
  },
  {
    id: "batch-2025",
    category: "batch-group",
    title: "مجتمع جروبات مواد دفعة 2025",
    description: "رابط مجتمع جروبات مواد دفعة 2025.",
    url: "https://chat.whatsapp.com/F7oFbzqoLqwLLSrJSpJo5F",
    actionLabel: "انضم لجروب دفعة 2025",
    aliases: ["دفعة 2025", "دفعة 25", "جروب 2025", "كميونتي 2025", "مجتمع دفعة 2025", "batch 2025"],
  },
  {
    id: "batch-2026",
    category: "batch-group",
    title: "مجتمع جروبات مواد دفعة 2026",
    description: "رابط مجتمع جروبات مواد دفعة 2026",
    url: "https://chat.whatsapp.com/EaVp7g52byeAOWUQd2xAK7?s=sw&p=a&iam=2",
    actionLabel: "انضم لجروب دفعة 2026",
    aliases: ["دفعة 2026", "دفعة 26", "جروب 2026", "كميونتي 2026", "مجتمع دفعة 2026", "batch 2026"],
  },
  {
    id: "specialization-accounting",
    category: "specialization-group",
    title: "جروب تخصص Accounting",
    description: "مجتمع طلاب المحاسبة والمراجعة.",
    url: "https://chat.whatsapp.com/HyC2WtS1Kno59t0qRWSbpt",
    actionLabel: "انضم لجروب Accounting",
    aliases: ["accounting", "محاسبة", "المحاسبة", "جروب المحاسبة", "تخصص المحاسبة"],
  },
  {
    id: "specialization-bis",
    category: "specialization-group",
    title: "جروب تخصص BIS",
    description: "مجتمع طلاب نظم معلومات الأعمال.",
    url: "https://chat.whatsapp.com/BYIN2KaLRbb1BliENTR95Y",
    actionLabel: "انضم لجروب BIS",
    aliases: [
      "bis",
      "نظم معلومات",
      "نظم المعلومات",
      "نظم معلومات الأعمال",
      "نظم معلومات الاعمال",
      "جروب نظم",
      "تخصص نظم",
      "معلومات الأعمال",
    ],
  },
  {
    id: "specialization-business-marketing",
    category: "specialization-group",
    title: "جروب Business Administration / Marketing",
    description: "مجتمع طلاب إدارة الأعمال والتسويق.",
    url: "https://chat.whatsapp.com/KgTD91qjcJHIdWR0eFmEJr",
    actionLabel: "انضم لجروب إدارة الأعمال",
    aliases: [
      "business administration",
      "ادارة الاعمال",
      "إدارة الأعمال",
      "جروب ادارة",
      "marketing",
      "تسويق",
      "التسويق",
      "جروب التسويق",
    ],
  },
  {
    id: "unicourses-business-arabic",
    category: "study-resource",
    title: "إدارة الأعمال — عربي",
    description: "الخطة الدراسية وترتيب مواد إدارة الأعمال باللغة العربية.",
    url: "https://yousef-el3sailly.github.io/UniCourses/UniCourses_arabic.html",
    actionLabel: "فتح المصدر",
    aliases: [
      "ادارة اعمال عربي",
      "إدارة أعمال عربي",
      "الخطة العربية",
      "unicourses عربي",
      "مواد عربي",
    ],
  },
  {
    id: "unicourses-business-english",
    category: "study-resource",
    title: "إدارة الأعمال — إنجليزي",
    description: "الخطة الدراسية بمواد إدارة الأعمال ومسمياتها باللغة الإنجليزية.",
    url: "https://yousef-el3sailly.github.io/UniCourses/UniCourses_english.html",
    actionLabel: "فتح المصدر",
    aliases: [
      "ادارة اعمال انجليزي",
      "إدارة أعمال إنجليزي",
      "الخطة الانجليزية",
      "unicourses english",
      "مواد انجليزي",
    ],
  },
  {
    id: "unicourses-study-plan",
    category: "study-resource",
    title: "اللائحة والخطة الدراسية",
    description: "اللائحة الدراسية وقواعد النجاح والتحويل والساعات.",
    url: "https://yousef-el3sailly.github.io/UniCourses/study_plan.html",
    actionLabel: "فتح المصدر",
    aliases: ["اللائحة الدراسية", "الخطة الدراسية", "study plan", "لوائح الدراسة"],
  },
  {
    id: "unicourses-flowchart",
    category: "study-resource",
    title: "المخطط الدراسي — Flowchart",
    description: "شجرة المواد والمتطلبات السابقة لكل مادة.",
    url: "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
    actionLabel: "فتح شجرة المواد",
    aliases: [
      "المخطط الدراسي",
      "المخطط",
      "flowchart",
      "فلوتشارت",
      "شجرة المواد",
      "شجرة مواد",
      "متطلبات المواد",
      "المتطلبات السابقة",
      "المواد السابقة",
      "المواد التي تفتح مادة",
    ],
  },
  TRAINING_PAGE_ITEM,
  {
    id: "unicourses-computer-science",
    category: "study-resource",
    title: "علوم الحاسب",
    description: "المواد والخطط الدراسية والمصادر الخاصة بتخصص علوم الحاسب.",
    url: "https://yousef-el3sailly.github.io/UniCourses/computer_science.html",
    actionLabel: "فتح المصدر",
    aliases: ["علوم الحاسب", "computer science", "كمبيوتر ساينس", "مواد الحاسب", "تخصص الحاسب"],
  },
  {
    id: "unicourses-home",
    category: "study-resource",
    title: "موقع UniCourses الرئيسي",
    description: "افتح الصفحة الرئيسية لمصادر UniCourses HTI.",
    url: "https://yousef-el3sailly.github.io/UniCourses/home.html",
    actionLabel: "فتح المصدر",
    aliases: ["موقع unicourses", "موقع يوني كورسز", "unicourses", "موقع المصادر", "الموقع الرئيسي"],
  },
  {
    id: "platform-about",
    category: "platform",
    title: "عن NEWS × UniCourses HTI",
    description: "منصة تجمع مجتمع NEWS وأخباره مع مصادر UniCourses الأكاديمية في مكان واحد.",
    url: "/about",
    actionLabel: "اعرف عن المنصة",
    aliases: ["معلومات المنصة", "عن المنصة", "معلومات الموقع", "قصة المنصة", "مين انتم"],
  },
  {
    id: "platform-schedule",
    category: "platform",
    title: "الجدول الدراسي",
    description: "أنشئ جدولك الدراسي واحفظه لتراجعه بسهولة.",
    url: "/schedule",
    actionLabel: "افتح الجدول الدراسي",
    aliases: ["الجدول", "جدولي", "انشاء جدول", "إنشاء جدول", "جدول دراسي", "مواعيد المحاضرات"],
  },
  {
    id: "tool-cv-builder",
    category: "tool",
    title: "موقع إنشاء السيرة الذاتية (CV)",
    description: "أداة مجانية لإنشاء وتصميم CV احترافي بسهولة",
    url: "https://resumeforfree.com/ar",
    actionLabel: "افتح أداة CV",
    aliases: [
      "cv",
      "c v",
      "سي في",
      "سيفي",
      "سيرة ذاتية",
      "السيرة الذاتية",
      "أداة cv",
      "أداة السيرة الذاتية",
      "عمل cv",
      "إنشاء cv",
      "بناء cv",
      "كتابة cv",
      "عمل سيرة ذاتية",
      "إنشاء سيرة ذاتية",
      "resume",
      "resume builder",
      "resumeforfree",
    ],
  },
];

export const ASSISTANT_KNOWLEDGE: AssistantKnowledgeItem[] = [
  ...COMMUNITY_KNOWLEDGE,
  ...ALL_STUDENT_SERVICE_ITEMS,
  ...TRAINING_RESOURCES,
];

export const ASSISTANT_QUICK_QUESTIONS: QuickSuggestion[] = [
  { label: "البحث عن مادة", query: "عايز مصادر مبادئ محاسبة مالية" },
  { label: "الامتحانات السابقة", query: "عايز امتحان" },
  { label: "الملخصات", query: "عايز ملخص" },
  { label: "المحاضرات", query: "عايز محاضرات قواعد البيانات" },
  { label: "التدريب الصيفي", query: "التدريب الصيفي" },
  { label: "اللوائح الدراسية", query: "لائحة إدارة الأعمال" },
  { label: "شجرة المواد", query: "شجرة المواد" },
  { label: "خدمات الطلاب", query: "خدمات الطلاب" },
  { label: "جروبات الدفعات", query: "جروبات الدفعات" },
  { label: "جروبات التخصصات", query: "جروبات التخصصات" },
  { label: "جروبات NEWS", query: "جروبات NEWS" },
  { label: "أداة عمل CV", query: "أداة CV" },
];

export const ASSISTANT_WELCOME =
  "أهلاً بيك في UniCourses Assistant 👋\nأنا مساعدك الأكاديمي في مجتمع HTI، اسألني عن أي مادة دراسية (ملخصات، امتحانات ميدتيرم أو فاينل، محاضرات)، أو التدريب الصيفي، اللوائح، شجرة المواد، خدمات الطلاب، وجروبات الدفعات والتخصصات.";

export const ASSISTANT_UNKNOWN =
  "مش لاقي مصدر موثوق للمعلومة دي حاليًا، ممكن تتأكد من اسم المادة أو توضّح سؤالك أكتر؟ أقدر أساعدك في المواد الدراسية، التدريب الصيفي، اللوائح، شجرة المواد، خدمات التسجيل والحساب الأكاديمي، وجروبات NEWS والدفعات.";

export function subjectToKnowledgeItem(
  subject: AcademicSubject,
  requestedType?: ResourceType,
): AssistantKnowledgeItem {
  const actionLabel =
    requestedType === "all" ? `فتح مصادر ${subject.name}` : `فتح ملفات ${subject.name}`;

  const item: AssistantKnowledgeItem = {
    id: subject.id,
    category: "academic-subject",
    title: `مادة: ${subject.name}`,
    description:
      "فولدر Google Drive الخاص بالمادة — افتحه لمراجعة الملفات المتاحة بداخله من محاضرات وملخصات وامتحانات إن وُجدت.",
    url: subject.driveUrl,
    actionLabel,
    badge: subject.category === "core" ? "مواد أساسية" : "مواد متخصصة",
    aliases: subject.aliases,
  };
  if (subject.linkNote) {
    item.note = subject.linkNote;
  }
  return item;
}
