import type { AppProps } from "next/app";
import "../app/server-error.css";

export default function ErrorApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps}/>;
}
