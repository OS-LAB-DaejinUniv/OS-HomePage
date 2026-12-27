import { Dot } from "./dot";

export function PageTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="plate grid gap-x-16 gap-y-5 py-12 md:py-16 lg:grid-cols-[1fr_1.2fr] lg:items-end">
      <h1 className="h-page">
        {title}
        <Dot />
      </h1>
      {lead && <p className="max-w-2xl text-lg text-soft leading-relaxed">{lead}</p>}
    </div>
  );
}
