"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";
import {
  ListBulletsIcon,
  QuotesIcon,
  TextBIcon,
  TextHIcon,
  TextItalicIcon,
} from "@phosphor-icons/react";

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
          "min-h-40 w-full rounded-b-[var(--radius-field)] bg-[var(--color-branco)] px-4 py-3 text-base text-[var(--color-tinta)] focus:outline-none [&_h2]:font-semibold [&_h2]:text-xl [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--color-dourado)] [&_blockquote]:pl-3",
      },
    },
  });

  const toolbarBtn = (active: boolean) =>
    `inline-flex size-11 cursor-pointer items-center justify-center rounded-[var(--radius-field)] border text-sm font-semibold ${
      active
        ? "border-[var(--color-azul-mariano)] bg-[var(--color-azul-mariano)] text-[var(--color-branco)]"
        : "border-transparent text-[var(--color-azul-profundo)] hover:bg-[var(--color-branco)]"
    }`;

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
          <TextBIcon aria-hidden="true" weight="light" className="size-5" />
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
            weight="light"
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
          <TextHIcon aria-hidden="true" weight="light" className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Lista"
          aria-pressed={editor?.isActive("bulletList") ?? false}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={toolbarBtn(editor?.isActive("bulletList") ?? false)}
        >
          <ListBulletsIcon
            aria-hidden="true"
            weight="light"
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
          <QuotesIcon aria-hidden="true" weight="light" className="size-5" />
        </button>
      </div>

      <EditorContent editor={editor} />
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
