import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Dot } from "@/components/dot";
import { Face } from "@/components/faces";
import { Markdown } from "@/components/markdown";
import { Parts, Screws } from "@/components/unit";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProject, projects, readProjectBody } from "@/lib/research";
import { alternatesFor } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.name[locale],
    description: project.summary[locale],
    alternates: alternatesFor(`/research/${slug}`, locale),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("research");
  const body = await readProjectBody(slug, locale);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <article className="flex flex-1 flex-col gap-[5px]">
      <header className="border-edge border-t bg-unit">
        <div className="px-[clamp(1.25rem,3.4vw,3rem)] pt-4 pb-10 md:pt-6 md:pb-12">
          <Link
            href="/research"
            className="-ml-1 inline-flex items-center gap-1.5 py-2.5 font-medium text-soft hover:text-white"
          >
            <ArrowLeft aria-hidden size={18} /> {t("back")}
          </Link>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-12">
            <div>
              <h1 className="h-page">
                {project.name[locale]}
                <Dot />
              </h1>
              <p className="mt-3 text-soft text-xl">{project.tagline[locale]}</p>
            </div>
            <Face slug={slug} />
          </div>
        </div>
      </header>

      <div className="tray mx-2.5 -mt-[5px] flex-1 py-12 lg:mx-5 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-medium text-xl leading-relaxed">{project.summary[locale]}</p>
          <div className="mt-8">
            <Parts project={project} locale={locale} />
          </div>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="btn mt-9 bg-ink text-white hover:bg-blue-deep"
            >
              {project.link.startsWith("https://github.com") ? t("repo") : t("campusDocs")}
              <ArrowUpRight aria-hidden size={18} />
            </a>
          )}
          {project.image && (
            <Image
              src={project.image}
              alt=""
              sizes="(min-width: 768px) 48rem, 88vw"
              className="mx-auto mt-12 max-h-[30rem] w-auto object-contain mix-blend-multiply"
            />
          )}
          <div className="mt-14">
            <Markdown>{body}</Markdown>
          </div>
        </div>
      </div>

      {next !== project && (
        <Link
          href={`/research/${next.slug}`}
          className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 border-edge border-t bg-unit px-5 py-5 hover:bg-[#2e383e] focus-visible:outline-offset-[-3px] lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.15fr)_auto]"
        >
          <Screws />
          <span>
            <span className="block text-soft">{t("next")}</span>
            <span className="block font-bold text-2xl tracking-tight">{next.name[locale]}</span>
          </span>
          <span className="hidden lg:block">
            <Face slug={next.slug} />
          </span>
          <ArrowRight aria-hidden className="text-soft" />
        </Link>
      )}
    </article>
  );
}
