import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { AuthDemo } from "@/components/auth-demo";
import { Port } from "@/components/port";
import { RackPicture } from "@/components/rack-picture";
import { Unit } from "@/components/unit";
import members from "@/content/members.json";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { featuredProjects, projects } from "@/lib/research";
import { alternatesFor, contact } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

const activities = ["server", "security", "personal"] as const;

// 처음부터 열어 두어 장비를 누르면 열린다는 것을 보여 줍니다.
const openSlug = "smartlab";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { alternates: alternatesFor("/", (await params).locale) };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const d = await getTranslations("demo");
  const nav = await getTranslations("nav");
  const { demo } = await getMessages();
  const more =
    "inline-flex items-center gap-1.5 py-2 font-semibold text-cyan underline-offset-4 hover:underline";

  return (
    <>
      <section className="plate grid gap-x-12 gap-y-10 overflow-hidden py-11 md:py-14 lg:grid-cols-[1fr_minmax(0,36rem)] lg:items-center">
        <div>
          <h1 className="h-display whitespace-pre-line">{t("title")}</h1>
          <p className="mt-6 max-w-xl text-lg text-soft leading-relaxed">{t("lead")}</p>
        </div>
        <RackPicture />
      </section>

      <section className="flex flex-col gap-[5px]">
        <div className="plate py-9 md:py-11">
          <h2 className="h-section">{t("projectsTitle")}</h2>
          <p className="mt-3 max-w-3xl text-lg text-soft leading-relaxed">{t("projectsLead")}</p>
        </div>
        {featuredProjects.map((p) => (
          <Unit key={p.slug} project={p} locale={locale} open={p.slug === openSlug} />
        ))}
        <div className="plate py-4 text-right">
          <Link href="/research" className={more}>
            {t("projectsAll", { count: projects.length })} <ArrowRight aria-hidden size={18} />
          </Link>
        </div>
      </section>

      <section className="plate section-y">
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

      <section className="border-edge border-t bg-unit pt-5">
        <div className="tray section-y mx-2.5 lg:mx-5">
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

      <section className="plate section-y">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="h-section">{nav("members")}</h2>
          <Link href="/members" className={more}>
            {t("membersAll")} <ArrowRight aria-hidden size={18} />
          </Link>
        </div>
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-6 xl:grid-cols-6">
          {members.map((m, i) => (
            <li key={m.name.en} className="flex flex-col">
              <Port index={i} />
              <div className="flex-1 bg-tray px-3 py-2 text-ink">
                <p className="font-bold text-lg">{m.name[locale]}</p>
                <p className="text-[0.9375rem] text-muted leading-snug">
                  {m.interests[locale].slice(0, 2).join(", ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="plate flex flex-col gap-7 py-12 md:flex-row md:items-center md:justify-between md:py-16">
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
