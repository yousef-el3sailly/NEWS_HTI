import { BUSINESS_ADMIN_SUBTRACKS, RESOURCE_LABEL_MAP } from "./academicAliases.ts";
import {
  normalizeArabicToken,
  normalizeAssistantText,
  tokenizeNormalized,
} from "./arabicNormalizer.ts";
import { detectIntent } from "./intentMatcher.ts";
import {
  ALL_STUDENT_SERVICE_ITEMS,
  IMPORTANT_VIDEOS_SERVICE,
  STUDENT_GUIDES,
} from "./studentServices.ts";
import { findSubjectById, matchAcademicSubject } from "./subjectMatcher.ts";
import { TRAINING_PAGE_ITEM, TRAINING_RESOURCES } from "./trainingResources.ts";
import type {
  AcademicSubject,
  AssistantCategory,
  AssistantKnowledgeItem,
  AssistantSearchResponse,
  ConversationContext,
  QuickSuggestion,
  ResourceType,
} from "./types.ts";
import {
  ASSISTANT_UNKNOWN,
  COMMUNITY_KNOWLEDGE,
  subjectToKnowledgeItem,
} from "../assistant-knowledge.ts";

const DEFAULT_SUGGESTIONS: QuickSuggestion[] = [
  { label: "مبادئ محاسبة مالية", query: "عايز مصادر مبادئ محاسبة مالية" },
  { label: "مبادئ الاقتصاد", query: "عايز مصادر مبادئ الاقتصاد" },
  { label: "التدريب الصيفي", query: "التدريب الصيفي" },
  { label: "شجرة المواد", query: "شجرة المواد" },
  { label: "خدمات الطلاب", query: "خدمات الطلاب" },
];

function subjectFollowUpSuggestions(subjectName: string): QuickSuggestion[] {
  return [
    { label: "جميع مصادر المادة", query: `عايز كل ملفات ${subjectName}` },
    { label: "البحث عن امتحانات", query: "طب والامتحانات؟" },
    { label: "البحث عن ملخصات", query: "طب والملخصات؟" },
    { label: "البحث عن محاضرات", query: "عايز المحاضرات كمان" },
  ];
}

function matchesAnyTerm(normalizedQuery: string, tokens: string[], ...terms: string[]): boolean {
  const stemmedTokens = tokens.map((t) => normalizeArabicToken(t));
  return terms.some((term) => {
    const normTerm = normalizeAssistantText(term);
    if (!normTerm) return false;
    if (` ${normalizedQuery} `.includes(` ${normTerm} `)) return true;
    if (!normTerm.includes(" ")) {
      const termStem = normalizeArabicToken(normTerm);
      return tokens.includes(normTerm) || stemmedTokens.includes(termStem);
    }
    return false;
  });
}

function getBatchYear(query: string): string | null {
  const match = query.match(/(?:دفعه\s*)?(202[1-9]|2[1-9])\b/);
  if (!match?.[1]) return null;
  const value = match[1];
  return value.length === 2 ? `20${value}` : value;
}

function formatSubjectResponseText(subject: AcademicSubject, resourceType: ResourceType): string {
  const baseIntro = `أكيد! 👋 لقيتلك مصادر مادة ${subject.name}.\n\n📚 المادة: ${subject.name}`;

  let detailLine: string;
  switch (resourceType) {
    case "final":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها امتحانات الفاينل والملخصات والمحاضرات إن كانت موجودة.";
      break;
    case "midterm":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها امتحانات الميدتيرم والملخصات إن كانت موجودة.";
      break;
    case "exams":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها الامتحانات السابقة والملخصات إن كانت موجودة.";
      break;
    case "summary":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها الملخصات والمذكرات والشيتات إن كانت موجودة.";
      break;
    case "lectures":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها المحاضرات وملفات الشرح إن كانت موجودة.";
      break;
    case "references":
      detailLine =
        "تقدر تفتح فولدر المادة وتشوف الملفات المتاحة فيه، ومنها المراجع والكتب المتاحة إن كانت موجودة.";
      break;
    default:
      return (
        `تمام! 👌 ده فولدر مادة ${subject.name}.\n\n` +
        "تقدر تراجع الملفات الموجودة داخله وتوصل للمحاضرات والملخصات والامتحانات والمراجع المتاحة." +
        (subject.linkNote ? `\n\n⚠️ ${subject.linkNote}` : "")
      );
  }

  return `${baseIntro}\n\n${detailLine}${subject.linkNote ? `\n\n⚠️ ${subject.linkNote}` : ""}`;
}

