import sanitizeHtml from "sanitize-html";
import type { Block } from "@/app/_data/article-types";

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Konversi struktur Block[] lama menjadi HTML agar bisa diedit langsung di Rich Text Editor. */
export function blocksToHtml(blocks: Block[]): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";

  return blocks
    .map((b) => {
      switch (b.type) {
        case "h2":
          return `<h2>${escapeHtml(b.text)}</h2>`;
        case "ul":
          return `<ul>${b.items.map((item) => `<li><p>${escapeHtml(item)}</p></li>`).join("")}</ul>`;
        case "quote": {
          const cite = b.by ? `<p><strong>— ${escapeHtml(b.by)}</strong>${b.role ? `, ${escapeHtml(b.role)}` : ""}</p>` : "";
          return `<blockquote><p>${escapeHtml(b.text)}</p>${cite}</blockquote>`;
        }
        default:
          return `<p>${escapeHtml(b.text)}</p>`;
      }
    })
    .join("");
}

/** Sanitasi HTML artikel di sisi server sebelum disimpan atau dirender. */
export function sanitizeArticleHtml(dirty: string): string {
  return sanitizeHtml(dirty, {
    allowedTags: [
      "p",
      "br",
      "h2",
      "h3",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "strike",
      "ul",
      "ol",
      "li",
      "blockquote",
      "a",
      "hr",
      "code",
      "pre",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
        target: "_blank",
      }),
    },
  }).trim();
}
