import { appendFile, readFile } from "node:fs/promises";

const headersFile = new URL("../.open-next/assets/_headers", import.meta.url);
const previewHeaders = "/*\n  X-Robots-Tag: noindex, nofollow\n";
const existing = await readFile(headersFile, "utf8").catch((error) => {
  if (error.code !== "ENOENT") throw error;
  return "";
});
if (!existing.includes(previewHeaders)) {
  await appendFile(headersFile, (existing ? "\n" : "") + previewHeaders);
}
