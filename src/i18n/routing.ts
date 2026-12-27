import { defineRouting } from "next-intl/routing";

// 한국어는 접두사 없이(/research), 영어는 /en 아래에서 제공합니다.
export const routing = defineRouting({
  locales: ["ko", "en"],
  defaultLocale: "ko",
  localePrefix: "as-needed",
  // hreflang은 페이지 메타데이터(lib/site.ts)에서 배포 도메인으로 넣습니다.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
