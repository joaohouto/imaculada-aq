import sanitizeHtmlLib from "sanitize-html";

const ALLOWED_TAGS = [
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "ul",
  "ol",
  "li",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "blockquote",
  "a",
  "img",
  "hr",
];

const ALLOWED_IMAGE_ORIGIN = "https://res.cloudinary.com/";

/**
 * Sanitiza HTML de notícias na gravação (AGENTS.md regra #7 e docs/05).
 * Remove scripts, eventos inline, iframes, styles e URLs perigosas;
 * força rel="noopener noreferrer" em links externos e restringe imagens ao Cloudinary.
 */
export function sanitizePostHtml(dirtyHtml: string): string {
  return sanitizeHtmlLib(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["https"],
    },
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => {
      if (frame.tag === "img") {
        const src = frame.attribs.src ?? "";
        return !src.startsWith(ALLOWED_IMAGE_ORIGIN);
      }
      return false;
    },
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const isExternal =
          href.startsWith("http://") || href.startsWith("https://");
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal
              ? { rel: "noopener noreferrer", target: "_blank" }
              : {}),
          },
        };
      },
    },
  }).trim();
}
