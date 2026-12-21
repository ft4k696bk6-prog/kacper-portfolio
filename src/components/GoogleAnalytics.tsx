"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function GoogleAnalytics({ privatePath = false }: { privatePath?: boolean }) {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-9T1ZPCK96T";
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!measurementId) return;
    (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = false;

    const queryString = privatePath ? "" : searchParams.toString();
    const pagePath = privatePath ? pathname.replace(/\/?$/, "/") : queryString ? `${pathname}?${queryString}` : pathname;
    let retry: ReturnType<typeof setTimeout> | undefined;

    function sendPageView() {
      if (typeof window.gtag !== "function") {
        retry = setTimeout(sendPageView, 100);
        return;
      }

      if (window.localStorage.getItem("site-cookie-consent") !== "accepted") return;
      window.gtag("event", "page_view", {
        page_title: document.title,
        page_location: privatePath ? window.location.origin + pagePath : window.location.href,
        page_path: pagePath,
      });
    }

    sendPageView();

    return () => {
      if (retry) clearTimeout(retry);
      (window as unknown as Record<string, boolean>)[`ga-disable-${measurementId}`] = true;
    };
  }, [measurementId, pathname, searchParams, privatePath]);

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
          gtag('config', '${measurementId}', { send_page_view: false, ${privatePath ? "page_location: location.origin + location.pathname.replace(/\\/?$/, '/'), allow_google_signals: false, allow_ad_personalization_signals: false" : ""} });
        `}
      </Script>
    </>
  );
}
