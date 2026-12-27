/**
 * The small format of blog posts and the about page: blank lines separate blocks,
 * "## " starts a heading and "- " a list item. The result is rendered as React text,
 * so whatever is typed can never run as HTML.
 */
export type Block = { type: "heading" | "paragraph"; text: string } | { type: "list"; items: string[] };

export function parseText(source: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of source.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    let paragraph: string[] = [];
    let items: string[] = [];
    const flush = () => {
      if (paragraph.length) blocks.push({ type: "paragraph", text: paragraph.join("\n") });
      if (items.length) blocks.push({ type: "list", items });
      paragraph = [];
      items = [];
    };
    for (const line of chunk.split("\n").map((l) => l.trim()).filter(Boolean)) {
      if (line.startsWith("## ")) {
        flush();
        blocks.push({ type: "heading", text: line.slice(3) });
      } else if (line.startsWith("- ")) {
        if (paragraph.length) flush();
        items.push(line.slice(2));
      } else {
        if (items.length) flush();
        paragraph.push(line);
      }
    }
    flush();
  }
  return blocks;
}