function missingSubjectPrompt(resourceType: ResourceType): string {
  switch (resourceType) {
    case "midterm":
      return "أكيد! امتحان ميدتيرم أي مادة؟";
    case "final":
      return "أكيد! امتحان فاينل أي مادة؟";
    case "exams":
      return "أكيد! امتحان أي مادة؟";
    case "summary":
      return "أكيد! ملخص أو شيت أي مادة؟";
    case "lectures":
      return "أكيد! محاضرات أي مادة؟";
    case "references":
      return "أكيد! مراجع أي مادة؟";
    case "all":
      return "أكيد! تقصد كل ملفات أي مادة؟";
  }
}

function scoreKnowledgeList(
  query: string,
  tokens: string[],
  items: AssistantKnowledgeItem[],
): AssistantKnowledgeItem[] {
  const uniqueTokens = new Set(tokens);
  const ranked = items
    .map((item) => {
      let score = 0;
      const aliases = item.aliases.map(normalizeAssistantText);
      for (const alias of aliases) {
        if (!alias) continue;
        if (query === alias) {
          score = Math.max(score, 20 + alias.length / 10);
          continue;
        }
        if (` ${query} `.includes(` ${alias} `)) {
          score = Math.max(score, alias.length <= 4 ? 10 : 14 + Math.min(alias.length / 12, 4));
          continue;
        }
        const aliasTokens = alias.split(" ").filter((token) => token.length > 1);
        const overlap = aliasTokens.filter((token) => uniqueTokens.has(token)).length;
        if (overlap > 0) {
          score = Math.max(score, overlap * 3 + (overlap === aliasTokens.length ? 3 : 0));
        }
      }
      return { item, score };
    })
    .filter(({ score }) => score >= 6)
    .sort((a, b) => b.score - a.score);

  if (!ranked[0]) return [];
  const bestScore = ranked[0].score;
  return ranked
    .filter(({ score }) => score === bestScore)
    .slice(0, 4)
    .map(({ item }) => item);
}

function detectBusinessAdminSubtrack(normalizedQuery: string): string | null {
  for (const track of BUSINESS_ADMIN_SUBTRACKS) {
    const normKey = normalizeAssistantText(track.key);
    if (` ${normalizedQuery} `.includes(` ${normKey} `)) {
      return track.label;
    }
  }
  return null;
}

function findItemById(id: string): AssistantKnowledgeItem | undefined {
  return (
    COMMUNITY_KNOWLEDGE.find((item) => item.id === id) ??
    ALL_STUDENT_SERVICE_ITEMS.find((item) => item.id === id) ??
    TRAINING_RESOURCES.find((item) => item.id === id)
  );
}

