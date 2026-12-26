/**
 * Copy for /doctors, the page the cold emails to Arabic-speaking OB-GYNs link to.
 * English only on purpose (its readers work in the US, UK, Canada and Australia), so it lives outside
 * lib/content.ts, whose keys need an Arabic twin. Same text as the PDF: ../Marketing/outreach/arab_obgyn_west/doctor_pdf.
 * Feature claims: ../Social Media/APP_FEATURES.md. The Arabic lines are the app's own strings (contactUsQ2).
 */
export const DOCTORS = {
  meta: {
    title: "Nawah for doctors | A pregnancy app for Arabic-speaking couples",
    description:
      "What Nawah does, what the mother can bring to her visit, and where the app stops. For doctors who care for Arabic-speaking families.",
  },
  audience: "For doctors who care for Arabic-speaking families",
  title: "One pregnancy, two phones, in the Arabic they speak at home",
  intro:
    "Nawah is a pregnancy app for couples. The mother and the father each have their own version, linked by a code, so he can follow the pregnancy and help. It works in Egyptian, Gulf and Levantine Arabic, and in English.",
  tryApp: "Try the app",
  pdf: "Download as PDF (2 pages)",
  coupleAlt: "Nawah's characters: a mother and father holding their little one",
  phones: {
    title: "What each of them sees",
    her: {
      hello: "سارة",
      title: "Only she sees",
      items: [
        "Symptom log: 30 symptoms, each with 5 levels",
        "Weight and blood pressure",
        "Mood check-ins",
        "Contraction timer",
        "Food guide by trimester",
        "Questions for her next visit",
        "One-page summary for her doctor",
      ],
    },
    both: {
      title: "What they share",
      items: [
        ["Week by week:", "the baby’s growth, and what to expect"],
        ["Appointments:", "one list, with reminders the day before and 2 hours before"],
        ["Kick sessions:", "she counts, he sees them"],
        ["Journal:", "private, unless one of them shares an entry"],
        ["Baby names:", "they each swipe, and see the names they both like"],
        ["Nudges:", "one tap to ask for water, a hug or a call"],
      ],
    },
    him: {
      hello: "أحمد",
      title: "Only he sees",
      items: [
        "One thing to do for her each week",
        "How to support her at this stage",
        "Hospital bag checklist",
        "Baby budget",
        "An alert to check on her when a kick session ends with fewer than 10 kicks",
      ],
    },
  },
  dialects: {
    title: "“When should we go to the hospital right away?”",
    lines: [
      ["إمتى لازم نروح المستشفى فورًا؟", "Egyptian"],
      ["متى يلزم التوجّه إلى المستشفى فورًا؟", "Gulf"],
      ["إيمتى لازم نروح على المستشفى فوراً؟", "Levantine"],
    ],
    note: "The same question in the app’s three dialects. Each phone also has an emergency page with warning signs and two contacts, and Nawal, an AI assistant that gives general information.",
  },
  summary: {
    title: "What she logs at home can reach you on one page",
    inputs: ["Weight", "Blood pressure", "Symptoms", "Mood check-ins", "Kick sessions", "Her own questions"],
    alt: "A visit summary made by the app: weight, blood pressure, symptoms, mood, questions for the doctor and space for notes",
    note: "A real summary from the app, with test data. She can print it or send it on WhatsApp, in her language or in English, and there’s space for your notes. The first one is free.",
  },
  visits: {
    title: "A visit plan is ready from day one",
    trimesters: ["First trimester", "Second trimester", "Third trimester"],
    // [name, first week, last week]
    items: [
      ["Confirm pregnancy", 6, 8],
      ["First-trimester screening", 10, 14],
      ["Anatomy scan", 18, 22],
      ["Blood sugar test", 24, 28],
      ["Third-trimester check", 32, 32],
      ["Birth plan", 36, 36],
      ["Final checks", 38, 40],
    ] as [string, number, number][],
    note: "These seven visits are a starting point. The couple sets the real dates once you’ve booked them, and can add other visits. For comparison, the NHS offers at least 10 appointments for a first baby and at least 7 after that.",
  },
  evidence: {
    title: "Involved fathers are linked to less postpartum depression",
    label: "Odds ratio for postpartum depression, with 95% CI",
    // [name, odds ratio, CI low, CI high]
    rows: [
      ["Involved in pregnancy", 0.36, 0.19, 0.68],
      ["Involved after birth", 0.34, 0.19, 0.62],
    ] as [string, number, number, number][],
    noDifference: "1 = no difference",
    note: "From a review of 14 studies in developing countries. It shows an association, not cause, and Nawah itself hasn’t been studied.",
    quote: "“There is a need for digital support for communication in maternity care.”",
    quoteNote:
      "From a Swedish study of 10 Arabic-speaking women who used a Swedish-Arabic app in antenatal care. The information gave them a sense of security.",
  },
  limits: {
    title: "Where Nawah stops and you begin",
    body: "Nawah doesn’t diagnose, and the summary isn’t a medical record. Nawal is AI, so it can be wrong. For warning signs such as bleeding or the baby moving less, the emergency page says to go to the hospital right away. Content is based on ACOG, CDC and NHS guidance, with links inside the app.",
  },
  cta: {
    title: "Try it and tell us what you think",
    body: "iPhone and Android. Free, premium optional.",
    email: "contact-us@nawahapp.net",
  },
  sourcesTitle: "Sources",
  sources: [
    ["NHS, Your antenatal appointments, reviewed April 2026", "https://www.nhs.uk/pregnancy/your-pregnancy-care/your-antenatal-appointments/"],
    ["Yargawa J, Leonardi-Bee J. J Epidemiol Community Health 2015", "https://pubmed.ncbi.nlm.nih.gov/25700533/"],
    ["Bitar D, Oscarsson M. Midwifery 2020", "https://pubmed.ncbi.nlm.nih.gov/32088377/"],
  ],
} as const;
