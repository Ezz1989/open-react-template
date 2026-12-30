import { homeMetadata, HomeRoute } from "@/components/home/HomeRoute";

// Arabic title + description for Google: the home page opens in Arabic since 2026-11-06 (Gemini #56, rank 1).
export const metadata = homeMetadata(
  "ar",
  "تطبيق متابعة الحمل للأم والأب | نواة",
  "تابعوا حملكم في تطبيق نواة للأم والأب معاً، أسبوعاً بأسبوع بالمصرية والشامية والخليجية والإنجليزية، واقرأوا مقالات الحمل المجانية على الموقع.",
);

export default HomeRoute;