function matchTrainingQuery(
  normalizedQuery: string,
  tokens: string[],
  context: ConversationContext,
): AssistantSearchResponse | null {
  const has = (...terms: string[]) => matchesAnyTerm(normalizedQuery, tokens, ...terms);

  const isTrainingTopic =
    has("تدريب", "التدريب", "summer training", "training") ||
    (context.lastTopic === "training" &&
      (tokens.some((t) => t === "a" || t === "b" || t === "c") ||
        has("اسئله", "تقرير", "مكونات", "عناصر")));

  if (!isTrainingTopic) return null;

  const hasToken = (t: string) => tokens.includes(t);
  const reportA = findItemById("training-report-a");
  const reportB = findItemById("training-report-b");
  const reportC = findItemById("training-report-c");
  const reportComponents = findItemById("training-report-components");
  const reportsGeneral = findItemById("training-reports-general");
  const trainingQuestions = findItemById("training-questions");
  const trainingMain = findItemById("training-main-folder");

  const nextContext: ConversationContext = { lastTopic: "training" };
  const trainingSuggestions: QuickSuggestion[] = [
    { label: "مكونات التقرير", query: "محتاج مكونات ريبورت التدريب" },
    { label: "أسئلة التدريب", query: "فين أسئلة التدريب؟" },
    { label: "تقارير تدريب قديمة", query: "عايز تقارير تدريب قديمة" },
    { label: "عناصر التدريب", query: "عناصر التدريب" },
  ];

  if (hasToken("a") && reportA) {
    return {
      intent: "academic_info",
      text: "أكيد! 👋 ده مجلد تقارير التدريب القديمة الخاص بتدريب A.",
      results: [reportA],
      context: nextContext,
      suggestions: trainingSuggestions,
    };
  }
  if (hasToken("b") && reportB) {
    return {
      intent: "academic_info",
      text: "أكيد! 👋 ده مجلد تقارير التدريب القديمة الخاص بتدريب B.",
      results: [reportB],
      context: nextContext,
      suggestions: trainingSuggestions,
    };
  }
  if (hasToken("c") && reportC) {
    return {
      intent: "academic_info",
      text: "أكيد! 👋 ده مجلد تقارير التدريب القديمة الخاص بتدريب C.",
      results: [reportC],
      context: nextContext,
      suggestions: trainingSuggestions,
    };
  }

  if (has("اسئله", "بنك اسئله", "questions")) {
    if (trainingQuestions) {
      return {
        intent: "academic_info",
        text: "اتفضل 👋 ده مجلد أسئلة التدريب المهمة لمساعدتك في الاستعداد للمناقشة.",
        results: [trainingQuestions],
        context: nextContext,
        suggestions: trainingSuggestions,
      };
    }
  }

  if (has("مكونات", "شكل", "اعمل تقرير", "كتابه تقرير", "هيكل")) {
    const items = [reportComponents, reportsGeneral].filter(
      (item): item is AssistantKnowledgeItem => Boolean(item),
    );
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 ده مستند مكونات وشكل تقرير التدريب الصيفي، ومعاه مجلد تقارير التدريب العامة للاستعانة بيها كنماذج.",
      results: has("مكونات", "شكل") && reportComponents ? [reportComponents] : items,
      context: nextContext,
      suggestions: [
        { label: "تدريب A", query: "عايز تقرير تدريب A" },
        { label: "تدريب B", query: "عايز تقرير تدريب B" },
        { label: "تدريب C", query: "عايز تقرير تدريب C" },
        { label: "أسئلة التدريب", query: "فين أسئلة التدريب؟" },
      ],
    };
  }

  if (has("تقرير", "تقارير", "قديمه", "نماذج", "reports")) {
    if (reportsGeneral) {
      return {
        intent: "academic_info",
        text: "اتفضل 👋 ده مجلد تقارير التدريب القديمة العام. لو محتاج تقارير خاصة بتدريب A أو B أو C تقدر تختارهم من تحت.",
        results: [reportsGeneral],
        context: nextContext,
        suggestions: [
          { label: "تدريب A", query: "عايز تقرير تدريب A" },
          { label: "تدريب B", query: "عايز تقرير تدريب B" },
          { label: "تدريب C", query: "عايز تقرير تدريب C" },
          { label: "مكونات التقرير", query: "محتاج مكونات ريبورت التدريب" },
        ],
      };
    }
  }

  // General training or elements ("عناصر التدريب" / "التدريب الصيفي")
  const generalItems = [TRAINING_PAGE_ITEM, trainingMain].filter(
    (item): item is AssistantKnowledgeItem => Boolean(item),
  );
  return {
    intent: "academic_info",
    text: "أكيد! 👋 دي مصادر وعناصر التدريب الصيفي والمجلد الرئيسي للتدريب.",
    results: generalItems,
    context: nextContext,
    suggestions: trainingSuggestions,
  };
}

