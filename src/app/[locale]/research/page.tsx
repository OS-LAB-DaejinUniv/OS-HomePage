import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageTitle } from "@/components/page-title";
import { ProjectList } from "@/components/project-list";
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
      <div className="wrap pb-24 lg:pb-36">
        <ProjectList projects={projects} locale={locale} as="h2" detailed />
      </div>
    </>
  );
}
