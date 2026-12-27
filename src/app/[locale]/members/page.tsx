import { Mail } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import leaderPhoto from "@/assets/people/yeonjin-kim.jpg";
import { Avatar } from "@/components/avatar";
import { GitHubIcon } from "@/components/github-icon";
import { PageTitle } from "@/components/page-title";
import { Port } from "@/components/port";
import members from "@/content/members.json";
import type { Locale } from "@/i18n/routing";
import { alternatesFor } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return {
    title: t("meta.members"),
    description: t("members.lead"),
    alternates: alternatesFor("/members", locale),
  };
}

export default async function MembersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("members");

  return (
    <>
      <PageTitle title={t("title")} lead={t("lead")} />
      <ul className="plate grid flex-1 content-start gap-x-6 gap-y-10 py-10 md:py-14 lg:grid-cols-2">
        {members.map((m, i) => {
          const name = m.name[locale];
          return (
            <li key={m.name.en} className="flex flex-col">
              <span className="ml-5 lg:ml-10">
                <Port index={i} />
              </span>
              {/* 포트 아래에 붙인 이름표 */}
              <div className="tray grid flex-1 grid-cols-[5rem_1fr] grid-rows-[auto_1fr] gap-x-5 py-7 sm:grid-cols-[7.5rem_1fr] sm:gap-x-8 md:py-9">
                <div className="size-20 overflow-hidden rounded-full sm:row-span-2 sm:size-30">
                  {m.role === "leader" ? (
                    <Image
                      src={leaderPhoto}
                      alt=""
                      sizes="240px"
                      className="size-full scale-[2.1] object-cover object-[70%_72%]"
                    />
                  ) : (
                    <Avatar github={m.github} name={name} />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold text-2xl tracking-tight">{name}</h2>
                      <p
                        className={
                          m.role === "leader" ? "font-semibold text-blue-deep" : "text-muted"
                        }
                      >
                        {m.position[locale]}
                      </p>
                    </div>
                    <div className="-mt-1.5 -mr-3 flex">
                      <a
                        href={`https://github.com/${m.github}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("github", { name })}
                        className="grid size-11 place-items-center text-muted hover:text-ink"
                      >
                        <GitHubIcon />
                      </a>
                      <a
                        href={`mailto:${m.email}`}
                        aria-label={t("email", { name })}
                        className="grid size-11 place-items-center text-muted hover:text-ink"
                      >
                        <Mail aria-hidden size={21} />
                      </a>
                    </div>
                  </div>
                </div>
                <div className="col-span-2 mt-5 sm:col-span-1 sm:col-start-2">
                  <p className="text-muted leading-relaxed">{m.bio[locale]}</p>
                  <ul aria-label={t("interests")} className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                    {m.interests[locale].map((interest) => (
                      <li key={interest} className="font-medium text-blue-deep text-sm">
                        {interest}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