function matchRegulationsAndFlowchart(
  normalizedQuery: string,
  tokens: string[],
): AssistantSearchResponse | null {
  const has = (...terms: string[]) => matchesAnyTerm(normalizedQuery, tokens, ...terms);

  const regBusiness = findItemById("regulation-business-admin");
  const regCS = findItemById("regulation-computer-science");
  const flowchart = findItemById("unicourses-flowchart");
  const studyPlan = findItemById("unicourses-study-plan");
  const bizGroup = findItemById("specialization-bis");
  const bizArabic = findItemById("unicourses-business-arabic");
  const bizEnglish = findItemById("unicourses-business-english");

  // Computer Science regulation
  if (
    has("لايحه", "لوايح", "regulation") &&
    has("علوم الحاسب", "حاسب", "computer science", "كمبيوتر ساينس", "cs") &&
    regCS
  ) {
    return {
      intent: "academic_info",
      text: "اتفضل 👋 ده ملف اللائحة الدراسية الخاصة بتخصص علوم الحاسب (Computer Science).",
      results: [regCS],
      context: { lastTopic: "regulation" },
      suggestions: [
        { label: "صفحة علوم الحاسب", query: "علوم الحاسب" },
        { label: "شجرة المواد", query: "شجرة المواد" },
        { label: "خدمات الطلاب", query: "خدمات الطلاب" },
      ],
    };
  }

  // Business Administration & Subtrack Regulations (or general regulation request)
  if (has("لايحه", "لوايح", "قسم اداره الاعمال", "regulation") && regBusiness) {
    const track = detectBusinessAdminSubtrack(normalizedQuery);
    if (track) {
      return {
        intent: "academic_info",
        text: `أكيد! 👋 تخصص ${track} هو تخصص تابع لقسم إدارة الأعمال وليس قسمًا مستقلاً وفق اللوائح المعتمدة، وله نفس اللائحة الدراسية لقسم إدارة الأعمال.\n\nتقدر تفتح ملف اللائحة من هنا:`,
        results: has("خطه") && studyPlan ? [regBusiness, studyPlan] : [regBusiness],
        context: { lastTopic: "regulation" },
        suggestions: [
          { label: "شجرة المواد", query: "شجرة المواد" },
          { label: "لائحة علوم الحاسب", query: "لائحة علوم الحاسب" },
          { label: "التدريب الصيفي", query: "التدريب الصيفي" },
        ],
      };
    }

    const results = [regBusiness, regCS, studyPlan].filter((item): item is AssistantKnowledgeItem =>
      Boolean(item),
    );
    return {
      intent: "academic_info",
      text: "أكيد! 👋 تخصصات نظم معلومات الأعمال (BIS)، والمحاسبة، والتسويق، وإدارة الأعمال، والاقتصاد تابعة لقسم إدارة الأعمال وليست أقسامًا مستقلة.\n\nدي اللوائح الدراسية المتاحة حسب القسم:",
      results,
      context: { lastTopic: "regulation" },
      suggestions: [
        { label: "لائحة إدارة الأعمال", query: "لائحة إدارة الأعمال" },
        { label: "لائحة علوم الحاسب", query: "لائحة علوم الحاسب" },
        { label: "شجرة المواد", query: "شجرة المواد" },
      ],
    };
  }

  // Flowchart / Study Tree
  if (
    has(
      "شجره المواد",
      "شجره مواد",
      "شجره",
      "مخطط",
      "المخطط الدراسي",
      "flowchart",
      "فلوتشارت",
      "تفتح ماده",
      "متطلبات المواد",
      "المتطلبات السابقه",
      "المواد السابقه",
    ) &&
    flowchart
  ) {
    const track = detectBusinessAdminSubtrack(normalizedQuery);
    const note = track
      ? `\n\n📌 ملحوظة: تخصص ${track} يندرج تحت قسم إدارة الأعمال، وهتلاقي مواده ومتطلباتها داخل المخطط الدراسي.`
      : "";
    return {
      intent: "academic_info",
      text: `أكيد! 👋 ده رابط شجرة المواد والمخطط الدراسي (Flowchart) لمعرفة المواد والمتطلبات السابقة لكل مادة.${note}`,
      results: [flowchart],
      context: { lastTopic: "flowchart" },
      suggestions: [
        { label: "لائحة إدارة الأعمال", query: "لائحة إدارة الأعمال" },
        { label: "إدارة الأعمال عربي", query: "إدارة أعمال عربي" },
        { label: "إدارة الأعمال إنجليزي", query: "إدارة أعمال إنجليزي" },
      ],
    };
  }

  // "عايز مصادر مادة BIS" / "مواد BIS" (not group inquiry)
  if (has("bis") && has("ماده", "مصدر", "مواد", "ملخص", "امتحان") && !has("جروب", "كميونتي")) {
    const results = [flowchart, regBusiness, bizGroup, bizEnglish, bizArabic].filter(
      (item): item is AssistantKnowledgeItem => Boolean(item),
    );
    return {
      intent: "academic_info",
      text:
        "ملحوظة مهمة 👋: نظم معلومات الأعمال (BIS) هو تخصص تابع لقسم إدارة الأعمال وليس مادة واحدة باسم BIS.\n\n" +
        "جمعتلك أهم المصادر الخاصة بتخصص BIS (شجرة المواد، اللائحة، جروب التخصص، والخطط)، وتقدر كمان تختار من أشهر مواد التخصص تحت:",
      results,
      context: { lastTopic: "bis" },
      suggestions: [
        { label: "نظم المعلومات الإدارية", query: "نظم المعلومات الإدارية" },
        { label: "قواعد البيانات", query: "قواعد البيانات" },
        { label: "تحليل وتصميم نظم", query: "تحليل وتصميم نظم معلومات" },
        { label: "أنظمة معلومات المؤسسات", query: "أنظمة معلومات المؤسسات" },
      ],
    };
  }

  return null;
}

