import { deepStrictEqual, ok, strictEqual } from "node:assert";
import { describe, it } from "node:test";
import { ACADEMIC_SUBJECTS } from "./assistant/academicSubjects.ts";
import { ASSISTANT_KNOWLEDGE } from "./assistant-knowledge.ts";
import { searchAssistantKnowledge, searchAssistantWithContext } from "./assistant-search.ts";

function resultFor(question: string) {
  return searchAssistantKnowledge(question)[0];
}

describe("UniCourses Assistant local Arabic search (existing functionality)", () => {
  it("maps the requested sample questions to their verified resources", () => {
    const cases: Array<[string, string, string]> = [
      ["فين جروب دفعة 24؟", "batch-2024", "https://chat.whatsapp.com/ILtaxG6FAHbGmfEr3hJha1"],
      ["عايز جروب 2024", "batch-2024", "https://chat.whatsapp.com/ILtaxG6FAHbGmfEr3hJha1"],
      ["لينك كميونتي دفعة 24", "batch-2024", "https://chat.whatsapp.com/ILtaxG6FAHbGmfEr3hJha1"],
      ["أنا تخصص BIS", "specialization-bis", "https://chat.whatsapp.com/BYIN2KaLRbb1BliENTR95Y"],
      [
        "جروب نظم معلومات",
        "specialization-bis",
        "https://chat.whatsapp.com/BYIN2KaLRbb1BliENTR95Y",
      ],
      ["عايز جروب نظم", "specialization-bis", "https://chat.whatsapp.com/BYIN2KaLRbb1BliENTR95Y"],
      [
        "عايز المخطط الدراسي",
        "unicourses-flowchart",
        "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
      ],
      [
        "فين الفلوتشارت",
        "unicourses-flowchart",
        "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
      ],
      [
        "Flowchart",
        "unicourses-flowchart",
        "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
      ],
      ["فين جروب دفعة ٢٠٢٥", "batch-2025", "https://chat.whatsapp.com/F7oFbzqoLqwLLSrJSpJo5F"],
      [
        "فين جروب دفعة ٢٠٢٦",
        "batch-2026",
        "https://chat.whatsapp.com/EaVp7g52byeAOWUQd2xAK7?s=sw&p=a&iam=2",
      ],
    ];

    for (const [question, id, url] of cases) {
      const result = resultFor(question);
      strictEqual(result?.id, id, question);
      strictEqual(result?.url, url, question);
    }
  });

  it("does not invent a result for an unknown question", () => {
    deepStrictEqual(searchAssistantKnowledge("ما هي مواعيد امتحاناتي؟"), []);
  });

  it("returns every batch community for a general batches question", () => {
    deepStrictEqual(
      searchAssistantKnowledge("جروبات الدفعات").map((item) => item.id),
      ["batch-2024", "batch-2025", "batch-2026"],
    );
  });

  it("maps CV and resume queries to the CV builder tool", () => {
    for (const question of [
      "أداة CV",
      "عايز اعمل CV",
      "ازاي اعمل سيرة ذاتية",
      "موقع سي في",
      "resume builder",
      "الأدوات",
    ]) {
      const result = resultFor(question);
      strictEqual(result?.id, "tool-cv-builder", question);
      strictEqual(result?.url, "https://resumeforfree.com/ar", question);
    }
  });
});

