import { readFile } from "node:fs/promises";
import path from "node:path";
import type { StaticImageData } from "next/image";
import oslabid from "@/assets/research/oslabid.jpg";
import ospass from "@/assets/research/ospass.png";
import smartlab from "@/assets/research/smartlab-api.png";
import tinyfs from "@/assets/research/tinyfs.png";
import data from "@/content/research.json";
import type { Locale } from "@/i18n/routing";

const images: Record<string, StaticImageData> = {
  oslabid,
  tinyfs,
  ospass,
  "smartlab-api": smartlab,
};

// draft 글은 개발 서버에서만 보입니다.
export const projects = data
  .filter((p) => !p.draft || process.env.NODE_ENV === "development")
  .map((p) => ({ ...p, image: images[p.slug] }));

export type Project = (typeof projects)[number];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function readProjectBody(slug: string, locale: Locale) {
  return readFile(path.join(process.cwd(), "src/content/research", `${slug}.${locale}.md`), "utf8");
}
