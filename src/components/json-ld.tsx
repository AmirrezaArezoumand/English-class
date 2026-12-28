/** Structured data for search engines. A data block, so the script policy does not apply to it. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so that admin-written text can never close the tag.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
