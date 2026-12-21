import { renderBrandIcon } from "@/lib/brand-icon";

// Generate once per build. Browsers that request /favicon.ico directly need
// a real ICO file even though modern pages already link to /favicon.svg.
export const dynamic = "force-static";

export async function GET() {
  const sizes = [16, 32, 48, 96, 256];
  const images = await Promise.all(sizes.map(async size =>
    new Uint8Array(await renderBrandIcon(size).arrayBuffer())
  ));
  const start = 6 + 16 * sizes.length;
  const ico = new Uint8Array(start + images.reduce((sum, file) => sum + file.byteLength, 0));
  const header = new DataView(ico.buffer);
  header.setUint16(2, 1, true);
  header.setUint16(4, sizes.length, true);
  let offset = start;
  images.forEach((image, i) => {
    const entry = 6 + 16 * i;
    const length = sizes[i] === 256 ? 0 : sizes[i];
    header.setUint8(entry, length);
    header.setUint8(entry + 1, length);
    header.setUint16(entry + 4, 1, true);
    header.setUint16(entry + 6, 32, true);
    header.setUint32(entry + 8, image.byteLength, true);
    header.setUint32(entry + 12, offset, true);
    ico.set(image, offset);
    offset += image.byteLength;
  });
  return new Response(ico, { headers: { "Content-Type": "image/x-icon" } });
}
