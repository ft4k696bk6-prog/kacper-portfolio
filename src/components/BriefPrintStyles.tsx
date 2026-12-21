/** Print-only styling for the freely available website and CRM briefs. */
export function BriefPrintStyles() {
  return (
    <style>{`
      @media print {
        body:has(.printable-brief) { color-scheme:light; }
        body:has(.printable-brief) :is(.site-nav, footer, .return-line, [data-testid="ai-chat-bubble"], .printable-brief button, .printable-brief a, .reading-next) { display:none !important; }
        .printable-brief input { appearance:auto !important; print-color-adjust:exact; }
        .printable-brief::after { content:"bernecki.dev  ·  Kacper Bernecki"; display:block; font-size:9pt; margin-top:9pt; padding-top:6pt; border-top:1pt solid #222; }
        body { background: white !important; }
        .printable-brief {
          padding: 0 !important;
          margin: 0 !important;
          min-height: 0 !important;
          background: white !important;
          color: #161616 !important;
        }
        .printable-brief * {
          color: #161616 !important;
          background: transparent !important;
          box-shadow: none !important;
          text-shadow: none !important;
          border-color: #b8b8b8 !important;
        }
        .printable-brief > div { width:100% !important; max-width:none !important; }
        .printable-brief > div > * { margin-top:7pt !important; }
        .printable-brief > div > div:has(button) { display:none !important; }
        .printable-brief > div p { font-size:10.5pt !important; line-height:1.35 !important; }
        .printable-brief > div p:first-of-type { font-size:8pt !important; margin-top:0 !important; }
        .printable-brief section { padding:8pt 10pt !important; break-inside:avoid-page; margin:7pt 0 0 !important; }
        .printable-brief ul, .printable-brief li { margin:4pt 0 0 !important; }
        .printable-brief label { line-height:1.32 !important; font-size:10.5pt !important; gap:7pt !important; }
        .printable-brief label input { margin-top:2pt !important; height:10pt !important; width:10pt !important; }
        .printable-brief h1 { font-size: 21pt !important; line-height:1.16 !important; }
        .printable-brief h2 { font-size: 12pt !important; line-height:1.20 !important; }
        .printable-brief a { text-decoration: none !important; }
      }
    `}</style>
  );
}
