import * as React from "react";
import ReactMarkdown, { type Components } from "react-markdown";

export interface SafeMarkdownRendererProps {
  content: string;
}

function sanitizeHref(href?: string): string {
  if (!href) return "#";
  const trimmed = href.trim();
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("/") ||
    lower.startsWith("#")
  ) {
    return trimmed;
  }
  return "#";
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="mb-4 mt-8 text-2xl font-semibold tracking-tight text-zinc-950">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="mb-3 mt-8 text-xl font-semibold tracking-tight text-zinc-950">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2.5 mt-6 text-lg font-semibold tracking-tight text-zinc-950">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-5 text-base leading-relaxed text-zinc-800 sm:text-[17px]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-5 list-disc space-y-2 pl-6 text-base leading-relaxed text-zinc-800 sm:text-[17px]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 list-decimal space-y-2 pl-6 text-base leading-relaxed text-zinc-800 sm:text-[17px]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-r-md border-l-2 border-teal-700 bg-zinc-100/70 px-4 py-3 text-sm leading-relaxed text-zinc-700 [&>p]:mb-0">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-950">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-zinc-800">{children}</em>,
  code: ({ children }) => (
    <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-900">
      {children}
    </code>
  ),
  a: ({ href, children }) => {
    const safeUrl = sanitizeHref(href);
    const isExternal =
      safeUrl.startsWith("https://") || safeUrl.startsWith("http://");
    return (
      <a
        href={safeUrl}
        rel={isExternal ? "noopener noreferrer nofollow" : undefined}
        target={isExternal ? "_blank" : undefined}
        className="font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
      >
        {children}
      </a>
    );
  },
  hr: () => <hr className="my-8 border-zinc-200" />,
};

/**
 * XSS-Safe Markdown Renderer.
 * Strictly omits rehype-raw and dangerouslySetInnerHTML so any raw HTML,
 * <script>, <iframe>, or javascript: protocol payload is rendered harmlessly.
 */
export function SafeMarkdownRenderer({ content }: SafeMarkdownRendererProps) {
  return (
    <div className="max-w-none">
      <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
    </div>
  );
}
