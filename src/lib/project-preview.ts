// These are smaller exports of the same four screenshots. Keep the original
// JPEG as the fallback and as the high-resolution option for wider layouts.
const previews = new Map<string, [string, number, number]>([
  ["/images/projects/starcars-live-current.jpg", ["/work/starcars-live-current.webp", 750, 1440]],
  ["/images/projects/bcrm-admin-dashboard.jpg", ["/work/bcrm-admin-dashboard.webp", 750, 1600]],
  ["/images/projects/cardevo-website-r2.jpg", ["/work/cardevo-website-r2.webp", 750, 1500]],
  ["/images/projects/isto-live-nov08.jpg", ["/museum/isto.webp", 1200, 1440]],
]);

const slots = {
  tile: "(max-width: 767px) 48vw, min(25vw, 352px)",
  book: "auto, (max-width: 767px) calc(100vw - 88px), min(70vw, 620px)",
  comparison: "auto, (max-width: 800px) 92vw, min(31vw, 400px)",
  example: "auto, (max-width: 800px) 92vw, min(42vw, 540px)",
};

export function projectPreview(src: string, slot: keyof typeof slots) {
  const files = previews.get(src);
  if (!files) return { src };
  const [small, width, original] = files;
  return {
    src,
    srcSet: `${small} ${width}w, ${src} ${original}w`,
    sizes: slots[slot],
  };
}
