import yousefImage from "@/assets/founders/yousef.webp";
import bakryImage from "@/assets/founders/bakry.webp";
import omarImage from "@/assets/founders/omar.webp";
import tarekImage from "@/assets/founders/tarek.webp";
import graduateImage from "@/assets/founders/graduate_girl.webp";
import ahmedImage from "@/assets/founders/ahmed.webp";
import girlImage from "@/assets/founders/girl.webp";
import mohamedImage from "@/assets/founders/mohamed.webp";
import yamacImage from "@/assets/founders/yamac.webp";
import haggerImage from "@/assets/founders/hager.webp";
import eslamImage from "@/assets/founders/eslam.webp";
import yasserImage from "@/assets/founders/yaseer.webp";
export const SPECIALIZATIONS = [
  {
    id: "bis",
    name: "نظم معلومات الأعمال (BIS)",
    en: "Business Information Systems",
    description: "الجمع بين التقنية والإدارة: قواعد بيانات، تحليل نظم، وتطوير حلول رقمية.",
    icon: "Database",
  },
  {
    id: "business-administration",
    name: "إدارة الأعمال",
    en: "Business Administration",
    description: "إدارة، قيادة، وتخطيط استراتيجي لبناء وتشغيل المؤسسات.",
    icon: "Briefcase",
  },
  {
    id: "accounting",
    name: "المحاسبة والمراجعة",
    en: "Accounting",
    description: "القوائم المالية، المراجعة، والتكاليف بأسلوب عملي ومهني.",
    icon: "Calculator",
  },
  {
    id: "marketing",
    name: "التسويق",
    en: "Marketing",
    description: "سلوك المستهلك، العلامات التجارية، والتسويق الرقمي الحديث.",
    icon: "Megaphone",
  },
  {
    id: "computer-science",
    name: "علوم الحاسب",
    en: "Computer Science",
    description:
      "دراسة البرمجة وعلوم الحاسب وتطوير البرمجيات والتقنيات الحديثة.",
    icon: "Code",
  },
  {
    id: "engineering",
    name: "الهندسة",
    en: "Engineering",
    description:
      "تخصصات هندسية متنوعة تشمل الميكانيكا والميكاترونكس والكيمياء والاتصالات والمدني والعمارة والطبية.",
    icon: "HardHat",
  },
] as const;

export const SPECIALIZATION_OPTIONS = SPECIALIZATIONS.map((s) => s.name);

/**
 * فريق مؤسسي NEWS.
 * لإضافة صورة شخصية لأي عضو: ضع الصورة في src/assets واستوردها،
 * ثم ضع قيمة الاستيراد (أو رابط الصورة) في الحقل photo بدلاً من null.
 *
 * روابط السوشيال ميديا لكل عضو:
 * - facebookUrl: رابط حساب Facebook
 * - whatsappUrl: رابط WhatsApp (مثلاً https://wa.me/2010xxxxxxx)
 * اترك القيمة فارغة "" إذا لم يتوفر الرابط حاليًا؛ الأيقونة ستظل مرئية كـ placeholder.
 */
