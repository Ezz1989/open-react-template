// The site speaks to BOTH parents: plural (أنتم) or a verbal noun, never the dual, never the mother alone
// (owner 2026-11-06). Finds the word forms that break it. The word lists come from every form found on the
// site on 2026-12-29; a new article can bring a new verb, so add it here when a reader spots one.
const FEM_COMMANDS = `تعرفي تواصلي احرصي اختاري راجعي تجنبي استخدمي تابعي تأكدي استشيري افتحي اسألي اتبعي تحققي اطلبي اشربي
 اغسلي توقفي توجهي تكوني تقلقي اقرئي سجلي اتصلي تذكري امتنعي ارتدي جربي ادخلي خططي تناولي احفظي راقبي تتجاوزي انتبهي ارفعي
 أبلغي ابدئي تبدئي اضغطي حددي احسبي تتفرغي احتفظي أضيفي اخلطي اكتفي اتركي تتناولي تأكلي ابتعدي تخلصي قللي ركزي دوني تتوقفي
 تستخدمي حافظي جهزي استخرجي ناقشي انتقلي أدخلي تتمكني تتخذي تدركي تنسي تتبعي اشوي اجمعي اطمئني افحصي انقلي لاحظي تتهاوني
 افصلي انزعي وازني اخلي استمتعي انقعي تنتبهي تحصلي أخبري تتابعي اعتدلي تنعمي تتعرضي استمري تتركي تظهري تراقبي بدلي حركي نامي
 أديري كرري اجلسي اعتمدي تعاملي تتذكري تكتشفي اربطي تضاعفي عودي تأخذي شغلي تعملي تختاري تحدثي جففي تسافري احجزي اكتشفي
 اعرفي حوّلي حمّلي حوّلي اتخذي تشعري اضطررتي`.split(/\s+/);
const NOT_A_VERB = new Set(`تأمين تمارين تدخين تليين تمرين تدوين تكوين تسخين تحسين تلين تتباين تمكين تسكين تلوين تاليتين تخزين تسنين
 تخمين تعيين تلقين تبيين تضمين تطمين تقنين تركين توطين تابعين
 تمرتين تفاحتين تجربتين`.split(/\s+/));
const DUAL = `تابعا استخدما ابدآ احرصا تأكدا حمّلا اسألا راجعا تواصلا اختارا سجلا توجها أنتما كنتما`.split(/\s+/);

const bare = (w) => w.replace(/[\u064b-\u0652\u0640]/g, "");
const noPrefix = (w) => w.replace(/^[وف]?ل?(?=\S{3})/, "");
const fem = new Set(FEM_COMMANDS.map(bare));
const dual = new Set(DUAL.map(bare));

/** Every word in `text` that speaks to the mother alone or to exactly two people. */
export function addressErrors(text) {
  const found = [];
  for (const w of text.match(/[\u0621-\u0652]+/g) ?? []) {
    const b = bare(w), n = noPrefix(b);
    const hit =
      /[كت]ِ$/.test(w) || // حملكِ، شعرتِ، أنتِ
      fem.has(b) || fem.has(n) || 
      (!/ً/.test(w) && (dual.has(b) || dual.has(n))) || /\S{3,}كما$/.test(b) || /^[وف]?[لب]كما$/.test(b) || // تابعا، بينكما (not تابعاً)
      (/^[وفس]*ت\S{2,}ين$/.test(b) && !NOT_A_VERB.has(b.replace(/^[وفسل]+(?=ت)/, "")) && !NOT_A_VERB.has(n)); // تشعرين
    if (hit) found.push(w);
  }
  return found;
}

if (process.argv[2] === "--self-test") {
  const bad = ["حملكِ", "شعرتِ", "وتشعرين", "فاحرصي", "رحلتكما", "تابعا", "لكما", "عليكما"], good = ["التأمين", "وتأمين", "كما", "حملكم", "تحتوي", "للتدخين", "استشيروا", "تمرتين", "سعودي", "تابعاً", "تواصلاً", "وكما"];
  for (const w of bad) if (!addressErrors(w).length) throw new Error(`missed ${w}`);
  for (const w of good) if (addressErrors(w).length) throw new Error(`wrongly flagged ${w}`);
  console.log("address self-test OK");
}
