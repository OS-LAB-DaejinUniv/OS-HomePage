import { useTranslations } from "next-intl";
import { PageTitle } from "@/components/page-title";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <>
      <PageTitle title={t("title")} lead={t("body")} />
      <div className="wrap pb-32">
        <Link href="/" className="btn bg-ink text-white hover:bg-blue-deep">
          {t("home")}
        </Link>
      </div>
    </>
  );
}