function matchStudentServices(
  normalizedQuery: string,
  tokens: string[],
): AssistantSearchResponse | null {
  const has = (...terms: string[]) => matchesAnyTerm(normalizedQuery, tokens, ...terms);

  // Browse all student services
  if (has("خدمات الطلاب", "شروحات الطلاب", "ارشادات الطلاب", "الخدمات الطلابيه")) {
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 دي أهم الشروحات والإرشادات المتاحة للطلاب:",
      results: [...STUDENT_GUIDES.slice(0, 6), IMPORTANT_VIDEOS_SERVICE],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "طريقة التسجيل", query: "طريقة التسجيل" },
        { label: "سحب المواد", query: "ازاي أسحب مادة؟" },
        { label: "تفعيل الإيميل", query: "ازاي أفعل الإيميل الأكاديمي؟" },
        { label: "معرفة الدرجات", query: "عايز أعرف درجات الميدتيرم" },
      ],
    };
  }

  const grad = findItemById("service-graduation-project");
  if (has("مشروع التخرج", "graduation project", "الجراديويشن") && grad) {
    return {
      intent: "academic_info",
      text: "اتفضل 👋 ده الملف الشامل لمعلومات وأسئلة مشروع التخرج.",
      results: [grad],
      context: { lastTopic: "graduation-project" },
      suggestions: [
        { label: "التدريب الصيفي", query: "التدريب الصيفي" },
        { label: "شجرة المواد", query: "شجرة المواد" },
      ],
    };
  }

  const regGuide = findItemById("service-registration");
  const mobileGuide = findItemById("service-mobile-registration");
  const dropGuide = findItemById("service-drop-course");
  const questGuide = findItemById("service-questionnaire");
  const emailGuide = findItemById("service-academic-email");
  const accountGuide = findItemById("service-email-account");
  const teamsGuide = findItemById("service-teams");
  const petitionGuide = findItemById("service-petition-grades");
  const midtermGuide = findItemById("service-midterm-grades");

  // Important videos
  if (has("فيديو", "فيديوهات", "videos")) {
    const items: AssistantKnowledgeItem[] = [IMPORTANT_VIDEOS_SERVICE];
    if (has("تسجيل") && regGuide) items.push(regGuide);
    if (has("ايميل", "حساب") && emailGuide) items.push(emailGuide);
    if (has("سحب") && dropGuide) items.push(dropGuide);
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 ده مجلد الفيديوهات المهمة اللي بيشرح الخطوات الأساسية للطلاب.",
      results: items,
      context: { lastTopic: "videos" },
      suggestions: [
        { label: "طريقة التسجيل", query: "طريقة التسجيل" },
        { label: "تفعيل الإيميل", query: "ازاي أفعل الإيميل الأكاديمي؟" },
        { label: "التسجيل على الموبايل", query: "عايز شرح التسجيل على الموبايل" },
      ],
    };
  }

  if (has("استبيان", "الاستبيان") && questGuide) {
    return {
      intent: "procedure_guide",
      text: "اتفضل 👋 ده شرح طريقة عمل الاستبيان خطوة بخطوة.",
      results: [questGuide],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "طريقة التسجيل", query: "طريقة التسجيل" },
        { label: "فيديوهات مهمة", query: "في فيديو يشرح التسجيل؟" },
      ],
    };
  }

  if (has("سحب", "حذف ماده") && dropGuide) {
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 ده شرح طريقة سحب المواد.",
      results: [dropGuide],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "طريقة التسجيل", query: "طريقة التسجيل" },
        { label: "شجرة المواد", query: "شجرة المواد" },
      ],
    };
  }

  if (has("teams", "تيمز") && teamsGuide) {
    return {
      intent: "procedure_guide",
      text: "اتفضل 👋 ده شرح خطوات التسجيل والدخول على Microsoft Teams.",
      results: [teamsGuide],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "تفعيل الإيميل", query: "ازاي أفعل الإيميل الأكاديمي؟" },
        { label: "فيديوهات مهمة", query: "فيديوهات مهمة" },
      ],
    };
  }

  if (has("ايميل", "الحساب الاكاديمي")) {
    const items = [emailGuide, accountGuide].filter((item): item is AssistantKnowledgeItem =>
      Boolean(item),
    );
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 دي الأدلة الخاصة بتفعيل الإيميل والحساب الأكاديمي:",
      results: items,
      context: { lastTopic: "services" },
      suggestions: [
        { label: "التسجيل على Teams", query: "ازاي أسجل على Teams؟" },
        { label: "طريقة التسجيل", query: "طريقة التسجيل" },
      ],
    };
  }

  if (has("التماس", "درجات", "النتيجه", "اعمال السنه")) {
    if (has("ميدتيرم", "اعمال السنه") && midtermGuide) {
      return {
        intent: "procedure_guide",
        text: "اتفضل 👋 ده شرح طريقة معرفة درجات الميدتيرم وأعمال السنة.",
        results: [midtermGuide],
        context: { lastTopic: "services" },
        suggestions: [
          { label: "الالتماس والدرجات", query: "الالتماس ومعرفة الدرجات" },
          { label: "فيديوهات مهمة", query: "فيديوهات مهمة" },
        ],
      };
    }
    if (has("التماس") && petitionGuide) {
      return {
        intent: "procedure_guide",
        text: "اتفضل 👋 ده دليل الالتماس ومعرفة الدرجات.",
        results: [petitionGuide],
        context: { lastTopic: "services" },
        suggestions: [{ label: "درجات الميدتيرم", query: "عايز أعرف درجات الميدتيرم" }],
      };
    }
    const items = [petitionGuide, midtermGuide].filter((item): item is AssistantKnowledgeItem =>
      Boolean(item),
    );
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 دي الأدلة المتاحة لمعرفة الدرجات والالتماس:",
      results: items,
      context: { lastTopic: "services" },
      suggestions: [{ label: "فيديوهات مهمة", query: "فيديوهات مهمة" }],
    };
  }

  if (has("iphone", "android", "موبايل", "الموبايل", "هاتف") && has("تسجيل") && mobileGuide) {
    return {
      intent: "procedure_guide",
      text: "اتفضل 👋 ده شرح طريقة التسجيل على الموبايل (iPhone وAndroid).",
      results: [mobileGuide],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "طريقة التسجيل العامة", query: "طريقة التسجيل" },
        { label: "فيديوهات الشرح", query: "في فيديو يشرح التسجيل؟" },
      ],
    };
  }

  if (has("طريقه التسجيل", "تسجيل المواد", "خطوات التسجيل", "التسجيل") && !has("teams")) {
    const items = [regGuide, mobileGuide].filter((item): item is AssistantKnowledgeItem =>
      Boolean(item),
    );
    return {
      intent: "procedure_guide",
      text: "أكيد! 👋 ده شرح طريقة التسجيل للطلاب:",
      results: has("موبايل") || !mobileGuide ? items : [regGuide!],
      context: { lastTopic: "services" },
      suggestions: [
        { label: "التسجيل على الموبايل", query: "عايز شرح التسجيل على الموبايل" },
        { label: "فيديو شرح التسجيل", query: "في فيديو يشرح التسجيل؟" },
        { label: "سحب المواد", query: "ازاي أسحب مادة؟" },
      ],
    };
  }

  return null;
}

