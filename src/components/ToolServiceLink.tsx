import { portfolioOrigin } from "@/content/automation-routes";
import { localizedToolPath } from "@/lib/toolbox-en";
import { actionClass } from "./PreviewServices";

const inspectionModes = new Set([
  "site", "seo", "meta", "headings", "og", "ai", "tls", "dns", "ttfb",
  "redirects", "headers", "pixel", "gtm", "images",
]);

export const usesInspector = (mode: string) => inspectionModes.has(mode);

export function ToolServiceLink({ slug, en }: { slug: string; en: boolean }) {
  const href = portfolioOrigin + localizedToolPath(slug, en ? "en" : "pl");
  return (
    <div className="rounded-2xl border border-white/15 bg-white/[.025] p-6">
      <p className="mb-5 text-sm leading-7 text-white/75">
        {en ? "This check runs on bernecki.dev. Enter the website address in the new tab."
            : "Analizę wykonuje serwer bernecki.dev. Adres sprawdzanej strony wpiszesz w nowej karcie."}
      </p>
      <a className={actionClass} href={href} target="_blank" rel="noopener noreferrer">
        {en ? "Open tool on bernecki.dev" : "Otwórz narzędzie na bernecki.dev"}
      </a>
    </div>
  );
}
