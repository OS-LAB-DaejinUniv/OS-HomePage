import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { projects } from "@/lib/research";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/research",
    "/members",
    "/professor",
    ...projects.map((p) => `/research/${p.slug}`),
  ];
  return paths.flatMap((href) =>
    routing.locales.map((locale) => ({ url: siteUrl + getPathname({ href, locale }) })),
  );
}
