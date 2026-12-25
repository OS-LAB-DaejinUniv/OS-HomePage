"use client";

import { useEffect, useId, useState } from "react";

/** ```mermaid 코드 블록을 그립니다. 해당 블록이 있는 글에서만 라이브러리를 내려받습니다. */
export function Mermaid({ code }: { code: string }) {
  const id = `m${useId().replace(/\W/g, "")}`;
  const [svg, setSvg] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
        const result = await mermaid.render(id, code);
        if (alive) setSvg(result.svg);
      } catch (error) {
        console.error("Mermaid 렌더링 실패:", error);
      }
    })();
    return () => {
      alive = false;
    };
  }, [code, id]);

  if (!svg) return <pre>{code}</pre>;
  return (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: 저장소의 글만 입력으로 쓰고, strict 모드가 결과를 정화합니다.
    <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
