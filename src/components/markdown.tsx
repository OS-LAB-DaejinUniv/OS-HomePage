import type { ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { Mermaid } from "./mermaid";

type CodeElement = ReactElement<{ className?: string; children?: string }>;

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("http") ? (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ) : (
              <a href={href}>{children}</a>
            ),
          pre: ({ children }) => {
            const { className, children: code } = (children as CodeElement).props;
            return className === "language-mermaid" ? (
              <Mermaid code={String(code)} />
            ) : (
              <pre>{children}</pre>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
