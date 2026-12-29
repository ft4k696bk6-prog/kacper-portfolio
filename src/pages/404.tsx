import Head from "next/head";
import NotFound from "../app/not-found";

// The current Next server has App Router API routes only; public content is
// generated HTML served by fallback rewrites. A native Pages Router 404 keeps
// these routes intact and applies the genuine 404 response after they miss.
export default function Custom404() {
  return <><Head><title>404 | Kacper Bernecki</title><meta name="robots" content="noindex, follow"/><meta name="theme-color" content="#080808"/></Head><NotFound/></>;
}
