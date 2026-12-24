import { Dot } from "./dot";

export function PageTitle({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="wrap pt-14 pb-10 md:pt-24 md:pb-16">
      <h1 className="h-page">
        {title}
        <Dot />
      </h1>
      {lead && <p className="mt-5 max-w-2xl text-lg text-muted leading-relaxed">{lead}</p>}
    </div>
  );
}
