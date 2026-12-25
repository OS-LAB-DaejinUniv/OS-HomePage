import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { type Locale, routing } from "@/i18n/routing";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://os.daejin.ac.kr";

export const contact = {
  email: "admin@os-lab.dev",
  github: "https://github.com/OS-LAB-DaejinUniv",
};

/** 언어별 주소를 묶어 검색엔진에 알려주는 메타데이터 */
export function alternatesFor(href: string, locale: Locale): Metadata["alternates"] {
  return {
    canonical: getPathname({ href, locale }),
    languages: Object.fromEntries(
      routing.locales.map((l) => [l, getPathname({ href, locale: l })]),
    ),
  };
}
