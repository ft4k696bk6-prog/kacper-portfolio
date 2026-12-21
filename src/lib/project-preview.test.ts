import { statSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { projectPreview } from "./project-preview";

describe("responsive portfolio previews", () => {
  it.each(["starcars-live-current", "bcrm-admin-dashboard", "cardevo-website-r2", "isto-live-nov08"])(
    "keeps the original and supplies an accurate, lighter candidate for %s", async name => {
      const src = "/images/projects/" + name + ".jpg";
      const { srcSet, sizes } = projectPreview(src, "tile");
      const files = srcSet!.split(", ").map(item => {
        const [file, width] = item.split(" ");
        return { path: "public" + file, width: parseInt(width, 10) };
      });
      expect(sizes).not.toContain("auto");
      expect(files).toHaveLength(2);
      expect(files[1].path).toBe("public/images/projects/" + name + ".jpg");
      const [preview, full] = await Promise.all(files.map(file => sharp(file.path).metadata()));
      expect(preview.width).toBe(files[0].width);
      expect(full.width).toBe(files[1].width);
      expect(preview.width / preview.height).toBeCloseTo(full.width / full.height, 2);
      expect(statSync(files[0].path).size).toBeLessThan(statSync(files[1].path).size);
      for (const slot of ["book", "comparison", "example"] as const) {
        expect(projectPreview(src, slot)).toMatchObject({ srcSet, sizes: expect.stringMatching(/^auto, /) });
      }
    },
  );
  it("leaves other covers and language-specific B-AI screenshots alone", () => {
    for (const src of ["/bai/showcase/en-desktop-panel.jpg", "/images/projects/unknown.jpg", "toString"]) {
      expect(projectPreview(src, "book")).toEqual({ src });
    }
  });
});