function browseCommunityByIntent(normalizedQuery: string): AssistantKnowledgeItem[] | null {
  const has = (...terms: string[]) => terms.some((term) => normalizedQuery.includes(term));
  const year = getBatchYear(normalizedQuery);
  const categoryItems = (category: AssistantCategory) =>
    COMMUNITY_KNOWLEDGE.filter((item) => item.category === category);

  if (year) {
    const match = COMMUNITY_KNOWLEDGE.find(
      (item) => item.category === "batch-group" && item.id === `batch-${year}`,
    );
    return match ? [match] : [];
  }

  if (has("جروبات الدفعات", "جروب الدفعات", "دفعات", "الدفعات", "batch groups")) {
    return categoryItems("batch-group");
  }

  if (has("جروبات التخصصات", "جروب التخصصات", "تخصصات", "التخصصات", "specialization groups")) {
    return categoryItems("specialization-group");
  }

  if (
    has("جروبات news", "جروب news", "جروبات الاخبار", "جروب الاخبار", "مجتمع news") &&
    !has("تيليجرام", "تلجرام", "telegram")
  ) {
    return categoryItems("news-group");
  }

  if (has("الخطط والمخططات", "خطط ومخططات", "الخطط الدراسيه", "الخطط", "المخططات")) {
    return COMMUNITY_KNOWLEDGE.filter(
      (item) => item.id === "unicourses-study-plan" || item.id === "unicourses-flowchart",
    );
  }

  if (has("المصادر الدراسيه", "كل المصادر", "مصادر unicourses", "المصادر الاكاديميه")) {
    return categoryItems("study-resource");
  }

  if (has("ادوات", "الادوات", "ادوات مفيده", "ادوات الطلاب")) {
    return categoryItems("tool");
  }

  return null;
}

function isCommunityGroupQuery(normalizedQuery: string): boolean {
  const tokens = tokenizeNormalized(normalizedQuery);
  return tokens.some((t) =>
    [
      "جروب",
      "جروبات",
      "كميونتي",
      "مجتمع",
      "دفعه",
      "تلجرام",
      "تيليجرام",
      "telegram",
      "news",
    ].includes(t),
  );
}

