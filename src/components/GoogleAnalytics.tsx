"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { publicAnalyticsPath, referringOrigin } from "@/lib/analytics-path";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleAnalytics({ privatePath = false }: { privatePath?: boolean }) {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-9T1ZPCK96T";
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams() ?? new URLSearchParams();
  // Preview tabs can update a shareable URL without opening a new page.
  // Key the effect by the sanitised address that actually goes to analytics.
  const pagePath = publicAnalyticsPath(pathname, searchParams, privatePath);

  useEffect(() => {
    if (!measurementId) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = false;

    let retry: ReturnType<typeof setTimeout> | undefined;

    function sendPageView() {
      if (typeof window.gtag !== "function") {
        retry = setTimeout(sendPageView, 100);
        return;
      }

      try {
        if (window.localStorage.getItem("site-cookie-consent") !== "accepted") return;
      } catch {
        return;
      }
      const page_location = window.location.origin + pagePath;
      const page_referrer = referringOrigin(document.referrer);
      window.gtag("set", { page_location, page_referrer });
      window.gtag("event", "page_view", {
        page_title: document.title,
        page_location,
        page_referrer,
        page_path: pagePath,
      });
    }

    sendPageView();

    return () => {
      if (retry) clearTimeout(retry);
      (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = true;
    };
  }, [measurementId, pagePath]);

  if (!measurementId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('set', { page_location: location.origin + location.pathname, page_referrer: document.referrer ? new URL(document.referrer).origin + '/' : '' });
          gtag('config', '${measurementId}', { send_page_view: false, ${privatePath ? "allow_google_signals: false, allow_ad_personalization_signals: false" : ""} });
        `}
      </Script>
    </>
  );
}
