import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://challenges.cloudflare.com https://ajax.googleapis.com;
  script-src-elem 'self' 'unsafe-inline' https://www.googletagmanager.com https://challenges.cloudflare.com https://ajax.googleapis.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com https://s0.wp.com;
  connect-src 'self' blob: data: https://www.google-analytics.com https://region1.google-analytics.com https://challenges.cloudflare.com;
  frame-src 'self' https://cal.com https://www.googletagmanager.com https://challenges.cloudflare.com;
  media-src 'self' blob: data:;
  font-src 'self' data:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
`.replace(/\n/g, " ").trim();

const pdfEditorCSP = ContentSecurityPolicy
  .replaceAll("https://ajax.googleapis.com;", "https://ajax.googleapis.com https://cdn.jsdelivr.net;")
  .replace("style-src 'self'", "worker-src 'self' blob:; style-src 'self'")
  .replace("connect-src 'self'", "connect-src 'self' blob: data: https://cdn.jsdelivr.net");

const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(self)" },
  { key: "Content-Security-Policy", value: ContentSecurityPolicy },
];

const nextConfig: NextConfig = {
  experimental: { cpus: 2 },
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  async redirects() {
    return JSON.parse(readFileSync('world/.cache/redirects.json','utf8'));
  },
  async rewrites() {
    // Serve files and API routes first, then look for an HTML document.
    return { fallback: [
      { source: '/favicon.ico', destination: '/api/site-icon' },
      { source: '/apple-touch-icon.png', destination: '/apple-icon' },
      { source: '/apple-touch-icon-precomposed.png', destination: '/apple-icon' },
      { source: '/', destination: '/index.html' },
      { source: '/:page+', destination: '/:page+/index.html' },
    ] };
  },
  outputFileTracingRoot: process.cwd(),
  images: {
    remotePatterns: [{ protocol: "https", hostname: "s0.wp.com", pathname: "/mshots/v1/**" }],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/narzedzia/edytor-pdf",
        headers: [{ key: "Content-Security-Policy", value: pdfEditorCSP }],
      },
      {
        source: "/en/tools/free-pdf-editor",
        headers: [{ key: "Content-Security-Policy", value: pdfEditorCSP }],
      },
    ];
  },
};

export default nextConfig;