function buildCommunityText(results: AssistantKnowledgeItem[]): string {
  if (results.length > 1) return "أكيد! 👋 دي المعلومات المتاحة:";
  const item = results[0];
  if (!item) return ASSISTANT_UNKNOWN;
  if (item.category === "batch-group") return `أكيد! 👋 ده ${item.title}.`;
  if (item.category === "specialization-group") {
    return `أكيد! 👋 ده مجتمع ${item.title.replace("جروب تخصص ", "تخصص ")}.`;
  }
  if (item.category === "news-group") return `اتفضل 👋 ${item.title}:`;
  return `اتفضل 👋 ده ${item.title}. ${item.description}`;
}

export function searchAssistantWithContext(
  question: string,
  context: ConversationContext = {},
): AssistantSearchResponse {
  const normalized = normalizeAssistantText(question);
  if (!normalized) {
    return {
      intent: "unknown",
      text: ASSISTANT_UNKNOWN,
      results: [],
      context,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  const tokens = tokenizeNormalized(normalized);
  const detected = detectIntent(question);

  // Guard: exam dates/schedules are not in the local knowledge base
  if (detected.isExamScheduleQuery) {
    return {
      intent: "unknown",
      text: ASSISTANT_UNKNOWN,
      results: [],
      context,
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  // 1. Resolve pending disambiguation if user replied with choice ("1" / "2" / "الأولى" / "التانية")
  if (context.pendingClarificationSubjectIds && context.pendingClarificationSubjectIds.length > 0) {
    let pickedIndex = -1;
    if (tokens.some((t) => t === "1" || t === "الاول" || t === "الاولي")) pickedIndex = 0;
    else if (
      tokens.some(
        (t) => t === "2" || t === "التاني" || t === "التانيه" || t === "الثاني" || t === "الثانيه",
      )
    ) {
      pickedIndex = 1;
    }

    if (pickedIndex >= 0 && context.pendingClarificationSubjectIds[pickedIndex]) {
      const picked = findSubjectById(context.pendingClarificationSubjectIds[pickedIndex]!);
      if (picked) {
        const resourceType = context.pendingResourceType ?? detected.resourceType ?? "all";
        return {
          intent: detected.intent === "unknown" ? "subject_search" : detected.intent,
          text: formatSubjectResponseText(picked, resourceType),
          results: [subjectToKnowledgeItem(picked, resourceType)],
          context: {
            lastSubjectId: picked.id,
            lastSubjectName: picked.name,
            lastResourceType: resourceType,
            lastTopic: "subject",
          },
          suggestions: subjectFollowUpSuggestions(picked.name),
          matchedSubject: picked,
        };
      }
    }
  }

  // 2. Community browse intents (batches, specializations, NEWS groups, plans, tools)
  const browseResults = browseCommunityByIntent(normalized);
  if (browseResults) {
    return {
      intent: "academic_info",
      text: buildCommunityText(browseResults),
      results: browseResults,
      context: { lastTopic: "community" },
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  // 3. Explicit community/group query (e.g. "أنا تخصص BIS", "جروب نظم معلومات", "جروب المحاسبة")
  if (
    isCommunityGroupQuery(normalized) ||
    (tokens.some((t) => t === "تخصص") &&
      !normalized.includes("لايحه") &&
      !normalized.includes("شجره"))
  ) {
    const groupResults = scoreKnowledgeList(
      normalized,
      tokens,
      COMMUNITY_KNOWLEDGE.filter(
        (item) =>
          item.category === "news-group" ||
          item.category === "batch-group" ||
          item.category === "specialization-group",
      ),
    );
    if (groupResults.length > 0) {
      return {
        intent: "academic_info",
        text: buildCommunityText(groupResults),
        results: groupResults,
        context: { lastTopic: "community" },
        suggestions: DEFAULT_SUGGESTIONS,
      };
    }
  }

  // 4. Regulations & Flowchart (with Business Admin specialization rule)
  const regulationOrFlowchart = matchRegulationsAndFlowchart(normalized, tokens);
  if (regulationOrFlowchart) {
    return regulationOrFlowchart;
  }

  // 5. Summer Training resources & reports
  const trainingResult = matchTrainingQuery(normalized, tokens, context);
  if (trainingResult) {
    return trainingResult;
  }

  // 6. Student Services, Tutorials, Videos, Graduation Project
  const serviceResult = matchStudentServices(normalized, tokens);
  if (serviceResult) {
    return serviceResult;
  }

  // 7. Academic Subject Matching
  const subjectMatch = matchAcademicSubject(question);
  if (subjectMatch.status === "matched") {
    const subject = subjectMatch.subject;
    const effectiveResource: ResourceType =
      detected.resourceType ?? context.pendingResourceType ?? "all";
    const effectiveIntent =
      detected.resourceType !== undefined
        ? detected.intent
        : context.pendingResourceType === "midterm"
          ? "resource_midterm"
          : context.pendingResourceType === "final"
            ? "resource_final"
            : context.pendingResourceType === "exams"
              ? "resource_exams"
              : context.pendingResourceType === "summary"
                ? "resource_summary"
                : context.pendingResourceType === "lectures"
                  ? "resource_lectures"
                  : context.pendingResourceType === "references"
                    ? "resource_references"
                    : "subject_search";

    return {
      intent: effectiveIntent,
      text: formatSubjectResponseText(subject, effectiveResource),
      results: [subjectToKnowledgeItem(subject, effectiveResource)],
      context: {
        lastSubjectId: subject.id,
        lastSubjectName: subject.name,
        lastResourceType: effectiveResource,
        lastTopic: "subject",
      },
      suggestions: subjectFollowUpSuggestions(subject.name),
      matchedSubject: subject,
    };
  }

  if (subjectMatch.status === "ambiguous") {
    const namesList = subjectMatch.candidates.map((s) => `• ${s.name}`).join("\n");
    const resourceType = detected.resourceType ?? context.pendingResourceType;
    const nextContext: ConversationContext = {
      ...context,
      pendingClarificationSubjectIds: subjectMatch.candidates.map((s) => s.id),
    };
    if (resourceType) {
      nextContext.pendingResourceType = resourceType;
    }

    return {
      intent: detected.intent,
      text: `لقيت أكتر من مادة قريبة من سؤالك، تقصد أي مادة فيهم؟\n${namesList}`,
      results: [],
      context: nextContext,
      suggestions: subjectMatch.candidates.map((s) => ({
        label: s.name,
        query:
          resourceType && resourceType !== "all"
            ? `${RESOURCE_LABEL_MAP[resourceType]} ${s.name}`
            : s.name,
      })),
    };
  }

  // 8. Resource-only / Follow-up query without explicit subject name in current message
  if (detected.isResourceOnlyQuery && detected.resourceType) {
    if (context.lastSubjectId) {
      const lastSubject = findSubjectById(context.lastSubjectId);
      if (lastSubject) {
        return {
          intent: detected.intent,
          text: formatSubjectResponseText(lastSubject, detected.resourceType),
          results: [subjectToKnowledgeItem(lastSubject, detected.resourceType)],
          context: {
            lastSubjectId: lastSubject.id,
            lastSubjectName: lastSubject.name,
            lastResourceType: detected.resourceType,
            lastTopic: "subject",
          },
          suggestions: subjectFollowUpSuggestions(lastSubject.name),
          matchedSubject: lastSubject,
        };
      }
    }

    return {
      intent: detected.intent,
      text: missingSubjectPrompt(detected.resourceType),
      results: [],
      context: {
        ...context,
        pendingResourceType: detected.resourceType,
      },
      suggestions: [
        { label: "مبادئ محاسبة مالية", query: "مبادئ محاسبة مالية" },
        { label: "مبادئ الاقتصاد", query: "مبادئ الاقتصاد" },
        { label: "مبادئ إدارة الأعمال", query: "مبادئ إدارة الأعمال" },
        { label: "قواعد البيانات", query: "قواعد البيانات" },
      ],
    };
  }

  // 9. General Community / Platform / Tool / UniCourses fallback
  // Do not match group items if the query was asking for a specific subject/course resource.
  const isSubjectResourceAttempt =
    tokens.some((t) => ["ماده", "مذاكره", "مصدر", "ملف"].includes(t)) ||
    Boolean(detected.resourceType);

  const fallbackItems = isSubjectResourceAttempt
    ? COMMUNITY_KNOWLEDGE.filter(
        (item) =>
          item.category !== "specialization-group" &&
          item.category !== "batch-group" &&
          item.category !== "news-group",
      )
    : COMMUNITY_KNOWLEDGE;

  const communityResults = scoreKnowledgeList(normalized, tokens, fallbackItems);
  if (communityResults.length > 0) {
    return {
      intent: "academic_info",
      text: buildCommunityText(communityResults),
      results: communityResults,
      context: { lastTopic: "community" },
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  // 10. Unknown / Unmatched Subject
  return {
    intent: "unknown",
    text: isSubjectResourceAttempt
      ? "مش لاقي مصدر موثوق للمادة دي حاليًا، ممكن تتأكد من اسم المادة؟"
      : ASSISTANT_UNKNOWN,
    results: [],
    context,
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
