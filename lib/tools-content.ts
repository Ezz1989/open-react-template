import type { Citation, Localized } from "./guide-content";

/**
 * THE TOOLS — six calculators, the site's biggest content gap.
 *
 * Every Arabic pregnancy competitor (WebTeb, SuperMama, البيبي) ships
 * calculators; this site shipped none. See the traffic plan
 * (Search Console) for the payoff ranking.
 *
 * Same discipline as `guide-content.ts`: content is data, `Localized` has no
 * fallback, every health claim carries a `Citation` that was actually fetched
 * (see each tool's `citations` below — every URL was opened this session,
 * 2026-09-15). `Localized`/`Citation` are imported from there rather than
 * redefined, since they're identical shapes.
 */

export interface ToolDef {
  slug: string;
  /** Emoji-free, short — shown in the hub grid. */
  title: Localized;
  metaTitle: Localized;
  description: Localized;
  /** One-paragraph intro shown above the calculator widget. */
  intro: Localized;
  /** Real questions under the calculator (2026-12-29); each answer is backed by `citations` or plain arithmetic. */
  faqs: { q: Localized; a: Localized }[];
  citations?: Citation[];
  /** ISO date, fed to the WebApplication schema's dateModified. */
  updated: string;
}

export const TOOLS: ToolDef[] = [
  {
    slug: "due-date",
    title: { en: "Pregnancy & due date calculator", ar: "حاسبة الحمل وموعد الولادة" },
    metaTitle: {
      en: "Pregnancy & Due Date Calculator (Gregorian, Hijri) | Nawah",
      ar: "حاسبة الحمل وموعد الولادة بالميلادي والهجري | نواة",
    },
    description: {
      en: "Pregnancy calculator: enter the first day of your last period to get your due date and current pregnancy week, in both the Gregorian and Hijri calendars.",
      ar: "حاسبة الحمل: أدخلوا أول يوم من آخر دورة شهرية لمعرفة موعد الولادة المتوقع وأسبوع الحمل الحالي، بالتقويمين الميلادي والهجري معاً.",
    },
    intro: {
      en: "This pregnancy calculator gives your due date and your current week. Doctors count pregnancy from the first day of your last period, not from conception. The standard estimate adds 280 days (40 weeks) to that date, the same rule the Nawah app uses.",
      ar: "تعطي حاسبة الحمل هذه موعد الولادة المتوقع وأسبوع الحمل الحالي. يبدأ الأطباء عدّ الحمل من أول يوم في آخر دورة شهرية، لا من يوم حدوث الحمل. وتضيف القاعدة المعتمدة ٢٨٠ يوماً (٤٠ أسبوعاً) إلى هذا التاريخ، وهي القاعدة نفسها في تطبيق نواة.",
    },
    faqs: [
      {
        q: { en: "How accurate is the due date?", ar: "ما مدى دقة موعد الولادة المتوقع؟" },
        a: {
          en: "It is an estimate. Pregnancy normally lasts from 37 to 42 weeks from the first day of the last period, so the birth can come before or after the date. It helps to know the [signs of labour](/father/labour-signs) early.",
          ar: "هو موعد تقديري. يستمر الحمل عادةً من ٣٧ إلى ٤٢ أسبوعاً من أول يوم في آخر دورة، لذلك قد تأتي الولادة قبل الموعد أو بعده. ومن المفيد معرفة [علامات المخاض](/father/labour-signs) مبكراً.",
        },
      },
      {
        q: { en: "What if we do not know the date of the last period?", ar: "كيف نحسب الحمل إذا لم نعرف تاريخ آخر دورة؟" },
        a: {
          en: "The dating scan, an ultrasound at around 10 to 14 weeks, estimates the week and the due date more accurately than the calendar. It falls in [month 3 or 4](/guide/3).",
          ar: "يحدد فحص السونار بين الأسبوعين ١٠ و١٤ تقريباً عمر الحمل وموعد الولادة بدقة أكبر من الحساب بالتاريخ، وموعده في [الشهر الثالث](/guide/3) أو بداية الرابع.",
        },
      },
      {
        q: { en: "Is the calculation different in the Hijri calendar?", ar: "هل يختلف حساب الحمل بالهجري؟" },
        a: {
          en: "No. The rule is 280 days in both calendars. Hijri months are shorter (29 or 30 days), so 280 days come to about nine and a half Hijri months.",
          ar: "لا. القاعدة ٢٨٠ يوماً في التقويمين. لكن الشهر الهجري أقصر (٢٩ أو ٣٠ يوماً)، فتساوي هذه المدة نحو تسعة أشهر ونصف بالهجري.",
        },
      },
    ],
    citations: [
      {
        id: "nhs-due-date",
        org: "NHS",
        title: { en: "Pregnancy due date calculator", ar: "حاسبة موعد الولادة" },
        url: "https://www.nhs.uk/pregnancy/finding-out/due-date-calculator/",
        retrieved: "2026-12-29",
      },
      {
        id: "nhs-dating-scan",
        org: "NHS",
        title: { en: "12-week scan", ar: "فحص الأسبوع الثاني عشر" },
        url: "https://www.nhs.uk/pregnancy/your-pregnancy-care/12-week-scan/",
        retrieved: "2026-12-29",
      },
    ],
    updated: "2026-12-30",
  },
  {
    slug: "weeks-months",
    title: { en: "Pregnancy weeks to months", ar: "أسابيع الحمل كم شهر؟" },
    metaTitle: {
      en: "Pregnancy Weeks to Months: Converter and Chart | Nawah",
      ar: "أسابيع الحمل كم شهر؟ تحويل فوري وجدول | نواة",
    },
    description: {
      en: "How many months is your pregnancy week? Convert weeks to months or back, with a chart of weeks 1 to 42 and the baby's size.",
      ar: "أسابيع الحمل كم شهر؟ أدخلوا الأسبوع لمعرفة الشهر أو العكس، مع جدول يحوّل كل أسبوع من ١ إلى ٤٢ إلى أشهر ويبين حجم الجنين.",
    },
    intro: {
      en: "The doctor counts in weeks and the family asks in months. A pregnancy month is a little longer than four weeks, so nine months make 40 weeks, not 36. This converter uses the same months as our mother's guide, so the month you see here matches its page in the guide.",
      ar: "الطبيب يحسب بالأسابيع والعائلة تسأل بالأشهر. شهر الحمل أطول قليلاً من أربعة أسابيع، لذلك تساوي الأشهر التسعة ٤٠ أسبوعاً، لا ٣٦. وتستخدم هذه الأداة تقسيم الأشهر نفسه في دليل الأم، فالشهر الذي يظهر هنا يطابق صفحته في الدليل.",
    },
    faqs: [
      {
        q: { en: "How many months is 28 weeks pregnant?", ar: "٢٨ أسبوع كم شهر للحامل؟" },
        a: {
          en: "Week 28 is the last week of month 7: a little over six full calendar months since the last period. [Month 8](/guide/8) starts in week 29.",
          ar: "الأسبوع ٢٨ هو آخر أسابيع الشهر السابع، أي أكثر قليلاً من ستة أشهر ميلادية كاملة منذ آخر دورة. ويبدأ [الشهر الثامن](/guide/8) من الأسبوع ٢٩.",
        },
      },
      {
        q: { en: "Which week does month 9 start?", ar: "الشهر التاسع يبدأ من أي أسبوع؟" },
        a: {
          en: "In this chart [month 9](/guide/9) starts in week 33 and runs to week 40. Some doctors and apps start it a few weeks later, so go by the week when you talk to your doctor.",
          ar: "في هذا الجدول يبدأ [الشهر التاسع](/guide/9) من الأسبوع ٣٣ ويستمر حتى الأسبوع ٤٠. وقد تجعل جداول أخرى بدايته بعد ذلك ببضعة أسابيع، لذلك يبقى رقم الأسبوع هو الأدق عند الحديث مع الطبيب.",
        },
      },
      {
        q: { en: "Why do doctors count in weeks?", ar: "لماذا يحسب الأطباء الحمل بالأسابيع؟" },
        a: {
          en: "Because scans, tests and the baby's growth are tied to exact weeks, while months differ in length from one chart to another.",
          ar: "لأن مواعيد الفحوصات ونمو الجنين مرتبطة بأسابيع محددة، أما طول الشهر فيختلف من جدول إلى آخر.",
        },
      },
    ],
    updated: "2026-12-30",
  },
  {
    slug: "weight-gain",
    title: { en: "Pregnancy weight gain", ar: "حاسبة زيادة الوزن في الحمل" },
    metaTitle: {
      en: "Pregnancy Weight Gain Calculator (by BMI) | Nawah",
      ar: "حاسبة زيادة الوزن في الحمل حسب كتلة الجسم | نواة",
    },
    description: {
      en: "How much weight should you gain in pregnancy? Enter your height and pre-pregnancy weight to see the healthy range for your BMI, from the US NIH.",
      ar: "كم كيلو تزيد الحامل؟ أدخلوا الطول والوزن قبل الحمل لمعرفة المدى الصحي لزيادة الوزن حسب مؤشر كتلة الجسم، وفق المعاهد الوطنية للصحة الأمريكية.",
    },
    intro: {
      en: "How much weight is \"healthy\" to gain depends on your weight before pregnancy, not a single number for everyone. These ranges come from the US National Institutes of Health (NIH) and are for a pregnancy with one baby.",
      ar: "يعتمد المقدار الصحي لزيادة الوزن على وزن الأم قبل الحمل، ولا يوجد رقم واحد يناسب الجميع. هذه المعدلات صادرة عن المعاهد الوطنية للصحة الأمريكية (NIH)، وهي للحمل بجنين واحد.",
    },
    citations: [
      {
        id: "niddk-weight-gain",
        org: "NIH (NIDDK)",
        title: { en: "Health Tips for Pregnant Women", ar: "نصائح صحية للحامل" },
        url: "https://www.niddk.nih.gov/health-information/weight-management/healthy-eating-physical-activity-for-life/health-tips-for-pregnant-women",
        retrieved: "2026-12-30",
      },
      {
        id: "medlineplus-weight-gain",
        org: "MedlinePlus",
        title: { en: "Managing your weight gain during pregnancy", ar: "التعامل مع زيادة الوزن في الحمل" },
        url: "https://medlineplus.gov/ency/patientinstructions/000603.htm",
        retrieved: "2026-12-30",
      },
      {
        id: "nhs-weight-gain",
        org: "NHS",
        title: { en: "Weight gain in pregnancy", ar: "زيادة الوزن في الحمل" },
        url: "https://www.nhs.uk/pregnancy/keeping-well/weight-gain/",
        retrieved: "2026-12-30",
      },
      {
        id: "nhs-pre-eclampsia",
        org: "NHS",
        title: { en: "Pre-eclampsia", ar: "تسمم الحمل" },
        url: "https://www.nhs.uk/conditions/pre-eclampsia/",
        retrieved: "2026-12-30",
      },
    ],
    faqs: [
      {
        q: { en: "When does most of the weight gain happen?", ar: "متى تحدث معظم زيادة الوزن في الحمل؟" },
        a: {
          en: "Mostly after week 20. The first three months usually add only 1 to 2 kg.",
          ar: "غالباً بعد الأسبوع ٢٠. ولا تضيف الأشهر الثلاثة الأولى عادةً إلا كيلو إلى ٢ كيلو.",
        },
      },
      {
        q: { en: "How much weight should you gain with twins?", ar: "كم كيلو تزيد الحامل بتوأم؟" },
        a: {
          en: "More than with one baby. A woman of normal weight usually needs 16.5 to 24.5 kg (37 to 54 lb). Your doctor sets the range that fits you.",
          ar: "أكثر من الحمل بجنين واحد. تحتاج الحامل ذات الوزن الطبيعي عادةً إلى زيادة من ١٦٫٥ إلى ٢٤٫٥ كيلو، ويحدد الطبيب المدى المناسب لكل حالة.",
        },
      },
      {
        q: { en: "Should you diet if you gain more than the range?", ar: "هل يناسب الرجيم الحامل إذا زاد وزنها أكثر من المدى؟" },
        a: {
          en: "No. Pregnancy is not the time to diet or try to lose weight. Look at food choices and movement with your doctor; our [healthy pregnancy meals](/articles/father_expansion/healthy-pregnancy-meals-father-guide) can help.",
          ar: "لا. الحمل ليس وقتاً للرجيم أو لمحاولة إنقاص الوزن. الأفضل مراجعة نوع الأكل والحركة مع الطبيب، وفي مقال [أكلات صحية للحامل](/articles/father_expansion/healthy-pregnancy-meals-father-guide) أفكار تساعد.",
        },
      },
      {
        q: { en: "When is swelling a reason to call the doctor?", ar: "متى يستدعي التورم الاتصال بالطبيب؟" },
        a: {
          en: "Call straight away for sudden swelling of the face, hands or feet, a severe headache, vision problems or pain below the ribs. These can be signs of [pre-eclampsia](/glossary#preeclampsia) and do not wait for the next visit.",
          ar: "يجب الاتصال فوراً عند تورم مفاجئ في الوجه أو اليدين أو القدمين، أو صداع شديد، أو مشكلات في الرؤية، أو ألم أسفل الأضلاع. قد تكون هذه علامات [تسمم الحمل](/glossary#preeclampsia)، ولا تنتظر الموعد القادم.",
        },
      },
    ],
    updated: "2026-12-30",
  },
  {
    slug: "ovulation",
    title: { en: "Ovulation calculator", ar: "حاسبة التبويض" },
    metaTitle: {
      en: "Ovulation Calculator and Fertile Days | Nawah",
      ar: "حاسبة التبويض وأيام الخصوبة | نواة",
    },
    description: {
      en: "Ovulation calculator: enter your last period and average cycle length to see your likely ovulation day and your most fertile days.",
      ar: "حاسبة التبويض: أدخلوا تاريخ آخر دورة ومتوسط طولها لمعرفة يوم التبويض المتوقع وأيام الخصوبة التي يزيد فيها احتمال الحمل.",
    },
    intro: {
      en: "This is an estimate, not a measurement: ovulation can shift from cycle to cycle. It works backward from your next expected period using the average 14-day luteal phase (the time between ovulation and your next period, which varies less than the first half of the cycle).",
      ar: "هذه أداة تقديرية وليست قياساً دقيقاً، فموعد التبويض قد يختلف من دورة إلى أخرى. تحسب الأداة رجوعاً من الموعد المتوقع للدورة القادمة، بمتوسط ١٤ يوماً للفترة بين التبويض والدورة التالية، وهي فترة أقل تغيراً من النصف الأول من الدورة.",
    },
    citations: [
      {
        id: "clevelandclinic-luteal",
        org: "Cleveland Clinic",
        title: { en: "Luteal Phase", ar: "الطور الأصفري" },
        url: "https://my.clevelandclinic.org/health/body/24417-luteal-phase",
        retrieved: "2026-12-30",
      },
      {
        id: "nhs-fertility",
        org: "NHS",
        title: { en: "Periods and fertility in the menstrual cycle", ar: "الدورة الشهرية والخصوبة" },
        url: "https://www.nhs.uk/conditions/periods/fertility-in-the-menstrual-cycle/",
        retrieved: "2026-12-29",
      },
    ],
    faqs: [
      {
        q: { en: "When are the most fertile days?", ar: "متى تكون أيام الخصوبة؟" },
        a: {
          en: "Around ovulation. Sperm can survive in the fallopian tubes for up to 7 days, so the days before ovulation count too.",
          ar: "حول يوم التبويض. ويمكن أن تعيش الحيوانات المنوية في قناتي فالوب حتى ٧ أيام، لذلك تُحسب الأيام التي تسبق التبويض أيضاً.",
        },
      },
      {
        q: { en: "Does the calculator work with an irregular cycle?", ar: "هل تنفع حاسبة التبويض مع دورة غير منتظمة؟" },
        a: {
          en: "Less well. Ovulation comes 10 to 16 days before the next period in most women, so if the next period is hard to predict, the ovulation day is too. Cycles from 21 to 35 days are normal.",
          ar: "بدقة أقل. يحدث التبويض لدى معظم النساء قبل الدورة التالية بنحو ١٠ إلى ١٦ يوماً، فإذا صعب توقع الدورة صعب توقع التبويض. والدورة التي طولها من ٢١ إلى ٣٥ يوماً طبيعية.",
        },
      },
      {
        q: { en: "Can the calculator help choose a boy or a girl?", ar: "هل تفيد حاسبة التبويض للحمل بولد أو ببنت؟" },
        a: {
          en: "No. It estimates fertile days only and cannot choose the baby's sex. Read [what science says about guessing the sex](/articles/gender_prediction/baby-gender-prediction-myths).",
          ar: "لا. الحاسبة تقدّر أيام الخصوبة فقط، ولا تحدد جنس الجنين. وفي مقال [معرفة جنس الجنين](/articles/gender_prediction/baby-gender-prediction-myths) ما يقوله العلم.",
        },
      },
    ],
    updated: "2026-12-30",
  },
  {
    slug: "kick-counter",
    title: { en: "Kick counter", ar: "عداد ركلات الجنين" },
    metaTitle: {
      en: "Fetal Kick Counter: Count to 10 Movements | Nawah",
      ar: "عداد ركلات الجنين وحركته حتى ١٠ حركات | نواة",
    },
    description: {
      en: "Fetal kick counter: tap for every kick, flutter or roll to see how long 10 movements take, plus when to start counting and when to call the doctor.",
      ar: "عداد ركلات الجنين: ضغطة واحدة مع كل حركة، ثم يظهر الوقت حتى ١٠ حركات. ومعه متى تبدأ حركة الجنين ومتى يجب الاتصال بالطبيب.",
    },
    intro: {
      en: "ACOG's guidance: see whether you feel 10 movements (kicks, flutters, swishes or rolls) within two hours. The counter starts with the first tap and tells you when you reach 10. Any change from the baby's usual pattern matters more than the number: call the doctor straight away.",
      ar: "تنصح الكلية الأمريكية لأطباء النساء والتوليد (ACOG) بملاحظة ما إذا كانت الحامل تشعر بعشر حركات خلال ساعتين، من ركلات أو رفرفة أو التفاف. يبدأ العداد مع أول ضغطة وينبّه عند الحركة العاشرة. وأي تغير في نمط الحركة المعتاد أهم من الرقم، ويجب معه الاتصال بالطبيب فوراً.",
    },
    citations: [
      {
        id: "clevelandclinic-kicks",
        org: "Cleveland Clinic",
        title: { en: "Kick Counts (Fetal Movement Counting)", ar: "عدّ حركات الجنين" },
        url: "https://my.clevelandclinic.org/health/articles/23497-kick-counts",
        retrieved: "2026-09-15",
      },
      {
        id: "nhs-movements",
        org: "NHS",
        title: { en: "Your baby's movements", ar: "حركة الجنين" },
        url: "https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/",
        retrieved: "2026-12-29",
      },
    ],
    faqs: [
      {
        q: { en: "When should kick counting start?", ar: "متى تبدأ حركة الجنين ومتى يبدأ العد؟" },
        a: {
          en: "A regular pattern usually shows by the third trimester, around week 28. Counting is most useful from then, at a time of day when the baby is usually active. More in [what matters in the baby's movements](/father/baby-movements).",
          ar: "يظهر نمط منتظم للحركة عادةً مع بداية الثلث الثالث، أي نحو الأسبوع ٢٨. عندها يفيد العد أكثر، في وقت من اليوم يكون فيه الجنين نشيطاً عادةً. والتفاصيل في صفحة [حركة الجنين](/father/baby-movements).",
        },
      },
      {
        q: { en: "What if there are fewer than 10 movements in two hours?", ar: "ماذا نفعل إذا قلّت الحركات عن ١٠ خلال ساعتين؟" },
        a: {
          en: "Call the doctor or the maternity unit straight away, even in the middle of the night. Do the same if the usual pattern has changed, whatever the number. Do not wait until the next day.",
          ar: "يجب الاتصال بالطبيب أو المستشفى فوراً، حتى لو كان الوقت منتصف الليل. وكذلك إذا تغيّر نمط الحركة المعتاد مهما كان العدد. ولا يصح الانتظار إلى اليوم التالي.",
        },
      },
      {
        q: { en: "Do we have to count every day?", ar: "هل يجب عد الركلات كل يوم؟" },
        a: {
          en: "Advice differs. The NHS says there is no set number and no need to count every day; what matters is knowing the baby's usual pattern. ACOG suggests timing 10 movements. Ask your doctor which to follow.",
          ar: "تختلف النصائح. تقول هيئة الخدمات الصحية البريطانية (NHS) إنه لا يوجد عدد محدد ولا حاجة إلى العد كل يوم، والأهم معرفة النمط المعتاد للحركة. أما ACOG فتقترح حساب الوقت حتى ١٠ حركات. والطبيب يحدد الأنسب.",
        },
      },
    ],
    updated: "2026-12-30",
  },
  {
    slug: "contraction-timer",
    title: { en: "Contraction timer", ar: "مؤقت الطلق" },
    metaTitle: {
      en: "Contraction Timer (5-1-1 Rule) | Nawah",
      ar: "مؤقت الطلق وحساب الانقباضات (قاعدة ٥-١-١) | نواة",
    },
    description: {
      en: "Contraction timer: time how long each contraction lasts and the gap between them, with an alert at the 5-1-1 pattern and when to call the hospital.",
      ar: "مؤقت الطلق: حساب مدة كل انقباضة والفاصل بين الانقباضات، مع تنبيه عند مطابقة قاعدة ٥-١-١، ومتى يجب الاتصال بالمستشفى.",
    },
    intro: {
      en: "The common rule of thumb for active labour is \"5-1-1\": contractions 5 minutes apart, lasting 1 minute each, for at least 1 hour straight. This timer tracks both numbers and tells you when they match. It does not replace a call to your doctor or midwife.",
      ar: "القاعدة الشائعة للطلق الفعلي هي «٥-١-١»: انقباضة كل ٥ دقائق، تستمر دقيقة واحدة، لمدة ساعة كاملة على الأقل. يتابع المؤقت الرقمين وينبّه عند مطابقة القاعدة. ولا يغني عن الاتصال بالطبيب أو القابلة.",
    },
    citations: [
      {
        id: "texashealth-511",
        org: "Texas Health",
        title: { en: "Stages of Labor and Childbirth", ar: "مراحل المخاض والولادة" },
        url: "https://www.texashealth.org/baby-care/Pregnancy/stages-of-labor-and-childbirth",
        retrieved: "2026-09-15",
      },
      {
        id: "nhs-labour",
        org: "NHS",
        title: { en: "Signs that labour has begun", ar: "علامات بدء الولادة" },
        url: "https://www.nhs.uk/pregnancy/labour-and-birth/signs-that-labour-has-begun/",
        retrieved: "2026-12-29",
      },
    ],
    faqs: [
      {
        q: { en: "How do we tell real labour from false labour?", ar: "ما الفرق بين الطلق الحقيقي والطلق الكاذب؟" },
        a: {
          en: "Real contractions become longer, stronger and more frequent. Braxton Hicks tightenings are usually painless, do not last long and do not build up. All the signs are in [when to take her to hospital](/father/labour-signs).",
          ar: "انقباضات الطلق الحقيقي تطول وتشتد وتتقارب مع الوقت. أما الطلق الكاذب (براكستون هيكس) فيكون عادةً بلا ألم، ولا يستمر طويلاً ولا يشتد. وكل العلامات في صفحة [علامات المخاض](/father/labour-signs).",
        },
      },
      {
        q: { en: "When should we call the hospital?", ar: "متى يجب الاتصال بالمستشفى؟" },
        a: {
          en: "When contractions are regular and come every 5 minutes or more often. Call urgently if one lasts longer than 2 minutes or if there are 6 or more in 10 minutes, and also if the waters break, there is bleeding or the baby moves less. Before week 37, call at any sign of labour without waiting for the timer.",
          ar: "عندما تصبح الانقباضات منتظمة وتتكرر كل ٥ دقائق أو أقل. ويجب الاتصال بشكل عاجل إذا استمرت انقباضة أكثر من دقيقتين، أو تكررت ٦ مرات أو أكثر خلال ١٠ دقائق، وكذلك عند نزول ماء الرأس أو حدوث نزيف أو قلة حركة الجنين. وقبل الأسبوع ٣٧ يجب الاتصال عند أي علامة على المخاض من دون انتظار المؤقت.",
        },
      },
      {
        q: { en: "How is the gap between contractions measured?", ar: "كيف يُحسب الفاصل بين الانقباضات؟" },
        a: {
          en: "This timer shows the rest between the end of one contraction and the start of the next, and it uses that rest for the 5-1-1 alert.",
          ar: "يعرض هذا المؤقت وقت الراحة من نهاية الانقباضة إلى بداية التالية، ويعتمد عليه في تنبيه قاعدة ٥-١-١.",
        },
      },
    ],
    updated: "2026-12-30",
  },
];

/** Rows in the converter's week table (/tools/weeks-months#week-<n>). Was one static page per
 *  week (2026-10-05); those redirect to the converter since the SEO prune of 2026-12-17.
 *  42, not 40: people search past the due date. */
export const WEEK_PAGES = 42;

export function getTool(slug: string): ToolDef | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
