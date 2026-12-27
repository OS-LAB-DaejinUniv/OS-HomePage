import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageTitle } from "@/components/page-title";
import { ProjectCard } from "@/components/project-card";
import type { Locale } from "@/i18n/routing";
import { projects } from "@/lib/research";
import { alternatesFor } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t("meta.research"),
    description: t("research.lead"),
    alternates: alternatesFor("/research", locale),
  };
}

export default async function ResearchPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("research");

  return (
    <>
      <PageTitle title={t("title")} lead={t("lead")} />
      <ul className="gutter grid gap-x-8 gap-y-12 pb-20 sm:grid-cols-2 md:gap-y-16 md:pb-28 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.slug}>
            <ProjectCard
              project={p}
              locale={locale}
              sizes="(min-width: 1312px) 26rem, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
            />
          </li>
        ))}
      </ul>
    </>
  );
}
