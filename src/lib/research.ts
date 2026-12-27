import { readFile } from "node:fs/promises";
import path from "node:path";
import type { StaticImageData } from "next/image";
import coverFingerprint from "@/assets/equipment/fingerprint-detector.jpg";
import coverOnecard from "@/assets/equipment/onecard.jpg";
import coverDiskinfo from "@/assets/equipment/os-diskinfo.jpg";
import coverOslabid from "@/assets/equipment/oslabid.jpg";
import coverOspass from "@/assets/equipment/ospass.jpg";
import fallbackCover from "@/assets/equipment/racks-tall.jpg";
import coverMonitoring from "@/assets/equipment/server-monitoring.jpg";
import coverSmartlab from "@/assets/equipment/smartlab.jpg";
import coverSmartlabApi from "@/assets/equipment/smartlab-api.jpg";
import coverTinyfs from "@/assets/equipment/tinyfs.jpg";
import oslabid from "@/assets/research/oslabid.jpg";
import ospass from "@/assets/research/ospass.png";
import smartlab from "@/assets/research/smartlab.png";
import smartlabApi from "@/assets/research/smartlab-api.png";
import tinyfs from "@/assets/research/tinyfs.png";
import data from "@/content/research.json";
import type { Locale } from "@/i18n/routing";

const images: Record<string, StaticImageData> = {
  oslabid,
  tinyfs,
  ospass,
  smartlab,
  "smartlab-api": smartlabApi,
};

// 3D로 만든 대표 이미지. 없는 프로젝트에는 서버 랙 이미지를 씁니다.
const covers: Record<string, StaticImageData> = {
  onecard: coverOnecard,
  "server-monitoring": coverMonitoring,
  smartlab: coverSmartlab,
  oslabid: coverOslabid,
  "os-diskinfo": coverDiskinfo,
  "fingerprint-detector": coverFingerprint,
  ospass: coverOspass,
  tinyfs: coverTinyfs,
  "smartlab-api": coverSmartlabApi,
};

// draft 글은 개발 서버에서만 보입니다.
export const projects = data
  .filter((p) => !p.draft || process.env.NODE_ENV === "development")
  .map((p) => ({ ...p, image: images[p.slug], cover: covers[p.slug] ?? fallbackCover }));

// 홈에는 대표 프로젝트만, 프로젝트 페이지에는 전체를 보여 줍니다.
export const featuredProjects = projects.filter((p) => p.featured);

export type Project = (typeof projects)[number];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function readProjectBody(slug: string, locale: Locale) {
  return readFile(path.join(process.cwd(), "src/content/research", `${slug}.${locale}.md`), "utf8");
}
