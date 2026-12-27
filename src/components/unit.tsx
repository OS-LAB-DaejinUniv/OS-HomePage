import { ArrowRight, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Project } from "@/lib/research";
import { Face } from "./faces";

/** 장비를 랙에 고정하는 나사와, 당겨서 꺼내는 손잡이 */
export function Screws() {
  const screw = "size-3.5 rounded-full border-3 border-[#7d8a91] bg-base";
  return (
    <span aria-hidden className="hidden gap-3.5 self-stretch py-1.5 lg:flex">
      <span className="flex flex-col justify-between">
        <span className={screw} />
        <span className={screw} />
      </span>
      <span className="my-1 w-3 rounded-full border border-[#07090a] bg-linear-to-r from-[#d3dce1] to-[#74828a]" />
    </span>
  );
}

/** 장식용 표시등. 개발 중인 프로젝트만 노란색입니다. */
export function Led({ inProgress }: { inProgress: boolean }) {
  return (
    <span
      aria-hidden
      className={`blink size-2.5 rounded-full ${inProgress ? "bg-dot" : "bg-ok"}`}
    />
  );
}

export function Parts({ project, locale }: { project: Project; locale: Locale }) {
  if (project.parts.length === 0) return null;
  return (
    <dl className="flex flex-wrap gap-x-11 gap-y-4">
      {project.parts.map(({ label, value }) => (
        <div key={value}>
          <dt className="font-semibold text-[0.9375rem] text-muted">{label[locale]}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Props = { project: Project; locale: Locale; open?: boolean };

/** 프로젝트 하나를 서버 장비 한 대로 보여 줍니다. 누르면 설명이 든 서랍이 열립니다. */
export function Unit({ project, locale, open = false }: Props) {
  const t = useTranslations("research");
  const name = project.name[locale];

  return (
    <details open={open} className="unit group border-edge border-t bg-unit">
      <summary className="grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-4 px-5 py-4 hover:bg-[#2e383e] focus-visible:outline-offset-[-3px] lg:min-h-32 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.15fr)_auto] lg:py-3.5">
        <Screws />
        <span>
          <span className="block font-bold text-2xl tracking-tight lg:text-[1.75rem]">{name}</span>
          <span className="mt-0.5 block text-soft">{project.tagline[locale]}</span>
        </span>
        <span className="col-span-full row-start-2 lg:col-span-1 lg:row-start-auto">
          <Face slug={project.slug} />
        </span>
        <span className="flex flex-col items-center gap-3">
          <Led inProgress={project.inProgress} />
          <ChevronDown
            aria-hidden
            size={20}
            className="text-soft transition-transform group-open:rotate-180"
          />
        </span>
      </summary>
      <div className="tray mx-2.5 grid gap-6 py-7 lg:mx-5 lg:py-9">
        <p className="max-w-2xl text-lg leading-relaxed">{project.summary[locale]}</p>
        <Parts project={project} locale={locale} />
        <Link
          href={`/research/${project.slug}`}
          className="text-link inline-flex items-center gap-1.5 justify-self-start py-2"
        >
          {t("more", { name })} <ArrowRight aria-hidden size={18} />
        </Link>
      </div>
    </details>
  );
}
