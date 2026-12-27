export type AdhkarPeriod = "morning" | "evening";

export type AdhkarCategory =
  "opening" | "praise" | "istighfar" | "protection" | "tasbeeh" | "salawat" | "closing";

export type AdhkarItem = {
  id: string;
  title: string;
  morningText: string;
  eveningText: string;
  repeatCount: number | null;
  category: AdhkarCategory;
  source: string | null;
  order: number;
  isClosing?: boolean;
};

/**
 * Central local-time window configuration for Morning & Evening Adhkar.
 * Morning: [morningStartHour, eveningStartHour) in local device time (e.g. 04:00 – 14:59).
 * Evening: all remaining hours (15:00 – 03:59).
 */
export const ADHKAR_PERIOD_CONFIG = {
  morningStartHour: 4,
  eveningStartHour: 15,
} as const;

export function getAdhkarPeriodForDate(date = new Date()): AdhkarPeriod {
  const hour = date.getHours();
  if (
    hour >= ADHKAR_PERIOD_CONFIG.morningStartHour &&
    hour < ADHKAR_PERIOD_CONFIG.eveningStartHour
  ) {
    return "morning";
  }
  return "evening";
}

export function getAdhkarText(item: AdhkarItem, period: AdhkarPeriod): string {
  return period === "morning" ? item.morningText : item.eveningText;
}

export const ADHKAR_PERIOD_META: Record<
  AdhkarPeriod,
  {
    label: string;
    reminderTitle: string;
    reminderMessage: string;
    periodHint: string;
  }
> = {
  morning: {
    label: "أذكار الصباح",
    reminderTitle: "وردك اليوم",
    reminderMessage: "أذكار الصباح في انتظارك. ابدأ يومك بذكر الله.",
    periodHint: "من الفجر حتى العصر",
  },
  evening: {
    label: "أذكار المساء",
    reminderTitle: "وردك اليوم",
    reminderMessage: "أذكار المساء في انتظارك. اختم يومك بذكر الله.",
    periodHint: "من العصر حتى الفجر",
  },
};

export const ADHKAR_ITEMS: AdhkarItem[] = [
  {
    id: "morning-evening-dua",
    title: "دعاء الصباح والمساء",
    morningText: "اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.",
    eveningText: "اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير.",
    repeatCount: null,
    category: "opening",
    source: null,
    order: 1,
  },
  {
    id: "gratitude-blessing",
    title: "دعاء شكر النعمة",
    morningText:
      "اللهم ما أصبح بي من نعمة أو بأحدٍ من خلقك، فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر.",
    eveningText:
      "اللهم ما أمسى بي من نعمة أو بأحدٍ من خلقك، فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر.",
    repeatCount: null,
    category: "praise",
    source: null,
    order: 2,
  },
  {
    id: "sovereignty-reliance",
    title: "ذكر الملك والتوكل على الله",
    morningText:
      "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير. ربِّ أسألك خير ما في هذا اليوم وخير ما بعده، وأعوذ بك من شر ما في هذا اليوم وشر ما بعده. ربِّ أعوذ بك من الكسل وسوء الكِبَر، ربِّ أعوذ بك من عذاب في النار وعذاب في القبر.",
    eveningText:
      "أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير. ربِّ أسألك خير ما في هذه الليلة وخير ما بعدها، وأعوذ بك من شر ما في هذه الليلة وشر ما بعدها. ربِّ أعوذ بك من الكسل وسوء الكِبَر، ربِّ أعوذ بك من عذاب في النار وعذاب في القبر.",
    repeatCount: null,
    category: "praise",
    source: null,
    order: 3,
  },
  {
    id: "sayyid-al-istighfar",
    title: "سيد الاستغفار",
    morningText:
      "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليَّ، وأبوء بذنبي، فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.",
    eveningText:
      "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليَّ، وأبوء بذنبي، فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.",
    repeatCount: null,
    category: "istighfar",
    source: null,
    order: 4,
  },
  {
    id: "shahada-witness",
    title: "الشهادة لله تعالى ولرسوله ﷺ",
    morningText:
      "اللهم إني أصبحت أشهدك، وأشهد حملة عرشك، وملائكتك، وجميع خلقك، أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدًا عبدك ورسولك.",
    eveningText:
      "اللهم إني أمسيت أشهدك، وأشهد حملة عرشك، وملائكتك، وجميع خلقك، أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدًا عبدك ورسولك.",
    repeatCount: 4,
    category: "praise",
    source: null,
    order: 5,
  },
  {
    id: "hasbi-allah",
    title: "حسبي الله لا إله إلا هو",
    morningText: "حسبي الله لا إله إلا هو، عليه توكلت، وهو رب العرش العظيم.",
    eveningText: "حسبي الله لا إله إلا هو، عليه توكلت، وهو رب العرش العظيم.",
    repeatCount: 7,
    category: "protection",
    source: null,
    order: 6,
  },
  {
    id: "protection-from-harm",
    title: "الحفظ من كل سوء",
    morningText: "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء، وهو السميع العليم.",
    eveningText: "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء، وهو السميع العليم.",
    repeatCount: 3,
    category: "protection",
    source: null,
    order: 7,
  },
  {
    id: "rida-billah",
    title: "الرضا بالله والإسلام والنبي ﷺ",
    morningText: "رضيت بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا.",
    eveningText: "رضيت بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا.",
    repeatCount: 3,
    category: "praise",
    source: null,
    order: 8,
  },
  {
    id: "tasbeeh-azeem",
    title: "التسبيح العظيم",
    morningText: "سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته.",
    eveningText: "سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته.",
    repeatCount: 3,
    category: "tasbeeh",
    source: null,
    order: 9,
  },
  {
    id: "salawat-ibrahimiyyah",
    title: "الصلاة الإبراهيمية",
    morningText:
      "اللهم صلِّ على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.\n\nاللهم بارك على محمد وعلى آل محمد، كما باركت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.",
    eveningText:
      "اللهم صلِّ على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.\n\nاللهم بارك على محمد وعلى آل محمد، كما باركت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.",
    repeatCount: null,
    category: "salawat",
    source: null,
    order: 10,
  },
  {
    id: "closing-dua",
    title: "دعاء الختام",
    morningText:
      "اللهم اجعل ألسنتنا عامرة بذكرك، وقلوبنا مطمئنة بقربك، واحفظنا بحفظك، واغفر لنا ولوالدينا وللمسلمين أجمعين.",
    eveningText:
      "اللهم اجعل ألسنتنا عامرة بذكرك، وقلوبنا مطمئنة بقربك، واحفظنا بحفظك، واغفر لنا ولوالدينا وللمسلمين أجمعين.",
    repeatCount: null,
    category: "closing",
    source: null,
    order: 11,
    isClosing: true,
  },
];
