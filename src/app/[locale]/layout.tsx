import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";
import "../globals.css";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export const viewport: Viewport = { themeColor: "#20272b" };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("title"), template: "%s | OS Lab" },
    description: t("description"),
    openGraph: { type: "website", siteName: "OS Lab", locale: locale === "ko" ? "ko_KR" : "en_US" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("nav");

  return (
    <html lang={locale}>
      <body className="mx-auto grid min-h-dvh max-w-[100rem] grid-cols-[1.125rem_minmax(0,1fr)_1.125rem] md:grid-cols-[3.25rem_minmax(0,1fr)_3.25rem]">
        {/* 번역 문구는 필요한 컴포넌트에만 넘겨 클라이언트로 보내는 양을 줄입니다. */}
        <NextIntlClientProvider messages={null}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-blue-deep focus:px-4 focus:py-3 focus:text-white"
          >
            {t("skip")}
          </a>
          <div aria-hidden className="rail col-start-1 row-start-1" />
          <div className="col-start-2 row-start-1 flex min-w-0 flex-col gap-[5px] py-[5px]">
            <Header
              labels={{
                home: t("home"),
                nav: t("label"),
                language: t("language"),
                open: t("menuOpen"),
                close: t("menuClose"),
              }}
              items={[
                { href: "/research", label: t("research") },
                { href: "/members", label: t("members") },
                { href: "/professor", label: t("professor") },
              ]}
            />
            <main id="main" className="flex flex-1 flex-col gap-[5px]">
              {children}
            </main>
            <Footer />
          </div>
          <div aria-hidden className="rail md:loom col-start-3 row-start-1" />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
