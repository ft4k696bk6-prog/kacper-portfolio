import { expect, test } from "vitest";
import sharp from "sharp";
import { GET } from "./route";

test("the classic favicon contains five decodable KB marks with matching dimensions", async () => {
  const response = await GET();
  expect(response.headers.get("content-type")).toBe("image/x-icon");
  const bytes = Buffer.from(await response.arrayBuffer());
  expect([...bytes.subarray(0, 6)]).toEqual([0, 0, 1, 0, 5, 0]);
  let end = 6 + 16 * 5;
  for (const [i, size] of [16, 32, 48, 96, 256].entries()) {
    const entry = 6 + i * 16;
    expect(bytes[entry] || 256).toBe(size);
    expect(bytes[entry + 1] || 256).toBe(size);
    const start = bytes.readUInt32LE(entry + 12);
    expect(start).toBe(end);
    end = start + bytes.readUInt32LE(entry + 8);
    const image = sharp(bytes.subarray(start, end));
    expect(await image.metadata()).toMatchObject({ format: "png", width: size, height: size });
    const { channels } = await image.stats();
    expect(channels[0].max - channels[0].min).toBeGreaterThan(100);
  }
  expect(end).toBe(bytes.length);
});
