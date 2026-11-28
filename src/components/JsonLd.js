// A plain <script> tag, as Next.js recommends for JSON-LD (node_modules/next/dist/docs/01-app/02-guides/json-ld.md).
// It used next/script, which only adds the tag in the browser after the page loads, so the HTML that search
// engines and link previews read had no structured data at all (checked 28 Nov 2026).
// Every "<" is written as its JSON unicode escape, so text from a source can never close the tag.
export const jsonLdText = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

export function JsonLd({ data, id }) {
  return <script id={id} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
