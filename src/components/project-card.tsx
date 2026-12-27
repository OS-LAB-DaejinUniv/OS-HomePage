import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Project } from "@/lib/research";
import { DepthLayer } from "./depth-layer";

type Props = { project: Project; locale: Locale; sizes: string; heading?: "h2" | "h3" };

export function ProjectCard({ project, locale, sizes, heading: Heading = "h2" }: Props) {
  return (
    <Link href={`/research/${project.slug}`} className="group block rounded-lg">
      <span className="block overflow-hidden rounded-lg">
        <span className="relative block transition-transform duration-700 ease-out group-hover:scale-[1.03]">
          <Image
            src={project.cover}
            alt=""
            sizes={sizes}
            className="aspect-[8/5] w-full object-cover"
          />
          <DepthLayer depth={project.depth.src} />
        </span>
      </span>
      <Heading className="mt-5 font-bold text-2xl tracking-tight group-hover:text-cyan">
        {project.name[locale]}
      </Heading>
      <p className="mt-1.5 text-soft leading-relaxed">{project.tagline[locale]}</p>
    </Link>
  );
}
