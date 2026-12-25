import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Project } from "@/lib/research";

type Props = {
  projects: Project[];
  locale: Locale;
  as?: "h2" | "h3";
  /** 요약 문장까지 보여 줄지 여부 */
  detailed?: boolean;
};

export function ProjectList({ projects, locale, as: Heading = "h3", detailed = false }: Props) {
  return (
    <ul className="border-line border-t">
      {projects.map((p) => (
        <li
          key={p.slug}
          className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-line border-b py-6 md:grid-cols-[16rem_1fr_auto] md:py-8 lg:grid-cols-[22rem_1fr_auto]"
        >
          <Heading className="font-bold text-2xl tracking-tight">
            <Link
              href={`/research/${p.slug}`}
              className="after:absolute after:inset-0 group-hover:text-blue-deep"
            >
              {p.name[locale]}
            </Link>
          </Heading>
          <div className="col-start-1 md:col-start-2">
            <p className={detailed ? "font-medium" : "text-muted"}>{p.tagline[locale]}</p>
            {detailed && (
              <p className="mt-2 max-w-2xl text-muted leading-relaxed">{p.summary[locale]}</p>
            )}
          </div>
          <ArrowRight
            aria-hidden
            className="col-start-2 row-span-2 row-start-1 text-muted transition-transform group-hover:translate-x-1 group-hover:text-blue-deep md:col-start-3 md:row-span-1"
          />
        </li>
      ))}
    </ul>
  );
}
