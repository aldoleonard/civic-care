"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  Unlink,
} from "lucide-react";
import {
  editorJsonToMarkdown,
  markdownToEditorHtml,
  type RichTextNode,
} from "@/lib/rich-text-markdown";
import { cn } from "@/lib/utils";

export interface RichTextEditorProps {
  initialMarkdown: string;
  disabled?: boolean;
  onChange: (markdown: string) => void;
}

interface ToolbarButtonProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => {
        // Keep editor text selection intact when clicking toolbar controls
        e.preventDefault();
      }}
      onClick={onClick}
      className={cn(
        "squircle-sm inline-flex h-9 min-w-9 items-center justify-center gap-1.5 px-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
          : "text-[#4A5550] hover:bg-[#EEF2EF] hover:text-[#18201D]"
      )}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  initialMarkdown,
  disabled = false,
  onChange,
}: RichTextEditorProps) {
  const [linkPanelOpen, setLinkPanelOpen] = React.useState(false);
  const [linkUrl, setLinkUrl] = React.useState("");
  const [stats, setStats] = React.useState(() => {
    const plain = initialMarkdown.replace(/[#*_>`-]/g, " ").trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    return { words, chars: initialMarkdown.trim().length };
  });

  const initialHtml = React.useMemo(
    () => markdownToEditorHtml(initialMarkdown),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        strike: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Mulai tulis isi buletin di sini. Blok teks lalu klik tombol di atas untuk menebalkan, membuat subjudul, atau daftar...",
      }),
    ],
    content: initialHtml,
    editorProps: {
      attributes: {
        class: "civic-wysiwyg-content",
        "aria-label": "Editor isi artikel buletin",
      },
    },
    onUpdate: ({ editor: instance }) => {
      const markdown = editorJsonToMarkdown(instance.getJSON() as RichTextNode);
      const plainText = instance.getText().trim();
      const words = plainText ? plainText.split(/\s+/).length : 0;
      setStats({ words, chars: markdown.trim().length });
      onChange(markdown);
    },
  });

  React.useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [editor, disabled]);

  const openLinkInput = () => {
    if (!editor) return;
    const currentHref = editor.getAttributes("link").href;
    setLinkUrl(typeof currentHref === "string" ? currentHref : "https://");
    setLinkPanelOpen((prev) => !prev);
  };

  const applyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkPanelOpen(false);
      return;
    }

    const safeHref =
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/")
        ? trimmed
        : `https://${trimmed}`;

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: safeHref })
      .run();
    setLinkPanelOpen(false);
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setLinkPanelOpen(false);
  };

  return (
    <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white transition-colors focus-within:border-[#1B614B] focus-within:ring-1 focus-within:ring-[#1B614B]">
      {/* Word-Like Visual Formatting Toolbar */}
      <div
        role="toolbar"
        aria-label="Alat format teks buletin"
        className="flex flex-wrap items-center gap-1 border-b border-[#EEF2EF] bg-[#FAFBF9] px-3 py-2.5 sm:px-4"
      >
        <ToolbarButton
          label="Subjudul Utama (H2)"
          active={editor?.isActive("heading", { level: 2 }) ?? false}
          disabled={!editor || disabled}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden text-xs sm:inline">Subjudul</span>
        </ToolbarButton>

        <ToolbarButton
          label="Sub-bab (H3)"
          active={editor?.isActive("heading", { level: 3 }) ?? false}
          disabled={!editor || disabled}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          <Heading3 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden text-xs sm:inline">Sub-bab</span>
        </ToolbarButton>

        <span
          aria-hidden="true"
          className="mx-1 h-5 w-px bg-[#DCE4DF]"
        />

        <ToolbarButton
          label="Tebal (Ctrl+B)"
          active={editor?.isActive("bold") ?? false}
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          label="Miring (Ctrl+I)"
          active={editor?.isActive("italic") ?? false}
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <span
          aria-hidden="true"
          className="mx-1 h-5 w-px bg-[#DCE4DF]"
        />

        <ToolbarButton
          label="Daftar Poin"
          active={editor?.isActive("bulletList") ?? false}
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          label="Daftar Bernomor"
          active={editor?.isActive("orderedList") ?? false}
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          label="Kutipan Sorotan"
          active={editor?.isActive("blockquote") ?? false}
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <ToolbarButton
          label="Garis Pemisah"
          disabled={!editor || disabled}
          onClick={() => editor?.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </ToolbarButton>

        <span
          aria-hidden="true"
          className="mx-1 h-5 w-px bg-[#DCE4DF]"
        />

        <ToolbarButton
          label="Sisipkan Tautan"
          active={linkPanelOpen || (editor?.isActive("link") ?? false)}
          disabled={!editor || disabled}
          onClick={openLinkInput}
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
          <span className="hidden text-xs sm:inline">Tautan</span>
        </ToolbarButton>

        {editor?.isActive("link") && (
          <ToolbarButton
            label="Hapus Tautan"
            disabled={!editor || disabled}
            onClick={removeLink}
          >
            <Unlink className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
          </ToolbarButton>
        )}

        <div className="ml-auto flex items-center gap-1">
          <ToolbarButton
            label="Urungkan (Ctrl+Z)"
            disabled={!editor || disabled || !editor.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </ToolbarButton>

          <ToolbarButton
            label="Ulangi (Ctrl+Y)"
            disabled={!editor || disabled || !editor.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
          </ToolbarButton>
        </div>
      </div>

      {/* Inline Link Insertion Bar (Zero Ugly window.prompt) */}
      {linkPanelOpen && (
        <div className="flex flex-col gap-2.5 border-b border-[#EEF2EF] bg-[#F4F7F5] px-4 py-3 sm:flex-row sm:items-center">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              } else if (e.key === "Escape") {
                setLinkPanelOpen(false);
              }
            }}
            placeholder="https://cirebonkab.go.id/..."
            className="squircle-sm h-10 flex-1 border border-[#DCE4DF] bg-white px-3.5 text-sm text-[#18201D] focus:border-[#1B614B] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={applyLink}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#1B614B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A]"
            >
              Terapkan
            </button>
            <button
              type="button"
              onClick={() => setLinkPanelOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCE4DF] bg-white px-4 text-sm font-semibold text-[#4A5550] transition-colors hover:text-[#18201D]"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Visual WYSIWYG Canvas */}
      <div className="bg-white px-6 py-5 sm:px-7 sm:py-6">
        {editor ? (
          <EditorContent editor={editor} />
        ) : (
          <div className="min-h-[360px] space-y-3 py-2">
            <div className="h-6 w-2/5 animate-pulse rounded bg-[#EEF2EF]" />
            <div className="h-4 w-full animate-pulse rounded bg-[#F4F7F5]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#F4F7F5]" />
          </div>
        )}
      </div>

      {/* Subtle Contextual Footer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2EF] bg-[#FAFBF9] px-6 py-3 text-sm text-[#4A5550]">
        <span>
          Blok teks lalu klik toolbar atau tekan{" "}
          <strong className="font-semibold text-[#18201D]">Ctrl+B</strong> /{" "}
          <strong className="font-semibold text-[#18201D]">Ctrl+I</strong>.
        </span>
        <div className="inline-flex items-center gap-2 tabular-nums">
          <span>{stats.words} kata</span>
          <span aria-hidden="true" className="text-[#9AA8A1]">
            ·
          </span>
          <span>{stats.chars.toLocaleString("id-ID")} karakter</span>
        </div>
      </div>
    </div>
  );
}