describe("Academic Subjects Search (Section 12 - اختبار المواد)", () => {
  it("resolves all 10 required subject test cases accurately", () => {
    const cases: Array<[string, string, string]> = [
      [
        "فين مبادئ قانون؟",
        "subj-principles-of-law",
        "https://drive.google.com/drive/folders/1zr82t7KPdusFqC43DxaIQndAOjQM_PEf",
      ],
      [
        "عايز ملخص محاسبة مالية.",
        "subj-financial-accounting",
        "https://drive.google.com/drive/folders/1DomQiPJlKtnROe4fTJJor4jK3ah4MICT",
      ],
      [
        "فين فاينل الاقتصاد؟",
        "subj-principles-of-economics",
        "https://drive.google.com/drive/folders/1Zc8orG7WqIhh7JtTCw8GcFPFuoSuIVI0",
      ],
      [
        "محتاج ميدتيرم إدارة أعمال.",
        "subj-business-administration",
        "https://drive.google.com/drive/folders/1aerLhj2ZUHrMNW8rLf-BdEA8h5kL6SR2",
      ],
      [
        "عايز محاضرات قواعد البيانات.",
        "subj-databases",
        "https://drive.google.com/drive/folders/1xJfKvPoj2eqeITT8miok0gTWKuEB2Evw",
      ],
      [
        "عايز كل ملفات نظم معلومات إدارية.",
        "subj-mis",
        "https://drive.google.com/drive/folders/10l31-TqG3SrkXXyy2lNqyi6aXgS2BBR0",
      ],
      [
        "عندك امتحانات تسويق؟",
        "subj-principles-of-marketing",
        "https://drive.google.com/drive/folders/1ll_Y6v0OR1F9jPIG6D6C1nGHQTAufdGo",
      ],
      [
        "فين مصادر المحاسبة المتوسطة 2؟",
        "subj-intermediate-accounting-2",
        "https://drive.google.com/drive/folders/164xwTjKf3giWs9DhqkegqZaUOfMz0gGo",
      ],
      [
        "عايز مراجعة النظم الإلكترونية.",
        "subj-is-auditing",
        "https://drive.google.com/drive/folders/1uVJrWc964QjXp5amfT0Zk1z45PSXhaRz",
      ],
    ];

    for (const [question, expectedId, expectedUrl] of cases) {
      const res = searchAssistantWithContext(question);
      strictEqual(res.results[0]?.id, expectedId, question);
      strictEqual(res.results[0]?.url, expectedUrl, question);
      ok(!res.text.includes("مضمون") && !res.text.includes("يحتوي بالتأكيد"), question);
    }

    // Case 10: BIS resources clarifies specialization under Business Administration
    const bisRes = searchAssistantWithContext("عايز مصادر مادة BIS.");
    ok(bisRes.results.length >= 3, "BIS resources should return multiple verified links");
    ok(
      bisRes.text.includes("قسم إدارة الأعمال"),
      "Should clarify BIS belongs to Business Administration",
    );
    ok(bisRes.results.some((r) => r.id === "unicourses-flowchart"));
    ok(bisRes.results.some((r) => r.id === "regulation-business-admin"));
  });

  it("distinguishes closely named subjects and flags intermediate accounting 1", () => {
    strictEqual(resultFor("اقتصاديات الإدارة")?.id, "subj-managerial-economics");
    strictEqual(resultFor("إدارة الأعمال الدولية")?.id, "subj-international-business");
    strictEqual(resultFor("تحليلات الأعمال")?.id, "subj-business-analytics");
    strictEqual(
      resultFor("تحليلات الأعمال والتنقيب عن البيانات")?.id,
      "subj-business-analytics-data-mining",
    );
    strictEqual(resultFor("تطبيقات الحاسب")?.id, "subj-computer-applications");
    strictEqual(resultFor("تطبيقات في برمجة الحاسب")?.id, "subj-computer-programming-apps");

    const inter1 = searchAssistantWithContext("عايز محاسبة متوسطة 1");
    strictEqual(inter1.results[0]?.id, "subj-intermediate-accounting-1");
    ok(inter1.results[0]?.note?.includes("drive.google.comdrive"));
  });

  it("handles Section 1 natural student questions and fuzzy typos", () => {
    strictEqual(
      resultFor("في امتحانات قديمة للمادة دي؟")?.id,
      undefined,
      "Should ask for subject when no context exists",
    );
    strictEqual(resultFor("محتاج أذاكر مادة مبادئ القانون")?.id, "subj-principles-of-law");
    strictEqual(resultFor("عندك مراجع لمادة التسويق؟")?.id, "subj-principles-of-marketing");
    strictEqual(resultFor("فين الاقصاد؟")?.id, "subj-principles-of-economics");
    strictEqual(resultFor("عايز قواعد البينات")?.id, "subj-databases");
  });

  it("rejects non-existent subjects instead of returning wrong subjects", () => {
    const physics = searchAssistantWithContext("عايز ملخص فيزياء نووية");
    strictEqual(physics.results.length, 0);
    ok(physics.text.includes("مش لاقي مصدر موثوق"));

    const petroleumAcc = searchAssistantWithContext("عايز مصادر محاسبة بترول");
    strictEqual(petroleumAcc.results.length, 0);
    ok(petroleumAcc.text.includes("مش لاقي مصدر موثوق"));
  });

  it("asks for clarification when two subjects are ambiguous (e.g. محاسبة متوسطة)", () => {
    const first = searchAssistantWithContext("عايز محاسبة متوسطة");
    strictEqual(first.results.length, 0);
    ok(first.text.includes("محاسبة متوسطة 1"));
    ok(first.text.includes("المحاسبة المتوسطة 2"));
    strictEqual(first.context.pendingClarificationSubjectIds?.length, 2);

    const second = searchAssistantWithContext("2", first.context);
    strictEqual(second.results[0]?.id, "subj-intermediate-accounting-2");
  });
});

