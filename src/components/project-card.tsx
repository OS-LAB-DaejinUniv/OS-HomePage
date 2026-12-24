import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Project } from "@/lib/research";

export function ProjectCard({
  project,
  locale,
  as: Heading = "h3",
}: {
  project: Project;
  locale: Locale;
  as?: "h2" | "h3";
}) {
  return (
    <article className="group relative">
      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg bg-mist p-6 md:p-8">
        {project.image && (
          <Image
            src={project.image}
            alt=""
            sizes="(min-width: 768px) 40vw, 85vw"
            className="max-h-full w-auto rounded object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <Heading className="mt-5 font-bold text-2xl tracking-tight">
        <Link
          href={`/research/${project.slug}`}
          className="after:absolute after:inset-0 group-hover:text-blue-deep"
        >
          {project.name[locale]}
        </Link>
      </Heading>
      <p className="mt-1 font-medium">{project.tagline[locale]}</p>
      <p className="mt-3 text-muted leading-relaxed">{project.summary[locale]}</p>
    </article>
  );
}
