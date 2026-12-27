import { useTranslations } from "next-intl";
import { PageTitle } from "@/components/page-title";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <>
      <PageTitle title={t("title")} lead={t("body")} />
      <div className="gutter flex-1 py-12">
        <Link href="/" className="btn bg-snow text-ink hover:bg-cyan">
          {t("home")}
        </Link>
      </div>
    </>
  );
}
