"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
};

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Tulis isi artikel di sini...",
}: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "article-prose min-h-[260px] px-4 py-3.5 text-sm text-swara-950 focus:outline-none sm:text-base",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[300px] rounded-xl border border-swara-950/15 bg-white p-4 text-sm text-swara-950/45">
        Memuat editor...
      </div>
    );
  }

  function setLink() {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Masukkan URL tautan (kosongkan untuk menghapus):", previousUrl ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  const btn = (active: boolean) =>
    `cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
      active
        ? "bg-swara-primary text-white shadow-xs"
        : "text-swara-950/75 hover:bg-swara-950/8 hover:text-swara-950"
    }`;

  return (
    <div className="overflow-hidden rounded-xl border border-swara-950/15 bg-white focus-within:border-swara-primary focus-within:ring-2 focus-within:ring-swara-primary/20">
      <div
        role="toolbar"
        aria-label="Toolbar Rich Text Editor"
        className="flex flex-wrap items-center gap-1 border-b border-swara-950/10 bg-swara-cream/60 px-2.5 py-2"
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={btn(editor.isActive("paragraph"))}
          title="Paragraf normal"
        >
          P
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btn(editor.isActive("heading", { level: 2 }))}
          title="Subjudul H2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btn(editor.isActive("heading", { level: 3 }))}
          title="Subjudul H3"
        >
          H3
        </button>

        <span aria-hidden className="mx-1 h-4 w-px bg-swara-950/15" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btn(editor.isActive("bold"))}
          title="Tebal (Ctrl+B)"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btn(editor.isActive("italic"))}
          title="Miring (Ctrl+I)"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={btn(editor.isActive("underline"))}
          title="Garis bawah (Ctrl+U)"
        >
          <span className="underline">U</span>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={btn(editor.isActive("strike"))}
          title="Coret"
        >
          <span className="line-through">S</span>
        </button>

        <span aria-hidden className="mx-1 h-4 w-px bg-swara-950/15" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btn(editor.isActive("bulletList"))}
          title="Daftar poin"
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btn(editor.isActive("orderedList"))}
          title="Daftar bernomor"
        >
          1. List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btn(editor.isActive("blockquote"))}
          title="Kutipan"
        >
          “ Kutipan
        </button>
        <button
          type="button"
          onClick={setLink}
          className={btn(editor.isActive("link"))}
          title="Sisipkan / edit tautan"
        >
          Tautan
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className={btn(false)}
          title="Garis pemisah"
        >
          ―
        </button>

        <span aria-hidden className="mx-1 h-4 w-px bg-swara-950/15" />

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className={`${btn(false)} disabled:cursor-not-allowed disabled:opacity-35`}
          title="Undo"
        >
          ↶
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className={`${btn(false)} disabled:cursor-not-allowed disabled:opacity-35`}
          title="Redo"
        >
          ↷
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
