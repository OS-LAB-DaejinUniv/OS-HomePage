import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Dot } from "@/components/dot";
import { Markdown } from "@/components/markdown";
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
    <article className="wrap pt-8 pb-20 md:pt-12 lg:pb-32">
      <Link
        href="/research"
        className="-ml-1 inline-flex items-center gap-1.5 py-2.5 font-medium text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden size={18} /> {t("back")}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
        <header>
          <h1 className="h-page">
            {project.name[locale]}
            <Dot />
          </h1>
          <p className="mt-3 font-semibold text-xl">{project.tagline[locale]}</p>
          <p className="mt-5 max-w-xl text-lg text-muted leading-relaxed">
            {project.summary[locale]}
          </p>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="btn mt-7 border border-line hover:border-ink"
            >
              {project.link.startsWith("https://github.com") ? t("repo") : t("campusDocs")}
              <ArrowUpRight aria-hidden size={18} />
            </a>
          )}
        </header>
        {project.image && (
          <div className="flex justify-center rounded-lg bg-mist p-6 md:p-10">
            <Image
              src={project.image}
              alt=""
              preload
              sizes="(min-width: 1024px) 45vw, 88vw"
              className="max-h-[26rem] w-auto rounded object-contain mix-blend-multiply"
            />
          </div>
        )}
      </div>

      <div className="mx-auto mt-16 max-w-3xl md:mt-20">
        <Markdown>{body}</Markdown>
        {next !== project && (
          <Link
            href={`/research/${next.slug}`}
            className="group mt-20 flex items-center justify-between gap-4 border-line border-t pt-8"
          >
            <span>
              <span className="block text-muted text-sm">{t("next")}</span>
              <span className="mt-1 block font-bold text-2xl tracking-tight group-hover:text-blue-deep">
                {next.name[locale]}
              </span>
            </span>
            <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
    </article>
  );
}
