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

export const viewport: Viewport = { themeColor: "#0b0e10" };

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
      <body className="flex min-h-dvh flex-col">
        {/* 번역 문구는 필요한 컴포넌트에만 넘겨 클라이언트로 보내는 양을 줄입니다. */}
        <NextIntlClientProvider messages={null}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-blue-deep focus:px-4 focus:py-3 focus:text-white"
          >
            {t("skip")}
          </a>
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
          <main id="main" className="flex flex-1 flex-col">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
