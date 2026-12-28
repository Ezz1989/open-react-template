import type { Localized } from "./guide-content";

/**
 * The app questions page (/ar/faq, /en/faq), 2026-12-28. Facts: ../Social Media/APP_FEATURES.md, the app's own strings
 * (app_en.arb contactUs*, paywall*) and the terms page. Arabic: Gemini prompt 80. A change in price plans, sharing or
 * supported phones must be made here too.
 */
export interface FaqItem {
  id: string;
  q: Localized;
  a: Localized;
  /** `localized`: the page lives under /ar and /en. */
  link?: { href: string; localized: boolean; label: Localized };
}

export const FAQ = {
  title: {
    en: "Questions about the Nawah app",
    ar: "أسئلة عن تطبيق نواة",
  },
  metaTitle: {
    en: "Nawah App Questions: Price, Android, Arabic | Nawah",
    ar: "أسئلة عن تطبيق نواة: السعر، أندرويد، العربية | نواة",
  },
  description: {
    en: "Is Nawah free? Does it work on Android and iPhone, in Arabic, and for the father too? Short answers about the Nawah pregnancy app, with both store links.",
    ar: "هل تطبيق نواة مجاني؟ وهل يعمل على أندرويد وآيفون، وبالعربية، وللأب أيضًا؟ إجابات قصيرة عن تطبيق نواة للحمل، مع روابط التحميل من المتاجر.",
  },
  intro: {
    en: "Nawah is a pregnancy app for the mother and the father together, on Android and iPhone. Available in Egyptian, Levantine and Gulf Arabic, as well as English.",
    ar: "نواة تطبيق للحمل للأم والأب معًا، على أندرويد وآيفون. متوفر باللهجة المصرية، الشامية، والخليجية، بالإضافة إلى اللغة الإنجليزية.",
  },
  cta: {
    en: "Download Nawah on your phone, then invite your partner from inside the app.",
    ar: "حمّلوا نواة على هاتفكم، ثم ادعوا شريككم من داخل التطبيق.",
  },
  play: {
    en: "Get Nawah on Google Play",
    ar: "حمّلوا نواة من جوجل بلاي",
  },
  appStore: {
    en: "Get Nawah on the App Store",
    ar: "حمّلوا نواة من آب ستور",
  },
  footerLabel: {
    en: "Questions about the app",
    ar: "أسئلة عن التطبيق",
  },
} satisfies Record<string, Localized>;

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "free",
    q: { en: "Is the Nawah app free?", ar: "هل تطبيق نواة مجاني؟" },
    a: {
      en: "Yes. Downloading and using Nawah is free, and the free version shows ads. Nawah Premium is optional. It is a subscription, monthly or every 3 months, that renews automatically, or the Pregnancy Pass, which is one payment and never renews. The price is shown before you buy, and one purchase covers both linked phones. Premium removes the ads, lifts the daily limit on messages with Nawal, opens all the matched names and a visit summary for every visit, and gives more care cards a day.",
      ar: "نعم، تطبيق نواة مجاني في التحميل والاستخدام، وتعرض النسخة المجانية إعلانات. ونواة بريميوم اختيارية: إما اشتراك شهري أو كل ٣ أشهر يتجدد تلقائيًا، أو باقة الحمل وهي دفعة واحدة لا تتجدد أبدًا. يظهر السعر قبل الشراء، وتغطي عملية شراء واحدة هاتف الأم وهاتف الأب بعد الربط. وتزيل نواة بريميوم الإعلانات، وترفع الحد اليومي للرسائل مع نوال، وتفتح جميع الأسماء المتطابقة وملخص الزيارة لكل زيارة، وتمنح بطاقات اهتمام أكثر في اليوم.",
    },
  },
  {
    id: "phones",
    q: { en: "Does Nawah work on Android and iPhone?", ar: "هل يعمل تطبيق نواة على أندرويد وآيفون؟" },
    a: {
      en: "Yes, on both. Android phones get it from Google Play, and iPhones get it from the App Store (iOS 15 or later). An Android phone and an iPhone can be linked to each other, so each of you keeps your own phone.",
      ar: "نعم، يعمل تطبيق نواة على أندرويد وآيفون. يتوفر لهواتف أندرويد على جوجل بلاي (Google Play)، ولهواتف آيفون بنظام iOS ١٥ أو أحدث على آب ستور (App Store). ويمكن ربط هاتف أندرويد بهاتف آيفون، فيحتفظ كل من الأم والأب بهاتفه.",
    },
  },
  {
    id: "arabic",
    q: { en: "Is the Nawah app in Arabic?", ar: "هل تطبيق نواة باللغة العربية؟" },
    a: {
      en: "Yes. The app is available in Egyptian, Levantine and Gulf Arabic, as well as English. You can change the language at any time from your profile page in the app.",
      ar: "نعم، تطبيق نواة متوفر باللهجة المصرية، الشامية، والخليجية، بالإضافة إلى اللغة الإنجليزية. ويمكن تغيير اللغة في أي وقت من صفحة الملف الشخصي في التطبيق.",
    },
  },
  {
    id: "father",
    q: { en: "Is Nawah for the father too?", ar: "هل تطبيق نواة للأب أيضًا؟" },
    a: {
      en: "Yes. The father has his own account and his own screens: a weekly page with one thing to do for the mother, kick alerts, the hospital bag and the baby budget. To link the two phones, one of you creates an invite code from the profile page and the other enters it. The code works once and expires after 7 days. The app also works before linking.",
      ar: "نعم، للأب حسابه الخاص وشاشاته الخاصة: صفحة أسبوعية فيها شيء واحد يفعله للأم، وتنبيهات الركلات، وحقيبة المستشفى، وميزانية المولود. ولربط هاتف الأم بهاتف الأب، تنشئ الأم أو الأب رمز دعوة من صفحة الملف الشخصي، ويدخله الطرف الآخر. يعمل الرمز مرة واحدة، وتنتهي صلاحيته بعد ٧ أيام. ويعمل التطبيق قبل الربط أيضًا.",
    },
  },
  {
    id: "privacy",
    q: { en: "What does the father see, and what stays private to the mother?", ar: "ماذا يرى الأب، وما الذي يبقى خاصًا بالأم؟" },
    a: {
      en: "You both see the pregnancy week, the appointments, the matched names, the kick counter sessions, and the journal entries their writer chooses to share. Symptoms, mood, weight, blood pressure and contractions stay with the mother. Your chats with Nawal are not shown to each other.",
      ar: "يرى الأب والأم معًا أسبوع الحمل، والمواعيد، والأسماء المتطابقة، وجلسات عدّ الركلات، وتدوينات اليوميات التي يختار كاتبها مشاركتها. وتبقى الأعراض والمزاج والوزن وضغط الدم والانقباضات لدى الأم. ولا تظهر محادثات الأم أو الأب مع نوال للطرف الآخر.",
    },
  },
  {
    id: "features",
    q: { en: "What does the Nawah app do?", ar: "ماذا يفعل تطبيق نواة؟" },
    a: {
      en: "It follows the pregnancy week by week, keeps one list of appointments for both of you with reminders, counts the baby's kicks, times contractions, and logs symptoms, mood, weight and blood pressure. You choose the baby's name together, and the mother can prepare a one-page visit summary for the doctor.",
      ar: "يتابع تطبيق نواة الحمل أسبوعًا بعد أسبوع، ويحفظ للأم والأب قائمة مواعيد واحدة مع تذكيرات، ويعدّ ركلات الجنين، ويحسب توقيت الانقباضات، ويسجل الأعراض والمزاج والوزن وضغط الدم. ويختار الأم والأب اسم الطفل معًا، ويمكن للأم إعداد ملخص الزيارة للطبيب في صفحة واحدة.",
    },
  },
  {
    id: "due-date",
    q: { en: "Does Nawah calculate the due date?", ar: "هل يحسب تطبيق نواة موعد الولادة؟" },
    a: {
      en: "Yes. Enter the first day of the last period, or the due date if you know it, and the app shows the pregnancy week and the expected due date. There is also a free due date calculator on this website.",
      ar: "نعم. أدخلوا أول يوم في آخر دورة شهرية، أو موعد الولادة إذا كنتم تعرفونه، فيعرض التطبيق أسبوع الحمل وموعد الولادة المتوقع. وتوجد أيضًا حاسبة مجانية لموعد الولادة على هذا الموقع.",
    },
    link: { href: "/tools/due-date", localized: true, label: { en: "Open the due date calculator", ar: "فتح حاسبة موعد الولادة" } },
  },
  {
    id: "nawal",
    q: { en: "Who is Nawal, and does the app replace the doctor?", ar: "من هي نوال، وهل يغني التطبيق عن الطبيب؟" },
    a: {
      en: "No, the app does not replace the doctor. Nawal is an AI assistant, not a person or a doctor, and she gives general information about pregnancy. Nawah does not diagnose or treat, and medical decisions stay with your doctor. In an emergency, go to the nearest hospital right away.",
      ar: "لا، التطبيق لا يغني عن الطبيب. نوال مساعِدة ذكاء اصطناعي، وليست شخصًا ولا طبيبة، وتقدم معلومات عامة عن الحمل. ونواة لا تشخّص ولا تعالج، وتبقى القرارات الطبية لطبيبكم. وفي الحالات الطارئة، توجّهوا إلى أقرب مستشفى فورًا.",
    },
  },
  {
    id: "sources",
    q: { en: "Where does the medical information in Nawah come from?", ar: "من أين تأتي المعلومات الطبية في نواة؟" },
    a: {
      en: "The app's content is based on guidance from ACOG (American College of Obstetricians and Gynecologists), CDC (U.S. Centers for Disease Control and Prevention) and NHS (the UK health service). The sources page in the app opens every source.",
      ar: "يستند محتوى التطبيق إلى إرشادات ACOG (الكلية الأمريكية لأطباء النساء والتوليد)، وCDC (مراكز السيطرة على الأمراض والوقاية منها الأمريكية)، وNHS (هيئة الخدمات الصحية البريطانية). وتفتح صفحة المصادر في التطبيق كل مصدر.",
    },
  },
  {
    id: "delete",
    q: { en: "How do we delete the account?", ar: "كيف نحذف الحساب؟" },
    a: {
      en: "Choose delete account on your profile page in the app. The account deletion page on this website explains the steps and what is deleted. Deleting the account does not cancel a subscription. Cancel it in Google Play or the App Store.",
      ar: "من صفحة الملف الشخصي في التطبيق، اختاروا حذف الحساب. وتوضح صفحة حذف الحساب على هذا الموقع الخطوات وما يُحذف. حذف الحساب لا يلغي الاشتراك. ألغوا الاشتراك من جوجل بلاي أو آب ستور.",
    },
    link: { href: "/delete-account", localized: false, label: { en: "Open the account deletion page", ar: "فتح صفحة حذف الحساب" } },
  },
];
