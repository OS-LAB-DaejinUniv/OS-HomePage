import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { AuthDemo } from "@/components/auth-demo";
import { HeroImage } from "@/components/hero-image";
import { MemberPhoto } from "@/components/member-photo";
import { ProjectCard } from "@/components/project-card";
import { RackViewer } from "@/components/rack-viewer";
import members from "@/content/members.json";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { featuredProjects, projects } from "@/lib/research";
import { alternatesFor, contact } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

const activities = ["server", "security", "personal"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternatesFor("/", (await params).locale) };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const d = await getTranslations("demo");
  const nav = await getTranslations("nav");
  const r = await getTranslations("rack");
  const { demo, rack } = await getMessages();
  const more =
    "inline-flex items-center gap-1.5 py-2 font-semibold text-cyan underline-offset-4 hover:underline";

  return (
    <>
      <section className="gutter relative isolate -mt-16 flex min-h-[min(100svh,44rem)] flex-col justify-end pt-72 pb-12 md:-mt-20 md:min-h-[min(100svh,56rem)] lg:justify-center lg:py-32">
        <HeroImage />
        {/* 글자가 놓이는 쪽을 어둡게 */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-t from-25% from-base via-55% via-base/55 to-80% to-base/0 lg:bg-linear-to-r lg:from-0% lg:from-base/95 lg:via-48% lg:via-base/75 lg:to-85% xl:via-32% xl:via-base/65 xl:to-60%"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 hidden h-40 bg-linear-to-t from-base to-base/0 lg:block"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 -z-10 h-44 bg-linear-to-b from-base via-45% via-base/80 to-base/0"
        />
        <h1 className="h-display whitespace-pre-line">{t("title")}</h1>
        <p className="mt-6 max-w-lg text-lg text-snow/85 leading-relaxed">{t("lead")}</p>
      </section>

      <section className="gutter section-y">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="h-section">{t("projectsTitle")}</h2>
          <Link href="/research" className={more}>
            {t("projectsAll", { count: projects.length })} <ArrowRight aria-hidden size={18} />
          </Link>
        </div>
        <ul className="mt-9 grid gap-x-8 gap-y-12 md:mt-12 md:grid-cols-2 md:gap-y-16">
          {featuredProjects.map((p) => (
            <li key={p.slug}>
              <ProjectCard
                project={p}
                locale={locale}
                heading="h3"
                sizes="(min-width: 1312px) 40rem, (min-width: 768px) 46vw, 92vw"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter section-y border-edge border-t">
        <h2 className="h-section">{r("title")}</h2>
        <p className="mt-4 max-w-2xl text-lg text-soft leading-relaxed">{r("lead")}</p>
        <div className="mt-6 lg:mt-4">
          <NextIntlClientProvider messages={{ rack }}>
            <RackViewer />
          </NextIntlClientProvider>
        </div>
      </section>

      <section className="gutter section-y border-edge border-t">
        <h2 className="h-section">{t("activitiesTitle")}</h2>
        <ul className="mt-9 grid gap-9 md:mt-12 md:grid-cols-3 md:gap-8 lg:gap-14">
          {activities.map((key) => (
            <li key={key}>
              <h3 className="font-bold text-xl tracking-tight">{t(`activities.${key}.title`)}</h3>
              <p className="mt-3 text-soft leading-relaxed">{t(`activities.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="paper section-y">
          <NextIntlClientProvider messages={{ demo }}>
            <AuthDemo>
              <h2 className="h-section">{d("title")}</h2>
              <p className="mt-5 max-w-2xl text-lg text-muted leading-relaxed">{d("lead")}</p>
            </AuthDemo>
          </NextIntlClientProvider>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 md:mt-16">
            <p className="max-w-xl text-muted text-sm">{d("note")}</p>
            <Link
              href="/research/oslabid"
              className="text-link inline-flex items-center gap-1.5 py-2"
            >
              {d("more")} <ArrowRight aria-hidden size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="gutter section-y">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="h-section">{nav("members")}</h2>
          <Link href="/members" className={more}>
            {t("membersAll")} <ArrowRight aria-hidden size={18} />
          </Link>
        </div>
        <ul className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">
          {members.map((m) => (
            <li key={m.name.en} className="flex items-center gap-5">
              <div className="size-18 shrink-0 overflow-hidden rounded-full">
                <MemberPhoto member={m} name={m.name[locale]} />
              </div>
              <div>
                <p className="font-bold text-lg">{m.name[locale]}</p>
                <p className="text-soft leading-snug">
                  {m.interests[locale].slice(0, 2).join(", ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter flex flex-col gap-7 border-edge border-t py-14 md:flex-row md:items-center md:justify-between md:py-16">
        <div>
          <h2 className="h-section">{t("contactTitle")}</h2>
          <p className="mt-3 text-lg text-soft">{t("contactBody")}</p>
        </div>
        <a
          href={`mailto:${contact.email}`}
          className="btn self-start bg-snow text-ink hover:bg-cyan md:self-auto"
        >
          {contact.email}
        </a>
      </section>
    </>
  );
}
