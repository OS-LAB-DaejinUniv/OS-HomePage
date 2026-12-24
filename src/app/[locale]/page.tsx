import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import award from "@/assets/home/award.jpg";
import desk from "@/assets/home/desk.jpg";
import examPeriod from "@/assets/home/exam-period.jpg";
import jointRetreat from "@/assets/home/joint-retreat.jpg";
import rack from "@/assets/home/rack.jpg";
import retreat from "@/assets/home/retreat.jpg";
import security from "@/assets/home/security.jpg";
import serverPractice from "@/assets/home/server-practice.jpg";
import servers from "@/assets/home/servers.jpg";
import teachersDay from "@/assets/home/teachers-day.jpg";
import teamwork from "@/assets/home/teamwork.jpg";
import workstation from "@/assets/home/workstation.jpg";
import { AuthDemo } from "@/components/auth-demo";
import { Dot } from "@/components/dot";
import { ProjectCard } from "@/components/project-card";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { projects } from "@/lib/research";
import { alternatesFor, contact } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

const strip = [
  ["servers", servers],
  ["teamwork", teamwork],
  ["award", award],
  ["rack", rack],
  ["desk", desk],
] as const;

const activities = [
  ["server", serverPractice],
  ["security", security],
  ["personal", workstation],
] as const;

const life = [
  ["retreat", retreat],
  ["joint-retreat", jointRetreat],
  ["teachers-day", teachersDay],
  ["exam-period", examPeriod],
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternatesFor("/", (await params).locale) };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const d = await getTranslations("demo");
  const { demo } = await getMessages();

  return (
    <>
      <section>
        <div className="wrap grid gap-8 pt-14 pb-12 md:pt-20 md:pb-16 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-16">
          <h1 className="h-display whitespace-pre-line">
            {t("title")}
            <Dot />
          </h1>
          <div>
            <p className="max-w-xl text-lg text-muted leading-relaxed">{t("lead")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/research" className="btn bg-ink text-white hover:bg-blue-deep">
                {t("ctaResearch")}
              </Link>
              <Link href="/members" className="btn border border-line hover:border-ink">
                {t("ctaMembers")}
              </Link>
            </div>
          </div>
        </div>
        {/* 모바일 2장, 태블릿 3장, 데스크톱 5장 */}
        <div className="grid h-[58svh] max-h-[40rem] min-h-80 grid-cols-2 gap-1 md:grid-cols-3 lg:grid-cols-5">
          {strip.map(([key, src], i) => (
            <div
              key={key}
              className={`relative overflow-hidden ${i === 2 ? "hidden md:block" : i > 2 ? "hidden lg:block" : ""}`}
            >
              <Image
                src={src}
                alt={t(`photos.${key}`)}
                fill
                preload={i < 2}
                placeholder="blur"
                sizes="(min-width: 1024px) 20vw, (min-width: 768px) 34vw, 50vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section-y">
        <h2 className="h-section">{t("activitiesTitle")}</h2>
        <ul className="mt-10 grid gap-12 md:mt-14 md:grid-cols-3 md:gap-6 lg:gap-10">
          {activities.map(([key, src]) => (
            <li key={key}>
              <Image
                src={src}
                alt={t(`activities.${key}.alt`)}
                placeholder="blur"
                sizes="(min-width: 768px) 32vw, 92vw"
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
              <h3 className="mt-5 font-bold text-xl tracking-tight">
                {t(`activities.${key}.title`)}
              </h3>
              <p className="mt-2 text-muted leading-relaxed">{t(`activities.${key}.body`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-mist">
        <div className="wrap section-y">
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

      <section className="wrap section-y">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 className="h-section">{t("projectsTitle")}</h2>
            <p className="mt-4 text-lg text-muted">{t("projectsLead")}</p>
          </div>
          <Link href="/research" className="text-link inline-flex items-center gap-1.5 py-2">
            {t("projectsAll")} <ArrowRight aria-hidden size={18} />
          </Link>
        </div>
        <div className="mt-10 grid gap-x-8 gap-y-14 md:mt-14 md:grid-cols-2 lg:gap-x-12">
          {projects.slice(0, 4).map((p) => (
            <ProjectCard key={p.slug} project={p} locale={locale} />
          ))}
        </div>
      </section>

      <section className="wrap pb-[clamp(4.5rem,3rem+6vw,8.5rem)]">
        <h2 className="h-section">{t("lifeTitle")}</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-5">
          {life.map(([key, src]) => (
            <li key={key}>
              <figure>
                <Image
                  src={src}
                  alt=""
                  placeholder="blur"
                  sizes="(min-width: 768px) 24vw, 46vw"
                  className="aspect-[3/4] w-full rounded-lg object-cover object-[50%_70%]"
                />
                <figcaption className="mt-3 font-medium">{t(`life.${key}`)}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-line border-t">
        <div className="wrap flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between md:py-24">
          <div>
            <h2 className="h-section">{t("contactTitle")}</h2>
            <p className="mt-4 text-lg text-muted">{t("contactBody")}</p>
          </div>
          <a
            href={`mailto:${contact.email}`}
            className="btn self-start bg-ink text-white hover:bg-blue-deep md:self-auto"
          >
            {contact.email}
          </a>
        </div>
      </section>
    </>
  );
}
