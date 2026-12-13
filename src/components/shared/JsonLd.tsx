interface JsonLdProps {
  id?: string;
  data?: unknown;
}

// Plain <script> (not next/script) so structured data (FAQPage, etc.) is part
// of the server-rendered HTML that crawlers read without running JavaScript.
export function JsonLd({ id = "json-ld", data }: JsonLdProps) {
  if (!data) return null;

  let jsonString: string;
  try {
    // Escape "<" so content can never close the script tag early.
    jsonString = JSON.stringify(data).replace(/</g, "\\u003c");
  } catch {
    return null;
  }

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonString }}
    />
  );
}
