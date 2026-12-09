import { appendFile, copyFile, readdir, readFile, rm } from "node:fs/promises";

const directory = new URL("../.open-next/assets/", import.meta.url);
const headersFile = new URL("_headers", directory);
const previewHeaders = "/*\n  X-Robots-Tag: noindex, nofollow\n";
const existing = await readFile(headersFile, "utf8").catch((error) => {
  if (error.code !== "ENOENT") throw error;
  return "";
});
if (!existing.includes(previewHeaders)) {
  await appendFile(headersFile, (existing ? "\n" : "") + previewHeaders);
}

const assets = await readdir(directory, { withFileTypes: true });
const verificationFiles = assets.filter(
  (entry) => entry.isFile() && /^[a-f0-9]{32,64}\.txt$/i.test(entry.name),
);
await Promise.all(verificationFiles.map((entry) => rm(new URL(entry.name, directory))));

// Generate these public images in Next.js during the build to avoid rendering them on every Worker request.
for (const name of ["opengraph-image", "portfolio-hero-preview"]) {
  const rendered = new URL(`../.next/server/app/${name}.body`, import.meta.url);
  await copyFile(rendered, new URL(`cloudflare-preview-${name}.png`, directory));
}
