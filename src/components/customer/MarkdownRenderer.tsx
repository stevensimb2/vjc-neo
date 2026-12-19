import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugifyHeading } from "./markdown";

interface MarkdownRendererProps {
  content: string;
}

function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }
  if (node && typeof node === "object" && "props" in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return getNodeText(props?.children);
  }
  return "";
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const slugCounts = new Map<string, number>();

  function nextHeadingId(children: ReactNode): string {
    const text = getNodeText(children).trim();
    const base = slugifyHeading(text);
    const seen = slugCounts.get(base) ?? 0;
    slugCounts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  }

  return (
    <div className="space-y-5 text-base leading-relaxed text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Demote any stray H1 in markdown to H2 to preserve strict single-H1 SEO rule
          h1: ({ children }) => (
            <h2
              id={nextHeadingId(children)}
              className="mt-10 scroll-mt-24 border-b border-slate-200 pb-2 text-2xl font-extrabold tracking-tight text-[#0F172A]"
            >
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2
              id={nextHeadingId(children)}
              className="mt-10 scroll-mt-24 border-b border-slate-200 pb-2 text-2xl font-extrabold tracking-tight text-[#0F172A]"
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              id={nextHeadingId(children)}
              className="mt-7 scroll-mt-24 text-xl font-bold text-[#0F172A]"
            >
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-5 text-lg font-bold text-[#0F172A]">{children}</h4>
          ),
          p: ({ children }) => (
            <p className="leading-8 text-slate-700">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-6 text-slate-700 marker:text-[#1B0D8E]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-6 text-slate-700 marker:font-semibold marker:text-[#1B0D8E]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-7">{children}</li>,
          a: ({ href, children }) => {
            const isExternal =
              typeof href === "string" &&
              (href.startsWith("http://") || href.startsWith("https://"));
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-semibold text-[#1B0D8E] underline decoration-[#0EA5E9]/60 underline-offset-4 transition hover:text-[#0EA5E9]"
              >
                {children}
              </a>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="my-6 rounded-r-xl border-l-4 border-[#1B0D8E] bg-slate-50 px-5 py-4 text-slate-700 italic">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#0F172A] text-white">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-semibold">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-t border-slate-200 px-4 py-3 text-slate-700">
              {children}
            </td>
          ),
          code: ({ className, children }) => {
            const isBlock = Boolean(className?.includes("language-"));
            if (isBlock) {
              return (
                <code className="block overflow-x-auto rounded-xl bg-[#0F172A] p-4 font-mono text-xs leading-relaxed text-slate-100">
                  {children}
                </code>
              );
            }
            return (
              <code className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-sm text-[#1B0D8E]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => <pre className="my-5">{children}</pre>,
          hr: () => <hr className="my-8 border-slate-200" />,
          strong: ({ children }) => (
            <strong className="font-bold text-[#0F172A]">{children}</strong>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
