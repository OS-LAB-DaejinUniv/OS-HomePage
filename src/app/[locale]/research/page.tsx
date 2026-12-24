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
      <div className="wrap grid gap-x-8 gap-y-14 pb-24 md:grid-cols-2 lg:gap-x-12 lg:gap-y-20 lg:pb-36">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} locale={locale} as="h2" />
        ))}
      </div>
    </>
  );
}
