export interface RichTextMark {
  type: string;
  attrs?: Record<string, unknown>;
}

export interface RichTextNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: RichTextMark[];
  content?: RichTextNode[];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHref(raw: string): string {
  const trimmed = raw.trim();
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

function parseInlineMarkdownToHtml(text: string): string {
  let out = escapeHtml(text);

  // Links: [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safe = escapeHtml(sanitizeHref(url));
    return `<a href="${safe}" target="_blank" rel="noopener noreferrer nofollow">${label}</a>`;
  });

  // Inline code: `code`
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Bold: **text**
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Italic: *text*
  out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");

  return out;
}

/**
 * Converts safe Civic Care Markdown into clean semantic HTML for Tiptap initial load.
 */
export function markdownToEditorHtml(markdown: string): string {
  const normalized = markdown.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "<p></p>";

  const lines = normalized.split("\n");
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push("<hr />");
      i += 1;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length <= 2 ? 2 : 3;
      blocks.push(`<h${level}>${parseInlineMarkdownToHtml(headingMatch[2])}</h${level}>`);
      i += 1;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        `<blockquote><p>${parseInlineMarkdownToHtml(quoteLines.join(" "))}</p></blockquote>`
      );
      continue;
    }

    // Unordered list (- or * )
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^[-*]\s+/, "");
        items.push(`<li><p>${parseInlineMarkdownToHtml(itemText)}</p></li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list (1. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s+/, "");
        items.push(`<li><p>${parseInlineMarkdownToHtml(itemText)}</p></li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Regular paragraph (merge consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3}\s+|>\s?|[-*]\s+|\d+\.\s+|(-{3,}|\*{3,}|_{3,})$)/.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p>${parseInlineMarkdownToHtml(paraLines.join(" "))}</p>`);
  }

  return blocks.join("") || "<p></p>";
}

function serializeInlineNodes(nodes?: RichTextNode[]): string {
  if (!nodes || nodes.length === 0) return "";

  return nodes
    .map((node) => {
      if (node.type === "hardBreak") return "  \n";
      if (node.type !== "text") {
        return serializeInlineNodes(node.content);
      }

      let text = node.text ?? "";
      if (!text) return "";

      const marks = node.marks ?? [];
      for (const mark of marks) {
        if (mark.type === "code") {
          text = `\`${text}\``;
        } else if (mark.type === "bold") {
          text = `**${text}**`;
        } else if (mark.type === "italic") {
          text = `*${text}*`;
        } else if (mark.type === "link") {
          const href =
            typeof mark.attrs?.href === "string"
              ? sanitizeHref(mark.attrs.href)
              : "#";
          text = `[${text}](${href})`;
        }
      }
      return text;
    })
    .join("");
}

function serializeBlockNode(node: RichTextNode): string {
  switch (node.type) {
    case "heading": {
      const level = Number(node.attrs?.level) === 3 ? 3 : 2;
      const text = serializeInlineNodes(node.content).trim();
      return text ? `${"#".repeat(level)} ${text}` : "";
    }
    case "paragraph": {
      return serializeInlineNodes(node.content).trim();
    }
    case "bulletList": {
      const items = (node.content ?? [])
        .map((item) => {
          const text = (item.content ?? [])
            .map((child) => serializeBlockNode(child))
            .filter(Boolean)
            .join(" ");
          return text ? `- ${text}` : "";
        })
        .filter(Boolean);
      return items.join("\n");
    }
    case "orderedList": {
      const items = (node.content ?? [])
        .map((item, idx) => {
          const text = (item.content ?? [])
            .map((child) => serializeBlockNode(child))
            .filter(Boolean)
            .join(" ");
          return text ? `${idx + 1}. ${text}` : "";
        })
        .filter(Boolean);
      return items.join("\n");
    }
    case "blockquote": {
      const inner = (node.content ?? [])
        .map((child) => serializeBlockNode(child))
        .filter(Boolean)
        .join("\n");
      if (!inner) return "";
      return inner
        .split("\n")
        .map((line) => `> ${line}`)
        .join("\n");
    }
    case "horizontalRule": {
      return "---";
    }
    default: {
      return serializeInlineNodes(node.content).trim();
    }
  }
}

/**
 * Serializes a Tiptap ProseMirror JSON document deterministically into safe Markdown.
 */
export function editorJsonToMarkdown(doc: RichTextNode): string {
  if (!doc.content || doc.content.length === 0) return "";
  return doc.content
    .map((block) => serializeBlockNode(block))
    .filter((segment) => segment.length > 0)
    .join("\n\n");
}
