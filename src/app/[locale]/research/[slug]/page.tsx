import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DepthLayer } from "@/components/depth-layer";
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
    <article className="flex flex-1 flex-col">
      <header className="gutter pt-4 pb-10 md:pt-8 md:pb-14">
        <Link
          href="/research"
          className="-ml-1 inline-flex items-center gap-1.5 py-2.5 font-medium text-soft hover:text-white"
        >
          <ArrowLeft aria-hidden size={18} /> {t("back")}
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16">
          <div>
            <h1 className="h-page">
              {project.name[locale]}
              <Dot />
            </h1>
            <p className="mt-4 text-soft text-xl leading-relaxed">{project.tagline[locale]}</p>
          </div>
          <div className="relative overflow-hidden rounded-lg">
            <Image
              src={project.cover}
              alt=""
              preload
              sizes="(min-width: 1312px) 46rem, (min-width: 1024px) 54vw, 92vw"
              className="aspect-[8/5] w-full object-cover"
            />
            <DepthLayer depth={project.depth.src} />
          </div>
        </div>
      </header>

      <div className="paper flex-1 py-14 lg:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="font-medium text-xl leading-relaxed">{project.summary[locale]}</p>
          {project.parts.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-11 gap-y-4">
              {project.parts.map(({ label, value }) => (
                <div key={value}>
                  <dt className="font-semibold text-[0.9375rem] text-muted">{label[locale]}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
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
          className="gutter flex items-center gap-6 py-8 hover:text-cyan focus-visible:outline-offset-[-3px] md:gap-8 md:py-12"
        >
          <Image
            src={next.cover}
            alt=""
            sizes="224px"
            className="aspect-[8/5] w-28 rounded object-cover md:w-56"
          />
          <span className="flex-1">
            <span className="block text-soft">{t("next")}</span>
            <span className="block font-bold text-2xl tracking-tight md:text-3xl">
              {next.name[locale]}
            </span>
          </span>
          <ArrowRight aria-hidden />
        </Link>
      )}
    </article>
  );
}
