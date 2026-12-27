import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import photo from "@/assets/people/professor.jpg";
import { Dot } from "@/components/dot";
import professor from "@/content/professor.json";
import type { Locale } from "@/i18n/routing";
import { alternatesFor } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: `${professor.name[locale]}, ${t("professor")}`,
    description: professor.areas[locale],
    alternates: alternatesFor("/professor", locale),
  };
}

export default async function ProfessorPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("professor");

  const facts = [
    [t("major"), professor.major[locale]],
    [t("areas"), professor.areas[locale]],
    [t("societies"), professor.societies[locale]],
  ];

  return (
    <>
      <section className="plate grid gap-10 py-12 md:grid-cols-[16rem_1fr] md:gap-14 md:py-16 lg:grid-cols-[18rem_1fr] lg:gap-20">
        <Image
          src={photo}
          alt={professor.name[locale]}
          preload
          sizes="(min-width: 1024px) 20rem, 16rem"
          className="aspect-[9/10] w-52 self-start object-cover md:w-full"
        />
        <div>
          <h1 className="h-page">
            {professor.name[locale]}
            <Dot />
          </h1>
          <p className="mt-3 font-semibold text-xl">{professor.role[locale]}</p>
          <p className="mt-5 flex flex-wrap gap-x-6">
            <a
              className="py-2 font-semibold text-cyan underline-offset-4 hover:underline"
              href={`mailto:${professor.email}`}
            >
              {professor.email}
            </a>
            <a
              className="py-2 font-semibold text-cyan underline-offset-4 hover:underline"
              href={`tel:+82-${professor.phone.slice(1)}`}
            >
              {professor.phone}
            </a>
          </p>
          <dl className="mt-6 grid gap-x-6 gap-y-1 sm:grid-cols-[8rem_1fr] sm:gap-y-4">
            {facts.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="mt-3 font-semibold sm:mt-0">{label}</dt>
                <dd className="text-soft leading-relaxed">{value}</dd>
              </div>
            ))}
            <dt className="mt-3 font-semibold sm:mt-0">{t("education")}</dt>
            <dd className="text-soft leading-relaxed">
              {professor.education[locale].map((line) => (
                <p key={line}>{line}</p>
              ))}
            </dd>
          </dl>
        </div>
      </section>

      <div className="tray mx-2.5 -mt-[5px] grid flex-1 gap-12 py-12 md:py-16 lg:mx-5 lg:grid-cols-[17rem_1fr] lg:gap-20">
        <nav aria-label={t("sections")} className="hidden lg:block">
          <ul className="sticky top-28">
            {professor.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block py-2 font-medium text-muted hover:text-ink">
                  {s.title[locale]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid min-w-0 gap-16 md:gap-20">
          {professor.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2 className="font-bold text-2xl tracking-tight md:text-3xl">{s.title[locale]}</h2>
              <ul className="mt-6 border-[#cbd6dc] border-t">
                {s.items.map((item) => (
                  <li
                    key={`${item.date}-${item.title.ko}-${item.detail.ko}`}
                    className="grid gap-x-6 gap-y-1 border-[#cbd6dc] border-b py-4 sm:grid-cols-[9.5rem_1fr]"
                  >
                    <span className="text-muted text-sm tabular-nums leading-7">{item.date}</span>
                    <div>
                      <p className="font-medium leading-7">{item.title[locale]}</p>
                      {item.detail[locale] && (
                        <p className="text-muted text-sm leading-relaxed">{item.detail[locale]}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