describe("Synonyms & Resource Intents (Section 12 - اختبار المرادفات)", () => {
  it("handles all 6 synonym cases accurately", () => {
    // 1. عايز فاينل محاسبة
    const r1 = searchAssistantWithContext("عايز فاينل محاسبة.");
    strictEqual(r1.results[0]?.id, "subj-financial-accounting");
    strictEqual(r1.intent, "resource_final");

    // 2. ابعت امتحان الميد (without context -> asks which subject, then resolves on reply)
    const r2 = searchAssistantWithContext("ابعت امتحان الميد.");
    strictEqual(r2.results.length, 0);
    ok(r2.text.includes("أي مادة"));
    strictEqual(r2.context.pendingResourceType, "midterm");
    const r2Follow = searchAssistantWithContext("محاسبة مالية", r2.context);
    strictEqual(r2Follow.results[0]?.id, "subj-financial-accounting");
    strictEqual(r2Follow.intent, "resource_midterm");

    // 3. محتاج مذكرة الاقتصاد
    const r3 = searchAssistantWithContext("محتاج مذكرة الاقتصاد.");
    strictEqual(r3.results[0]?.id, "subj-principles-of-economics");
    strictEqual(r3.intent, "resource_summary");

    // 4. في شيتات للمادة؟ (without context -> asks; with context -> answers for context subject)
    const r4NoCtx = searchAssistantWithContext("في شيتات للمادة؟");
    strictEqual(r4NoCtx.results.length, 0);
    ok(r4NoCtx.text.includes("أي مادة"));
    const r4WithCtx = searchAssistantWithContext("في شيتات للمادة؟", r3.context);
    strictEqual(r4WithCtx.results[0]?.id, "subj-principles-of-economics");
    strictEqual(r4WithCtx.intent, "resource_summary");

    // 5. عايز نوتس التسويق
    const r5 = searchAssistantWithContext("عايز نوتس التسويق.");
    strictEqual(r5.results[0]?.id, "subj-principles-of-marketing");
    strictEqual(r5.intent, "resource_summary");

    // 6. عايز كل حاجة عن المادة (with context -> answers; without -> asks)
    const r6NoCtx = searchAssistantWithContext("عايز كل حاجة عن المادة.");
    strictEqual(r6NoCtx.results.length, 0);
    ok(r6NoCtx.text.includes("أي مادة"));
    const r6WithCtx = searchAssistantWithContext("عايز كل حاجة عن المادة.", r5.context);
    strictEqual(r6WithCtx.results[0]?.id, "subj-principles-of-marketing");
    strictEqual(r6WithCtx.intent, "resource_all");
  });
});

describe("Conversation Context Follow-ups (Section 12 - اختبار سياق المحادثة)", () => {
  it("retains the active subject across consecutive follow-up questions", () => {
    const turn1 = searchAssistantWithContext("عايز ملخص مبادئ الاقتصاد.");
    strictEqual(turn1.results[0]?.id, "subj-principles-of-economics");
    strictEqual(turn1.intent, "resource_summary");

    const turn2 = searchAssistantWithContext("طب والامتحانات؟", turn1.context);
    strictEqual(turn2.results[0]?.id, "subj-principles-of-economics");
    strictEqual(turn2.intent, "resource_exams");

    const turn3 = searchAssistantWithContext("طب والفاينل؟", turn2.context);
    strictEqual(turn3.results[0]?.id, "subj-principles-of-economics");
    strictEqual(turn3.intent, "resource_final");

    const turn4 = searchAssistantWithContext("عايز المحاضرات كمان.", turn3.context);
    strictEqual(turn4.results[0]?.id, "subj-principles-of-economics");
    strictEqual(turn4.intent, "resource_lectures");
  });
});

