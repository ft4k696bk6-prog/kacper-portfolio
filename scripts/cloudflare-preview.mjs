import openNextWorker from "../.open-next/worker.js";

const robotsHeader = { "X-Robots-Tag": "noindex, nofollow" };

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === "/robots.txt") {
      return new Response("User-agent: *\nDisallow: /\n", {
        headers: { ...robotsHeader, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    // Only local, read-only API branches are needed for the public site preview.
    if (
      !["GET", "HEAD"].includes(request.method) ||
      (pathname.startsWith("/api/") &&
        pathname !== "/api/card.vcf" &&
        !pathname.startsWith("/api/signature-icon/"))
    ) {
      return Response.json({ error: "API unavailable on migration preview." }, {
        status: 403,
        headers: { ...robotsHeader, "Cache-Control": "no-store" },
      });
    }

    const response = await openNextWorker.fetch(request, env, ctx);
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", robotsHeader["X-Robots-Tag"]);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
