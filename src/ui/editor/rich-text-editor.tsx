"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import {
  LinkBreakIcon,
  LinkSimpleIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  QuotesIcon,
  TextBIcon,
  TextHIcon,
  TextItalicIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface RichTextEditorProps {
  readonly name: string;
  readonly initialHtml?: string;
  readonly labelId?: string;
}

export function RichTextEditor({
  name,
  initialHtml = "<p></p>",
  labelId,
}: RichTextEditorProps) {
  const [html, setHtml] = useState(initialHtml);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
      }),
    ],
    content: initialHtml,
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => {
      setHtml(current.getHTML());
    },
    editorProps: {
      attributes: {
        ...(labelId ? { "aria-labelledby": labelId } : {}),
        role: "textbox",
        "aria-multiline": "true",
        class:
          "min-h-40 w-full rounded-b-[var(--radius-field)] bg-[var(--color-branco)] px-4 py-3 text-base text-[var(--color-tinta)] focus:outline-none [&_a]:text-[var(--color-azul-mariano)] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--color-dourado)] [&_blockquote]:pl-3 [&_h2]:text-xl [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
  });

  function openLinkEditor() {
    const previousHref =
      (editor?.getAttributes("link").href as string | undefined) ?? "";
    setLinkUrl(previousHref);
    setLinkError(null);
    setLinkOpen((prev) => !prev);
  }

  function applyLink() {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor?.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      setLinkError(null);
      return;
    }

    const isSafeUrl =
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/") ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("tel:");

    if (!isSafeUrl) {
      setLinkError("Informe um endereço começando com https:// ou /.");
      return;
    }

    editor
      ?.chain()
      .focus()
      .extendMarkRange("link")
      .setLink({
        href: trimmed,
        ...(trimmed.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {}),
      })
      .run();
    setLinkOpen(false);
    setLinkError(null);
  }

  const toolbarBtn = (active: boolean) =>
    `inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--radius-field)] border text-sm font-semibold ${
      active
        ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
        : "border-transparent text-[var(--color-azul-profundo)] hover:bg-[var(--color-branco)]"
    }`;

  const isLinkActive = editor?.isActive("link") ?? false;

  return (
    <div className="rounded-[var(--radius-field)] border border-[var(--color-borda)]">
      <div
        role="toolbar"
        aria-label="Formatação do texto"
        className="flex flex-wrap gap-1 border-b border-[var(--color-borda)] bg-[var(--color-pedra)] p-1.5"
      >
        <button
          type="button"
          aria-label="Negrito"
          aria-pressed={editor?.isActive("bold") ?? false}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={toolbarBtn(editor?.isActive("bold") ?? false)}
        >
          <TextBIcon aria-hidden="true" weight="regular" className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Itálico"
          aria-pressed={editor?.isActive("italic") ?? false}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={toolbarBtn(editor?.isActive("italic") ?? false)}
        >
          <TextItalicIcon
            aria-hidden="true"
            weight="regular"
            className="size-5"
          />
        </button>

        <button
          type="button"
          aria-label="Subtítulo"
          aria-pressed={editor?.isActive("heading", { level: 2 }) ?? false}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={toolbarBtn(
            editor?.isActive("heading", { level: 2 }) ?? false,
          )}
        >
          <TextHIcon aria-hidden="true" weight="regular" className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Lista com marcadores"
          aria-pressed={editor?.isActive("bulletList") ?? false}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={toolbarBtn(editor?.isActive("bulletList") ?? false)}
        >
          <ListBulletsIcon
            aria-hidden="true"
            weight="regular"
            className="size-5"
          />
        </button>

        <button
          type="button"
          aria-label="Lista numerada"
          aria-pressed={editor?.isActive("orderedList") ?? false}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={toolbarBtn(editor?.isActive("orderedList") ?? false)}
        >
          <ListNumbersIcon
            aria-hidden="true"
            weight="regular"
            className="size-5"
          />
        </button>

        <button
          type="button"
          aria-label="Citação"
          aria-pressed={editor?.isActive("blockquote") ?? false}
          onClick={() => editor?.chain().focus().toggleBlockquote().run()}
          className={toolbarBtn(editor?.isActive("blockquote") ?? false)}
        >
          <QuotesIcon aria-hidden="true" weight="regular" className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Inserir ou editar link"
          aria-pressed={isLinkActive || linkOpen}
          onClick={openLinkEditor}
          className={toolbarBtn(isLinkActive || linkOpen)}
        >
          <LinkSimpleIcon
            aria-hidden="true"
            weight="regular"
            className="size-5"
          />
        </button>

        {isLinkActive && (
          <button
            type="button"
            aria-label="Remover link"
            onClick={() => {
              editor?.chain().focus().extendMarkRange("link").unsetLink().run();
              setLinkOpen(false);
            }}
            className={toolbarBtn(false)}
          >
            <LinkBreakIcon
              aria-hidden="true"
              weight="regular"
              className="size-5"
            />
          </button>
        )}
      </div>

      {linkOpen && (
        <div className="space-y-2 border-b border-[var(--color-borda)] bg-[var(--color-marfim)] p-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="url"
              value={linkUrl}
              onChange={(e) => {
                setLinkUrl(e.target.value);
                setLinkError(null);
              }}
              placeholder="https://... ou /horarios"
              aria-label="Endereço do link"
              className="min-h-10 flex-1 bg-[var(--color-branco)]"
            />
            <Button type="button" size="sm" onClick={applyLink}>
              Aplicar link
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setLinkOpen(false)}
            >
              Cancelar
            </Button>
          </div>
          {linkError && (
            <p
              role="alert"
              className="text-xs font-semibold text-[var(--color-alerta)]"
            >
              {linkError}
            </p>
          )}
        </div>
      )}

      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