describe("Student Services, Training & Regulations (Section 12 - اختبار الخدمات)", () => {
  it("resolves all 10 service test cases accurately", () => {
    const cases: Array<[string, string, string]> = [
      [
        "ازاي أسحب مادة؟",
        "service-drop-course",
        "https://drive.google.com/file/d/1baHALwDOj_EyKjiUjytQlHrGeje3lHAF/view?usp=drive_link",
      ],
      [
        "ازاي أفعل الإيميل الأكاديمي؟",
        "service-academic-email",
        "https://drive.google.com/file/d/1PuTjVnERny228y_Dl-2w-nJAXLCWXMwc/view?usp=drive_link",
      ],
      [
        "عايز أعرف درجات الميدتيرم.",
        "service-midterm-grades",
        "https://drive.google.com/file/d/1loEvaXG0qDvj_REeYZW3LvRiRoLuf4xg/view?usp=drive_link",
      ],
      [
        "عايز تقرير تدريب A.",
        "training-report-a",
        "https://drive.google.com/drive/folders/1Av-weq2lOGR1Re4JkaerEytY9oyqOFaQ",
      ],
      [
        "محتاج مكونات ريبورت التدريب.",
        "training-report-components",
        "https://docs.google.com/document/d/1od3gDiKDtd9g1JK65PtPiGUZcJqQmG83HTzrB9MJfOA/edit?usp=drive_link",
      ],
      [
        "فين أسئلة التدريب؟",
        "training-questions",
        "https://drive.google.com/drive/folders/17a2I1--xR-5fsvn-Lz3rI6EUTsNVP0d4",
      ],
      [
        "عايز شجرة مواد BIS.",
        "unicourses-flowchart",
        "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
      ],
      [
        "عايز لائحة المحاسبة.",
        "regulation-business-admin",
        "https://drive.google.com/file/d/183J1reoQhYz5vdSc-1Nd3gEURM8xjBZG/view?usp=drive_link",
      ],
      [
        "فين لائحة علوم الحاسب؟",
        "regulation-computer-science",
        "https://drive.google.com/file/d/1CU5TKMKPaVrh7eB_1RlADyC5PdXQhFOq/view?usp=sharing",
      ],
      [
        "ازاي أسجل على Teams؟",
        "service-teams",
        "https://drive.google.com/file/d/1bePdqIDuCgyYZhiZMz7efgKBrXOeldXt/view?usp=drive_link",
      ],
    ];

    for (const [question, expectedId, expectedUrl] of cases) {
      const res = searchAssistantWithContext(question);
      strictEqual(res.results[0]?.id, expectedId, question);
      strictEqual(res.results[0]?.url, expectedUrl, question);
    }

    // Verify Business Admin department relationship explanation on BIS/Accounting/Marketing/Economics
    for (const q of [
      "عايز شجرة مواد BIS.",
      "عايز لائحة المحاسبة.",
      "لائحة التسويق",
      "لائحة الاقتصاد",
    ]) {
      const res = searchAssistantWithContext(q);
      ok(res.text.includes("قسم إدارة الأعمال"), q);
    }
  });

  it("handles remaining guides, videos, graduation project, and training variants", () => {
    strictEqual(resultFor("طريقة الاستبيان")?.id, "service-questionnaire");
    strictEqual(resultFor("الالتماس ومعرفة الدرجات")?.id, "service-petition-grades");
    strictEqual(resultFor("عايز شرح التسجيل على الموبايل")?.id, "service-mobile-registration");
    strictEqual(resultFor("طريقة التسجيل")?.id, "service-registration");
    strictEqual(resultFor("في فيديو يشرح التسجيل؟")?.id, "service-important-videos");
    strictEqual(resultFor("أسئلة مشروع التخرج")?.id, "service-graduation-project");
    strictEqual(resultFor("عايز تقارير تدريب قديمة")?.id, "training-reports-general");
    strictEqual(resultFor("تقارير تدريب B")?.id, "training-report-b");
    strictEqual(resultFor("تقارير تدريب C")?.id, "training-report-c");
    strictEqual(resultFor("عناصر التدريب")?.id, "unicourses-summer-training");
  });
});

describe("Database Integrity & Safety (Section 12 - اختبار الأمان والجودة)", () => {
  it("contains no duplicate subjects, IDs, or subject Drive URLs", () => {
    strictEqual(ACADEMIC_SUBJECTS.length, 66);

    const subjectIds = new Set(ACADEMIC_SUBJECTS.map((s) => s.id));
    strictEqual(subjectIds.size, ACADEMIC_SUBJECTS.length, "Duplicate subject IDs found");

    const subjectNames = new Set(ACADEMIC_SUBJECTS.map((s) => s.name));
    strictEqual(subjectNames.size, ACADEMIC_SUBJECTS.length, "Duplicate subject names found");

    const subjectUrls = new Set(ACADEMIC_SUBJECTS.map((s) => s.driveUrl));
    strictEqual(subjectUrls.size, ACADEMIC_SUBJECTS.length, "Duplicate subject Drive URLs found");

    const accountingIS = ACADEMIC_SUBJECTS.filter((s) => s.name === "نظم معلومات محاسبية");
    strictEqual(accountingIS.length, 1, "نظم معلومات محاسبية must be registered once");

    const intermediate1 = ACADEMIC_SUBJECTS.find((s) => s.id === "subj-intermediate-accounting-1");
    strictEqual(intermediate1?.linkStatus, "needs_verification");
  });

  it("ensures all URLs in subjects and assistant knowledge are well-formed", () => {
    for (const subject of ACADEMIC_SUBJECTS) {
      ok(subject.driveUrl.startsWith("https://drive.google.com/"), subject.id);
    }
    const knowledgeIds = new Set<string>();
    for (const item of ASSISTANT_KNOWLEDGE) {
      ok(!knowledgeIds.has(item.id), `Duplicate knowledge id: ${item.id}`);
      knowledgeIds.add(item.id);
      if (item.url) {
        ok(
          item.url.startsWith("https://") || item.url.startsWith("/"),
          `Invalid URL for ${item.id}: ${item.url}`,
        );
      }
    }
  });
});
