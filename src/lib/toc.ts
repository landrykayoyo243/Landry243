export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function toAnchorId(text: string, index: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base ? `${base}-${index}` : `section-${index}`;
}

export function extractTocAndInjectIds(html: string): {
  htmlWithIds: string;
  headings: TocHeading[];
} {
  const headings: TocHeading[] = [];
  let index = 0;

  const htmlWithIds = html.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (_match, tag: string, attrs: string, inner: string) => {
      const plainText = inner
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();

      if (!plainText) {
        return `<${tag}${attrs}>${inner}</${tag}>`;
      }

      index += 1;
      const id = toAnchorId(plainText, index);
      const level = tag.toLowerCase() === "h2" ? 2 : 3;
      headings.push({ id, text: plainText, level });

      const cleanAttrs = attrs.replace(/\s+id=["'][^"']*["']/gi, "");
      return `<${tag}${cleanAttrs} id="${id}" class="scroll-mt-24">${inner}</${tag}>`;
    }
  );

  return { htmlWithIds, headings };
}
