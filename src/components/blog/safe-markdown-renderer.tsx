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
    <h2 className="mb-4 mt-8 font-display text-2xl font-bold tracking-tight text-[#18201D]">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="mb-3 mt-8 font-display text-xl font-bold tracking-tight text-[#18201D]">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2.5 mt-6 font-display text-lg font-bold tracking-tight text-[#18201D]">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-5 max-w-none text-base leading-[1.75] text-[#2B3531] sm:text-[17px]">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-5 max-w-none list-disc space-y-2.5 pl-6 text-base leading-[1.7] text-[#2B3531] sm:text-[17px]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-5 max-w-none list-decimal space-y-2.5 pl-6 text-base leading-[1.7] text-[#2B3531] sm:text-[17px]">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="max-w-none pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-6 max-w-none rounded-none border-l-2 border-[#1B614B] bg-[#F4F7F5] px-5 py-4 text-[15px] leading-[1.65] text-[#18201D] [&>p]:mb-0">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-[#18201D]">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-[#2B3531]">{children}</em>,
  code: ({ children }) => (
    <code className="rounded bg-[#F4F7F5] px-1.5 py-0.5 font-mono text-xs text-[#14362B]">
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
        className="font-semibold text-[#1B614B] underline underline-offset-4 hover:text-[#144B3A]"
      >
        {children}
      </a>
    );
  },
  hr: () => <hr className="my-8 border-[#DCE4DF]" />,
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