export const FOUNDERS: ReadonlyArray<{
  name: string;
  specialization: string | null;
  batch: string;
  role: string;
  photo?: string | null;
  facebookUrl?: string | null;
  whatsappUrl?: string | null;
}> = [
    {
      name: "يوسف العسيلي | Yousef El-Assaily",
      specialization: "ممثل نظم معلومات الأعمال (BIS)",
      batch: "2022",
      role: "مؤسس ومطور التجربة الرقمية لـ NEWS x UniCourses | ساهم في امتداد NEWS داخل تخصص نظم المعلومات",
      photo: yousefImage,
      facebookUrl: "https://www.facebook.com/JOEelesailly",
      whatsappUrl: "https://wa.me/201013722259",
    },
    {
      name: "بكري مصعب | Bakry Mosaab",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2022",
      role: "مؤسس Community NEWS | من أصحاب الخطوة الأولى التي بدأ منها المجتمع.",
      photo: bakryImage,
      facebookUrl: "https://www.facebook.com/bkry.mr.510454",
      whatsappUrl: "https://wa.me/963951321467",
    },
    {
      name: "عمر عبد الحكيم | Omar Abdelhakim",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2022",
      role: "عضو مؤثر في NEWS | ترك بصمة واضحة بعطائه ودعمه لزملائه.",
      photo: omarImage,
      facebookUrl: "https://www.facebook.com/omar.abdelhakeem.108",
      whatsappUrl: "https://wa.me/201225422107",
    },
    {
      name: "آلاء وليد | Alaa Walid",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2022",
      role: "من الفريق الأول لـ NEWS | كان حضورها جزءًا أساسيًا من مسيرة المجتمع منذ بدايتها.",
      photo: graduateImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "محمد عبدالقادر | Mohamed Abdelkader",
      specialization: "نظم معلومات الأعمال (BIS)",
      batch: "2024",
      role: "من بُناة الجيل الجديد | ساهم في إعداد جيل يكمل مسيرة NEWS لدفعات 2024",
      photo: mohamedImage,
      facebookUrl: "https://www.facebook.com/mohammed.abdul.qader.891252",
      whatsappUrl: "https://wa.me/201027213340",
    },
    {
      name: "هاجر ضاحي | Hagar Dahy",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2024",
      role: "جزء من توسّع Community NEWS",
      photo: haggerImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "مريم متولي | Mariam Metwally",
      specialization: "نظم معلومات الأعمال (BIS)",
      batch: "2025",
      role: "من وجوه NEWS الجديدة | إضافة مميزة تمثّل الدفعات الجديدة في المجتمع.",
      photo: girlImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "طارق إسماعيل | Tarek Ismail",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2022",
      role: "من الجيل الأول لـ NEWS | شارك في البدايات التي قام عليها المجتمع.",
      photo: tarekImage,
      facebookUrl: "https://www.facebook.com/tarek.askar.359",
      whatsappUrl: "https://wa.me/201095657521",
    },
    {
      name: "أحمد سامح | Ahmed Sameh",
      specialization: "إدارة الأعمال (Business Administration)",
      batch: "2022",
      role: "امتداد NEWS في إدارة الأعمال  | ساهم في وصول المجتمع إلى طلاب تخصصه.",
      photo: ahmedImage,
      facebookUrl: "https://www.facebook.com/ahmed.sameheyada.9",
      whatsappUrl: "https://wa.me/201066782086",
    },
    {
      name: "عبد الكافي بدوي | Abdelkafy Badawy",
      specialization: "نظم معلومات الأعمال (BIS)",
      batch: "2022",
      role: "من رفاق رحلة NEWS | شارك في مشوار المجتمع وكان جزءًا من قصته.",
      photo: yamacImage,
      facebookUrl: "https://www.facebook.com/YAMASH.ASSAF",
      whatsappUrl: "https://wa.me/201016553416",
    },
    {
      name: "مريم عبد الله | Mariam Abdallah",
      specialization: "نظم معلومات الأعمال (BIS)",
      batch: "2022",
      role: "من أسرة NEWS ",
      photo: graduateImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "ياسر رأفت | Yasser Raafat",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2022",
      role: "عضو فريق إدارة NEWS شارك في تنظيم المجتمع ومتابعة شؤونه.",
      photo: yasserImage,
      facebookUrl: "https://www.facebook.com/share/19pBje4wHt/",
      whatsappUrl: "https://wa.me/201050130985",

    },
    {
      name: "رحمة محمد زهران | Rahma Mohamed Zahran",
      specialization: "نظم معلومات الأعمال (BIS)",
      batch: "2023",
      role: "من المشاركات في NEWS",
      photo: girlImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "شروق عبد العال | Shorouk Abdelaal",
      specialization: "المحاسبة والمراجعة (Accounting)",
      batch: "2023",
      role: "من الوجوه المشاركة في NEWS  | حضور طيب ومشاركة محل تقدير",
      photo: girlImage,
      facebookUrl: "",
      whatsappUrl: "",
    },
    {
      name: "اسلام محمد | Islam Mohamed",
      specialization: "التسويق",
      batch: "2023",
      role: "عضو فريق Community NEWS",
      photo: eslamImage,
      facebookUrl: "https://www.facebook.com/eslam.mohamed.892755",
      whatsappUrl: "https://wa.me/201011696980",
    },
  ];

export const UNICOURSES_LINKS = [
  {
    title: "إدارة الأعمال — عربي",
    subtitle: "Business Administration — Arabic",
    description: "الخطة الدراسية وترتيب المواد باللغة العربية.",
    url: "https://yousef-el3sailly.github.io/UniCourses/UniCourses_arabic.html",
    icon: "BookOpen",
  },
  {
    title: "إدارة الأعمال — إنجليزي",
    subtitle: "Business Administration — English",
    description: "نفس الخطة الدراسية بالمسميات الإنجليزية للمواد.",
    url: "https://yousef-el3sailly.github.io/UniCourses/UniCourses_english.html",
    icon: "Languages",
  },
  {
    title: "الـ Flowchart",
    subtitle: "Flowchart",
    description: "شجرة المواد والمتطلبات السابقة لكل مادة.",
    url: "https://yousef-el3sailly.github.io/UniCourses/flowchart.html",
    icon: "Workflow",
  },
  {
    title: "اللائحة والخطة الدراسية",
    subtitle: "Study Plan / Regulations",
    description: "اللائحة الدراسية وقواعد النجاح والتحويل والساعات.",
    url: "https://yousef-el3sailly.github.io/UniCourses/study_plan.html",
    icon: "ScrollText",
  },
  {
    title: "التدريب الصيفي",
    subtitle: "Summer Training",
    description: "كل ما يخص التدريب الصيفي من معلومات وفرص وإرشادات للطلاب.",
    url: "https://yousef-el3sailly.github.io/UniCourses/summer-tranning.html",
    icon: "Briefcase",
  },
  {
    title: "علوم الحاسب",
    subtitle: "Computer Science",
    description: "جميع المواد والخطط الدراسية والمصادر الخاصة بتخصص علوم الحاسب.",
    url: "https://yousef-el3sailly.github.io/UniCourses/computer_science.html",
    icon: "Code",
  },
] as const;

export const DAYS = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس"] as const;

/** Thursday index — schedule editing is disabled on this day. */
export const DISABLED_DAY = 5;

/** Maximum number of subjects a student may add per allowed day. */
export const MAX_SUBJECTS_PER_DAY = 2;

export const TIME_SLOTS = [
  "9:00 - 9:45",
  "9:45 - 10:30",
  "10:40 - 11:25",
  "11:25 - 12:10",
  "12:20 - 1:05",
  "1:05 - 1:50",
  "2:00 - 2:45",
  "2:45 - 3:30",
  "3:30 - 4:15",
  "4:15 - 5:00",
] as const;

export const NEWS_CATEGORIES = [
  "أخبار",
  "التدريب الصيفي",
  "إعلانات",
  "فعاليات",
  "مهم",
  "أكاديمي",
  "المجتمع",
] as const;

export const BATCH_OPTIONS = ["2021", "2022", "2023", "2024", "2025", "2026"];
