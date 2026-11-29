// npm install --prefix /tmp/bernecki-qa playwright
// PLAYWRIGHT_MODULE=/tmp/bernecki-qa/node_modules/playwright/index.mjs node scripts/world-browser-qa.mjs
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const { chromium, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const origin = process.env.WORLD_URL ?? "http://127.0.0.1:3000";
const out = process.env.WORLD_QA_OUT ?? "/tmp/bernecki-world-qa";
const mode = process.env.WORLD_QA_MODE ?? "full";
const filter = new RegExp(process.env.WORLD_QA_FILTER ?? ".");
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? "/usr/bin/chromium",
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});

const results = { mode, browser: browser.version(), origin, checks: [], performance: {}, memory: {}, errors: [] };
const game = '[data-testid="world"]';
const stage = '[data-testid="world-stage"]';
const canvas = `${stage} canvas`;
const pause = '[aria-controls="world-menu"]';
const worldSelector = body => `${game}[data-body="${body}"]:not([data-transit])`;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function instrumentWebGL() {
  const proto = WebGL2RenderingContext.prototype;
  const bindings = new WeakMap();
  const context = gl => gl.canvas.dataset.renderer ? gl : null;
  const frames = [];
  const allocations = new WeakMap();
  let frame = null;
  let view = null;
  window.__worldQA = {
    frames,
    latest: null,
    resources: {},
    reset() { frame = null; frames.length = 0; },
  };
  const patch = (name, intercept) => {
    const original = proto[name];
    proto[name] = function (...args) {
      const result = original.apply(this, args);
      intercept(this, args, result);
      return result;
    };
  };
  for (const key of ["Buffer", "Texture", "Framebuffer", "Renderbuffer", "VertexArray", "Program", "Shader"]) {
    const allocated = new WeakSet();
    patch(`create${key}`, (gl, _args, resource) => {
      if (!resource) return;
      allocated.add(resource);
      const counts = allocations.get(gl) ?? {};
      counts[key] = (counts[key] ?? 0) + 1;
      allocations.set(gl, counts);
    });
    patch(`delete${key}`, (gl, [resource]) => {
      if (allocated.delete(resource)) allocations.get(gl)[key] -= 1;
    });
  }
  patch("bindFramebuffer", (gl, [target, buffer]) => {
    if (target !== gl.READ_FRAMEBUFFER) bindings.set(gl, buffer);
  });
  patch("clear", (gl, [bits]) => {
    if (!context(gl) || bindings.get(gl) || !(bits & gl.COLOR_BUFFER_BIT)) return;
    const extension = window.__worldQA.latest ? null : gl.getExtension("WEBGL_debug_renderer_info");
    if (!gl.canvas.dataset.telemetry) gl.canvas.dataset.telemetry = "camera";
    window.__worldQA.resources = allocations.get(gl) ?? {};
    frame = {
      at: performance.now(),
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      renderer: window.__worldQA.latest?.renderer ??
        (extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)),
      draws: 0,
      triangles: 0,
      view,
    };
    window.__worldQA.latest = frame;
    frames.push(frame);
    if (frames.length > 1800) frames.shift();
  });
  document.addEventListener("world-camera-frame", event => {
    if (!frame) return;
    frame.view = view = event.detail.view;
    frame.eye = event.detail.eye;
    frame.target = event.detail.target;
    frame.ship = event.detail.ship;
    frame.memory = event.detail.memory;
    frame.interactions = event.detail.interactions;
    frame.cameraMode = event.detail.mode;
  }, true);
  for (const [method, countIndex, instancesIndex] of [
    ["drawArrays", 2], ["drawElements", 1], ["drawArraysInstanced", 2, 3], ["drawElementsInstanced", 1, 4],
  ]) {
    patch(method, (gl, args) => {
      if (!frame || !context(gl) || bindings.get(gl)) return;
      frame.draws += 1;
      if (args[0] === gl.TRIANGLES) frame.triangles += args[countIndex] / 3 * (args[instancesIndex] ?? 1);
    });
  }
}

async function contextFor(profile, options = {}) {
  const context = await browser.newContext({ ...profile, ...options });
  context.setDefaultTimeout(14000);
  await context.addInitScript(instrumentWebGL);
  context.on("page", page => {
    page.on("pageerror", error => results.errors.push({ url: page.url(), message: error.stack ?? error.message }));
    page.on("console", event => {
      if (event.type() === "error") results.errors.push({ url: page.url(), message: event.text() });
    });
    page.on("response", response => {
      if (response.status() >= 400 && response.url().startsWith(origin) && response.request().resourceType() !== "document") {
        results.errors.push({ url: response.url(), message: `HTTP ${response.status()}` });
      }
    });
  });
  return context;
}

async function attempt(name, run) {
  if (!filter.test(name)) return;
  try {
    const details = await run();
    results.checks.push({ name, pass: true, details });
    console.log(`PASS ${name}`, details ?? "");
  } catch (error) {
    results.checks.push({ name, pass: false, details: error.message });
    console.error(`FAIL ${name}`, error.message);
  }
}

async function ready(page, path = "/en/world") {
  const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 90000 });
  assert.ok(response?.ok(), `Document HTTP response ${response?.status()}`);
  await page.locator(`${game}[data-render="ready"]`).waitFor({ timeout: 45000 });
  await page.waitForFunction(() => window.__worldQA.latest?.draws > 0);
  const first = await page.evaluate(() => window.__worldQA.frames[0]);
  return { renderer: first.renderer, firstFrameMs: Math.round(first.at), width: first.width, height: first.height };
}

async function shot(page, name) {
  await delay(750);
  await page.screenshot({ path: join(out, `${name}.jpg`), type: "jpeg", quality: 90, scale: "css", animations: "disabled", timeout: 20000 });
}

async function waitForFrame(page, field, value) {
  await page.waitForFunction(({ field, value }) => window.__worldQA.latest?.[field] === value,
    { field, value }, { timeout: 14000 });
}

async function latestView(page) {
  await page.waitForFunction(() => window.__worldQA.latest?.view, null, { timeout: 14000 });
  return page.evaluate(() => window.__worldQA.latest.view);
}

function separation(a, b) {
  return Math.hypot(...a.map((component, index) => component - b[index]));
}

function backwards(view) {
  return [view[2], view[6], view[10]];
}

function cameraDistance(view) {
  return Math.hypot(view[12], view[13], view[14]);
}

function angle(a, b) {
  const dot = a.reduce((sum, value, index) => sum + value * b[index], 0);
  return Math.acos(Math.max(-1, Math.min(1, dot)));
}

async function region(page) {
  const area = await page.locator(canvas).boundingBox();
  assert.ok(area, "Missing canvas");
  const point = await page.evaluate(area => {
    for (const [u, v] of [[.53, .43], [.61, .4], [.4, .38], [.47, .28]]) {
      const x = Math.round(area.x + area.width * u);
      const y = Math.round(area.y + area.height * v);
      if (document.elementFromPoint(x, y) instanceof HTMLCanvasElement) return { x, y };
    }
    return null;
  }, area);
  assert.ok(point, "A HUD overlay intercepted the canvas");
  return { ...area, ...point };
}

async function drag(page, dx, dy, steps = 8) {
  const { x, y } = await region(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps });
  await page.mouse.up();
}

async function verifyPoles(page, body) {
  await page.locator(worldSelector(body)).waitFor();
  // An earlier free roll can deliberately tilt the pitch circle away from the geographic poles.
  // Reset only through the player's explicit camera control before measuring geographic latitude.
  await page.locator(pause).click();
  const menu = page.locator("#world-menu[open]");
  const reset = menu.getByRole("button", { name: "Reset camera", exact: true, includeHidden: true });
  const summary = reset.locator("xpath=ancestor::details/summary");
  if (!await reset.isVisible()) await summary.click();
  await reset.click();
  await page.locator(stage).focus();
  await delay(400);
  const before = await latestView(page);
  const area = await region(page);
  const yDelta = Math.round(Math.min(area.width, area.height) * 0.27);
  const samples = [backwards(before)];
  await page.evaluate(() => window.__worldQA.reset());
  for (let turn = 0; turn < 5; turn++) {
    await page.mouse.move(area.x, area.y);
    await page.mouse.down();
    for (let part = 1; part <= 4; part++) {
      const beforeMove = await page.evaluate(() => window.__worldQA.latest.at);
      await page.mouse.move(area.x, area.y + yDelta * part / 4);
      await page.waitForFunction(at => window.__worldQA.latest.at > at, beforeMove);
    }
    await page.mouse.up();
  }
  await delay(200);
  const matrices = await page.evaluate(() => window.__worldQA.frames.flatMap(frame => frame.view ? [frame.view] : []));
  samples.push(...matrices.map(backwards));
  const y = samples.map(sample => sample[1]);
  const pitch = samples.slice(1).reduce((sum, view, index) => sum + angle(samples[index], view), 0);
  assert.ok(Math.min(...y) < -0.86 && Math.max(...y) > 0.86 && pitch > Math.PI * 1.9,
    `Pitch did not cross both poles: min=${Math.min(...y)}, max=${Math.max(...y)}, travelled=${pitch}`);
  const start = backwards(await latestView(page));
  await drag(page, Math.round(Math.min(area.width, area.height) * 0.23), 0);
  await delay(100);
  const yaw = angle(start, backwards(await latestView(page)));
  assert.ok(yaw > 0.2, `Horizontal drag did not orbit: ${yaw}`);
  assert.ok(await page.locator(worldSelector(body)).count(), "Orbit changed mode or body");
  return { verticalMin: +Math.min(...y).toFixed(3), verticalMax: +Math.max(...y).toFixed(3), pitchRadians: +pitch.toFixed(2), yawRadians: +yaw.toFixed(2) };
}

async function closeDialog(page) {
  const dialog = page.locator("dialog[open]").last();
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
}

async function travel(page, body) {
  if (await page.locator(worldSelector(body)).count() && await page.getByTestId("world-open-atlas").isVisible()) return;
  if (await page.locator("dialog[open]").count()) await closeDialog(page);
  const atlas = page.getByTestId("world-open-atlas");
  if (await atlas.isVisible()) {
    await atlas.click();
  } else {
    await page.locator(pause).click();
    await page.getByTestId("menu-open-atlas").click();
  }
  await page.getByTestId(`atlas-${body}`).click();
  await page.getByTestId("world-fast-travel").click();
  await page.locator(worldSelector(body)).waitFor({ timeout: 30000 });
}

function summarize(frames) {
  const valid = frames.filter(frame => frame.draws > 0);
  const intervals = valid.slice(1).map((frame, index) => frame.at - valid[index].at).sort((a, b) => a - b);
  const duration = intervals.reduce((sum, value) => sum + value, 0);
  const round = value => Number(value.toFixed(2));
  const average = key => round(valid.reduce((sum, frame) => sum + frame[key], 0) / Math.max(1, valid.length));
  return {
    frames: valid.length, durationMs: Math.round(duration),
    fps: duration ? round(intervals.length * 1000 / duration) : 0,
    p95FrameMs: intervals.length ? round(intervals[Math.floor((intervals.length - 1) * 0.95)]) : 0,
    medianFrameMs: intervals.length ? round(intervals[Math.floor((intervals.length - 1) / 2)]) : 0,
    meanMainPassDraws: average("draws"), meanMainPassTriangles: average("triangles"),
    buffers: [...new Set(valid.map(frame => `${frame.width}×${frame.height}`))],
  };
}

async function performanceSample(page) {
  const { x, y, width, height } = await region(page);
  await page.mouse.move(x, y);
  await delay(1000);
  await page.evaluate(() => window.__worldQA.reset());
  await page.mouse.down();
  const range = Math.min(width, height) * 0.16;
  const start = Date.now();
  let step = 0;
  while (Date.now() - start < 5000) {
    await page.mouse.move(x + Math.cos(step * .48) * range, y + Math.sin(step * .48) * range);
    await delay(45);
    step++;
  }
  await page.mouse.up();
  return summarize(await page.evaluate(() => window.__worldQA.frames));
}

async function memorySample(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("HeapProfiler.collectGarbage");
  const heap = await cdp.send("Runtime.getHeapUsage");
  const counters = await cdp.send("Memory.getDOMCounters");
  await cdp.detach();
  const gpu = await page.evaluate(() => ({ objects: window.__worldQA.resources, three: window.__worldQA.latest?.memory }));
  return { usedHeapBytes: heap.usedSize, embedderHeapBytes: heap.embedderHeapUsedSize, ...counters, gpu };
}

async function touchGestures(page) {
  const cdp = await page.context().newCDPSession(page);
  const { x, y } = await region(page);
  const send = (type, points) => cdp.send("Input.dispatchTouchEvent", {
    type, touchPoints: points.map(([id, px, py]) => ({ id, x: px, y: py })),
  });
  const before = await latestView(page);
  await send("touchStart", [[1, x, y]]);
  for (let index = 1; index <= 7; index++) {
    await send("touchMove", [[1, x + index * 9, y + index * 4]]);
    await delay(40);
  }
  await send("touchEnd", []);
  await delay(450);
  const afterDrag = await latestView(page);
  assert.ok(angle(backwards(before), backwards(afterDrag)) > 0.2, "Single-finger drag did not orbit");
  await send("touchStart", [[1, x - 34, y], [2, x + 34, y]]);
  for (let index = 1; index <= 7; index++) {
    await send("touchMove", [[1, x - 34 - index * 7, y], [2, x + 34 + index * 7, y]]);
    await delay(50);
  }
  await send("touchEnd", []);
  await delay(450);
  const afterPinch = await latestView(page);
  const zoom = cameraDistance(afterPinch) / cameraDistance(afterDrag);
  assert.ok(zoom < 0.9, `Pinch did not zoom in: ratio ${zoom}`);
  assert.ok(await page.locator(worldSelector("home")).count(), "Touch unexpectedly changed destination");
  await cdp.detach();
  return { dragRadians: +angle(backwards(before), backwards(afterDrag)).toFixed(2), pinchDistanceRatio: +zoom.toFixed(2) };
}

async function button(page, testId, oldName) {
  const locator = page.getByTestId(testId);
  return (await locator.count()) ? locator.first() : page.getByRole("button", { name: oldName, exact: true }).first();
}

async function viewportFits(page) {
  return page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
    documentWidth: document.documentElement.scrollWidth,
    canvasWidth: document.querySelector('[data-testid="world-stage"] canvas').getBoundingClientRect().width,
  }));
}

async function checkOverlay(page) {
  await page.locator(pause).click();
  assert.ok(await page.locator("#world-menu[open]").count(), "Pause menu did not open");
  await shot(page, `${mode}-pause`);
  await closeDialog(page);
  assert.ok(await page.locator(pause).evaluate(node => node === document.activeElement), "Focus did not return to the pause trigger");
  await page.locator(stage).focus();
  await page.keyboard.press("f");
  await page.locator(`${game}[data-camera="photo"]`).waitFor();
  await page.keyboard.press("Escape");
  await page.locator(`${game}:not([data-camera="photo"])`).waitFor();
}

const playToggle = page => button(page, "world-play", "Play zone");
async function surfaceInteractions(page) {
  const explore = page.getByRole("button", { name: "Explore planet", exact: true });
  if (await explore.isVisible()) await explore.click();
  await (await button(page, "world-surface", "Explore surface")).click();
  await page.locator(`${game}[data-driving="true"]`).waitFor();
  await shot(page, `${mode}-surface`);
  const before = await latestView(page);
  await page.keyboard.down("w");
  await delay(500);
  await page.keyboard.up("w");
  const after = await latestView(page);
  assert.ok(separation(before, after) > .1, "Surface controls did not move the camera");
  await page.keyboard.press("Escape");
  await page.locator(`${game}[data-driving="false"]`).waitFor();
  await (await playToggle(page)).click();
  await waitForFrame(page, "cameraMode", "local");
  await setInteractionTelemetry(page, true);
  try {
    const prop = (await interactions(page)).props.find(item => item.point);
    assert.ok(prop, "No physical prop visible in the local camera");
    const [x, y] = prop.point;
    await page.mouse.move(x, y);
    await page.mouse.down();
    const holding = page.getByRole("status").filter({ hasText: "Swipe and release to throw" });
    try {
      await holding.waitFor({ timeout: 3500 });
      await page.mouse.move(x + 58, y - 24, { steps: 5 });
    } finally {
      await page.mouse.up();
    }
    await holding.waitFor({ state: "hidden" });
    await delay(650);
    const moved = (await interactions(page)).props.find(item => item.id === prop.id)?.point;
    assert.ok(moved && Math.hypot(moved[0] - x, moved[1] - y) > 4, "Prop did not move after release");
    await shot(page, `${mode}-physics`);
    return { prop: prop.id, movedPx: Math.round(Math.hypot(moved[0] - x, moved[1] - y)) };
  } finally {
    await setInteractionTelemetry(page, false);
  }
}

async function setInteractionTelemetry(page, enabled) {
  await page.locator(canvas).evaluate((node, enabled) => {
    node.dataset.telemetry = enabled ? "interaction" : "camera";
  }, enabled);
  if (enabled) await page.waitForFunction(() => window.__worldQA.latest?.interactions);
}

async function interactions(page) {
  return page.evaluate(() => window.__worldQA.latest.interactions);
}

async function cardevoWallet(page) {
  await (await playToggle(page)).click();
  await waitForFrame(page, "cameraMode", "local");
  await delay(1200);
  await setInteractionTelemetry(page, true);
  const key = "bernecki-world-expedition-v1";
  const actionAt = async (kind, index = 0) => {
    const positions = (await interactions(page)).actions.filter(item => item.action === kind).map(item => item.point);
    assert.ok(positions[index], `${kind} action ${index} is outside the local frame`);
    await page.mouse.click(...positions[index]);
  };
  const found = id => page.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key) ?? "{}").finds?.includes(id),
    { key, id }, { timeout: 5000 });
  try {
    await actionAt("cardIssue");
    await found("cardevoPass");
    await actionAt("cardStamp");
    await found("cardevoBrew");
    await actionAt("cardStamp", 1);
    await found("cardevoRide");
    await actionAt("walletApple");
    await found("cardevoWallet");
    await page.getByRole("status").filter({ hasText: /apple wallet demo/i }).waitFor();
    await actionAt("walletGoogle");
    await page.getByRole("status").filter({ hasText: /google wallet demo/i }).waitFor();
    await shot(page, `${mode}-cardevo-wallet`);
    await actionAt("cardReward");
    await found("cardevoReward");
  } finally {
    await setInteractionTelemetry(page, false);
    const wholePlanet = page.getByRole("button", { name: "Whole planet", exact: true });
    if (await wholePlanet.isVisible()) {
      await wholePlanet.click();
      await waitForFrame(page, "cameraMode", "orbit");
    }
  }
}

async function showProject(page, body) {
  const project = await button(page, "world-project", "View project");
  await project.click();
  const panel = page.getByTestId("world-place");
  await panel.waitFor({ timeout: 30000 });
  const expected = `#project-${body}`;
  assert.equal(new URL(page.url()).hash, expected);
  const title = await panel.locator("h2").innerText();
  await shot(page, `${mode}-project-${body}`);
  await page.keyboard.press("Escape");
  await panel.waitFor({ state: "hidden" });
  return { title, hash: expected };
}

async function manualFlight(page) {
  await (await button(page, "world-space-flight", "Space flight")).click();
  await page.locator(`${worldSelector("system")}[data-driving="true"]`).waitFor({ timeout: 30000 });
  await shot(page, `${mode}-flight`);
  const before = await latestView(page);
  const telemetry = page.locator("[data-flight-speed]").first();
  const speed = async () => Number(await telemetry.getAttribute("data-flight-speed"));
  await page.keyboard.down("d");
  await delay(620);
  const cruise = await telemetry.count() ? await speed() : null;
  await page.keyboard.down("Space");
  await delay(620);
  const turbo = await telemetry.count() ? await speed() : null;
  await page.keyboard.up("Space");
  await page.keyboard.up("d");
  const after = await latestView(page);
  assert.ok(separation(before, after) > 0.5, "Manual controls did not move the ship camera");
  await page.keyboard.down("b");
  await delay(550);
  await page.keyboard.up("b");
  const brake = await telemetry.count() ? await speed() : null;
  if (turbo !== null) assert.ok(turbo > cruise && brake < cruise, "Live speed did not respond to turbo and brake");
  await page.getByTestId("world-open-atlas").click();
  await page.getByTestId("atlas-home").click();
  await page.getByTestId("world-manual-target").click();
  assert.equal(await telemetry.getAttribute("data-flight-target"), "home");
  const dock = page.getByTestId("world-dock");
  // Use the same steering calls as a player and compensate for drift after the speed test.
  for (let step = 0; step < 16 && !await dock.isVisible(); step++) {
    const position = await page.evaluate(() => window.__worldQA.latest.ship.position);
    const keys = position.map((coordinate, axis) => {
      if (Math.abs(coordinate) < 5) return null;
      return coordinate > 0 ? ["a", "s", "q"][axis] : ["d", "w", "r"][axis];
    }).filter(Boolean);
    for (const key of keys) await page.keyboard.down(key);
    await delay(360);
    for (const key of keys) await page.keyboard.up(key);
  }
  await dock.waitFor({ timeout: 6000 });
  const distanceAtDock = await telemetry.getAttribute("data-flight-distance");
  await dock.click();
  await page.locator(worldSelector("home")).waitFor({ timeout: 30000 });
  return { cruise, turbo, brake, distanceAtDock };
}

async function discoveryPersists(page) {
  if (await page.locator("dialog[open]").count()) await closeDialog(page);
  await page.locator(pause).click();
  const scan = page.getByRole("button", { name: /scan/i, includeHidden: true });
  const observatory = page.getByRole("button", { name: "Observatory", exact: true, includeHidden: true });
  if (await observatory.count()) {
    if (!await observatory.isVisible()) await observatory.locator("xpath=ancestor::details/summary").click();
    await observatory.click();
    await page.locator(worldSelector("system")).waitFor({ timeout: 30000 });
    await page.locator('[data-map-body="moon"][data-visible="true"]').click();
    await page.locator(worldSelector("moon")).waitFor({ timeout: 30000 });
  } else {
    if (!await scan.isVisible()) await scan.locator("xpath=ancestor::details/summary").click();
    await scan.click();
    await page.locator('[data-beacon="ufo"][data-visible="true"]').click({ timeout: 20000 });
  }
  const key = "bernecki-world-expedition-v1";
  await page.waitForFunction(key => localStorage.getItem(key), key);
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  assert.ok(saved.moon || saved.finds.includes("ufo"), "Discovery was not saved");
  await ready(page);
  const loaded = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  assert.deepEqual(loaded, saved);
  await page.locator(pause).click();
  assert.ok(await page.locator("#world-menu").getByText("Discovery journal", { exact: true }).count(), "Discovery log missing after reload");
  await closeDialog(page);
  return saved;
}

async function routeRegression(page) {
  for (const [path, classic, other] of [
    ["/world", "/", "English"],
    ["/en/world", "/en", "Polski"],
    ["/uk/world", "/uk", "English"],
  ]) {
    await ready(page, path + "#project-starcars");
    await page.getByTestId("world-place").getByRole("heading", { name: "StarCars Import", exact: true }).waitFor();
    await page.locator(pause).click();
    const menu = page.locator("#world-menu[open]");
    await menu.waitFor();
    const link = menu.getByRole("link", { name: other });
    assert.match(await link.getAttribute("href"), /#project-starcars$/);
    const classicLink = menu.locator(`a[href="${classic}"]`).first();
    assert.ok(await classicLink.isVisible(), `Missing classic link on ${path}`);
    const classicResponse = await page.request.get(origin + classic);
    assert.ok(classicResponse.ok(), `Classic route ${classic} inaccessible`);
    await menu.getByRole("button", { name: /^(Close|Zamknij|Закрити)$/i }).click();
  }
}

async function captureFlight() {
  const context = await contextFor({ viewport: { width: 1140, height: 680 }, deviceScaleFactor: 1 }, {
    recordVideo: { dir: join(out, "recording"), size: { width: 856, height: 510 } },
  });
  const page = await context.newPage();
  try {
    await ready(page);
    await drag(page, 100, 85, 10);
    await delay(500);
    await travel(page, "starcars");
    await delay(300);
    await (await button(page, "world-surface", "Explore surface")).click();
    await page.locator(`${game}[data-driving="true"]`).waitFor();
    await page.keyboard.down("w");
    await delay(1100);
    await page.keyboard.up("w");
    await page.keyboard.press("Escape");
    await (await button(page, "world-space-flight", "Space flight")).click();
    await page.locator(`${worldSelector("system")}[data-driving="true"]`).waitFor({ timeout: 30000 });
    await page.keyboard.down("a");
    await page.keyboard.down("Space");
    await delay(1200);
    await page.keyboard.up("a");
    await page.keyboard.up("Space");
    await delay(600);
  } finally {
    await context.close();
    await page.video()?.saveAs(join(out, "gameplay.webm"));
  }
}

async function testDrive(page) {
  await travel(page, "starcars");
  await (await playToggle(page)).click();
  await waitForFrame(page, "cameraMode", "local");
  await delay(700);
  await setInteractionTelemetry(page, true);
  try {
    const findTerminal = async () => (await interactions(page)).actions.find(item => item.action === "driveTrack" && item.point)?.point;
    let terminal = await findTerminal();
    for (let step = 0; !terminal && step < 5; step++) {
      const frame = await page.evaluate(() => window.__worldQA.latest.at);
      await page.getByRole("button", { name: "Zoom out", exact: true }).click();
      await page.waitForFunction(at => window.__worldQA.latest?.at > at, frame);
      terminal = await findTerminal();
    }
    assert.ok(terminal, "The test-drive terminal was not visible from the wider inspection view");
    await page.mouse.click(...terminal);
    const speed = page.locator("[data-test-drive]");
    await speed.waitFor();
    await page.keyboard.down("w");
    try {
      await page.waitForFunction(() => Number(document.querySelector("[data-test-drive]")?.getAttribute("data-drive-speed")) > 5);
      await shot(page, "extended-test-drive");
    } finally {
      await page.keyboard.up("w");
    }
    await page.keyboard.press("Escape");
    await page.locator(`${game}[data-driving="false"]`).waitFor();
  } finally {
    await setInteractionTelemetry(page, false);
  }
}

async function touchFlight(page) {
  await ready(page);
  await page.getByTestId("world-space-flight").tap();
  await page.locator(`${worldSelector("system")}[data-driving="true"]`).waitFor({ timeout: 30000 });
  const farther = await page.getByTestId("world-flight-farther").boundingBox();
  assert.ok(farther, "Mobile depth control is hidden");
  const initialZ = await page.evaluate(() => window.__worldQA.latest.ship.position[2]);
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: farther.x + farther.width / 2, y: farther.y + farther.height / 2 }],
    });
    await page.waitForFunction(value => window.__worldQA.latest?.ship?.position[2] < value - 2, initialZ);
  } finally {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await cdp.detach();
  }
  await shot(page, "extended-mobile-flight");
}

async function optInAudio(page) {
  assert.equal(await page.evaluate(() => window.__qaAudio), undefined, "Sound context created on first paint");
  await page.locator(pause).click();
  const menu = page.locator("#world-menu[open]");
  await menu.getByText("Graphics & Sound", { exact: true }).click();
  const sound = menu.getByRole("checkbox", { name: "Sound", exact: true });
  await sound.check();
  await page.waitForFunction(() => window.__qaAudio?.state === "running");
  const panners = await page.evaluate(() => window.__qaPanners);
  assert.ok(panners > 0, "Sound has no spatial emitter");
  await sound.uncheck();
  await closeDialog(page);
  return { panners };
}

try {
  if (mode === "record") {
    await attempt("gameplay recording", captureFlight);
  } else if (mode === "extended") {
    const context = await contextFor({ viewport: { width: 1180, height: 740 }, deviceScaleFactor: 1 });
    await context.addInitScript(() => {
      localStorage.setItem("bernecki-world-expedition-v1", JSON.stringify({ finds: ["gold"], moon: true, signal: true }));
      if (!window.AudioContext) return;
      const Audio = window.AudioContext;
      window.__qaPanners = 0;
      window.AudioContext = class extends Audio {
        constructor(...options) {
          super(...options);
          window.__qaAudio = this;
        }
        createPanner() {
          window.__qaPanners++;
          return super.createPanner();
        }
      };
    });
    const page = await context.newPage();
    await ready(page);
    await attempt("spatial sound is opt-in and starts after a gesture", () => optInAudio(page));
    for (const body of ["moon", "garage", "signal"]) {
      await attempt(`${body}: unlocked destination and both poles`, async () => {
        await travel(page, body);
        await shot(page, `extended-${body}`);
        return verifyPoles(page, body);
      });
    }
    await attempt("StarCars interactive test drive", () => testDrive(page));
    await context.close();
    const mobile = await contextFor(devices["iPhone 13"]);
    await attempt("iPhone emulation: touch flight depth control", async () => touchFlight(await mobile.newPage()));
    await mobile.close();
  } else {
    const desktop = await contextFor({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await desktop.newPage();
    await attempt("desktop WebGL 2 startup", async () => {
      const data = await ready(page);
      await shot(page, `${mode}-desktop-home`);
      return data;
    });
    if (await page.locator(`${game}[data-render="ready"]`).count()) {
      results.memory.initialHome = await memorySample(page);
      await attempt("home mouse pitch through both poles and yaw", () => verifyPoles(page, "home"));
      await attempt("keyboard orbit, roll and wheel zoom", async () => {
        const before = await latestView(page);
        await page.locator(stage).focus();
        await page.keyboard.press("ArrowRight");
        await page.waitForFunction(before => {
          const view = window.__worldQA.latest?.view;
          return view && Math.hypot(view[2] - before[2], view[6] - before[6], view[10] - before[10]) > .05;
        }, before, { timeout: 9000 });
        const turned = await latestView(page);
        assert.ok(angle(backwards(before), backwards(turned)) > .05, "ArrowRight did not turn camera");
        await page.keyboard.press("z");
        await page.waitForFunction(before => {
          const view = window.__worldQA.latest?.view;
          return view && Math.hypot(view[1] - before[1], view[5] - before[5], view[9] - before[9]) > .08;
        }, turned);
        const rolled = await latestView(page);
        assert.ok(angle(backwards(turned), backwards(rolled)) < .01, "Camera roll changed its target axis");
        const area = await region(page);
        await page.mouse.move(area.x, area.y);
        const beforeWheel = await page.evaluate(() => window.__worldQA.latest.at);
        await page.mouse.wheel(0, -112);
        await page.waitForFunction(at => window.__worldQA.latest.at > at, beforeWheel);
        const zoom = cameraDistance(await latestView(page)) / cameraDistance(turned);
        assert.ok(zoom < .94, `Wheel did not zoom: ratio ${zoom}`);
        return { zoom: +zoom.toFixed(2) };
      });
      results.performance.homeOrbit = await performanceSample(page);
      if (mode === "full") {
        await attempt("pause, focus restoration and photo mode", () => checkOverlay(page));
        await attempt("surface controls and physical prop", () => surfaceInteractions(page));
        await attempt("manual target, turbo, brake and orbit entry", () => manualFlight(page));
        await attempt("atlas and intentional destination selection", async () => {
          const atlas = page.getByTestId("world-open-atlas");
          await atlas.click();
          await shot(page, `${mode}-atlas`);
          await page.getByTestId("atlas-starcars").click();
          assert.ok(await page.locator(worldSelector("home")).count(), "Selecting a destination started travel automatically");
          await page.getByTestId("world-fast-travel").click();
          await page.locator(worldSelector("starcars")).waitFor({ timeout: 30000 });
        });
        if (await page.locator(worldSelector("starcars")).count()) {
          results.performance.starcarsOrbit = await performanceSample(page);
          await attempt("StarCars project and hash", () => showProject(page, "starcars"));
          await attempt("first round-trip memory sample", async () => {
            await travel(page, "home");
            results.memory.firstReturn = await memorySample(page);
          });
        }
        for (const body of ["starcars", "reenergy", "b-crm", "ai", "motomizer", "beatmarket", "isto-kebab", "jalapeno", "cardevo"]) {
          await attempt(`${body}: arrival, vertical revolution and horizontal orbit`, async () => {
            if (!await page.locator(worldSelector(body)).count()) await travel(page, body);
            await shot(page, `${mode}-planet-${body}`);
            return verifyPoles(page, body);
          });
        }
        await attempt("Cardevo pass, two stamps, both Wallet demos and reward", () => cardevoWallet(page));
        await attempt("Cardevo project card", () => showProject(page, "cardevo"));
        await attempt("return to home after world switching", () => travel(page, "home"));
        results.memory.returnHome = await memorySample(page);
        await attempt("repeated travel reuses the warmed GPU resources", async () => {
          for (const body of ["starcars", "home", "starcars", "home"]) await travel(page, body);
          const warmed = results.memory.returnHome.gpu.three;
          const after = results.memory.repeatedReturn = await memorySample(page);
          assert.equal(after.documents, results.memory.returnHome.documents);
          assert.ok(after.gpu.three.geometries <= warmed.geometries + 24, "Geometries increased across repeated round trips");
          assert.ok(after.gpu.three.textures <= warmed.textures + 2, "Textures increased across repeated round trips");
          return { before: warmed, after: after.gpu.three };
        });
        await attempt("secret discovery persists after reload", () => discoveryPersists(page));
        await attempt("PL, EN and UK project hash and classic links", () => routeRegression(page));
      }
    }
    await desktop.close();

    const devicesToTest = [["iphone", devices["iPhone 13"]]];
    if (mode === "full") {
      devicesToTest.push(["android", devices["Pixel 7"]], ["tablet", devices["iPad Mini"]]);
    }
    for (const [name, profile] of devicesToTest) {
      const context = await contextFor(profile);
      const mobilePage = await context.newPage();
      await attempt(`${name}: emulated WebGL, touch drag and real two-point pinch`, async () => {
        const data = await ready(mobilePage);
        await shot(mobilePage, `${mode}-${name}-home`);
        const dimensions = await viewportFits(mobilePage);
        assert.ok(dimensions.documentWidth <= dimensions.width, "Horizontal viewport overflow");
        return { ...data, dimensions, ...(await touchGestures(mobilePage)) };
      });
      if (mode === "full" && name === "iphone" && await mobilePage.getByTestId("world-open-atlas").count()) {
        await attempt("iPhone emulation: atlas fits and closes", async () => {
          await mobilePage.getByTestId("world-open-atlas").tap();
          await shot(mobilePage, `${mode}-iphone-atlas`);
          await closeDialog(mobilePage);
        });
        results.performance.iphoneOrbit = await performanceSample(mobilePage);
      }
      await context.close();
    }

    if (mode === "full") {
      const staticContext = await contextFor({});
      await staticContext.addInitScript(() => {
        const getContext = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
          return kind.startsWith("webgl") ? null : getContext.call(this, kind, ...options);
        };
      });
      const staticPage = await staticContext.newPage();
      await attempt("WebGL-disabled static fallback preserves project access", async () => {
        await staticPage.goto(origin + "/en/world#project-starcars", { waitUntil: "domcontentloaded" });
        await staticPage.locator(`${game}[data-render="static"]`).waitFor({ timeout: 20000 });
        const title = await staticPage.getByTestId("world-place").locator("h2").innerText();
        assert.equal(title, "StarCars Import");
        await shot(staticPage, `${mode}-static`);
      });
      await staticContext.close();
    }
  }
} finally {
  await browser.close();
  await writeFile(join(out, `${mode}.json`), JSON.stringify(results, null, 2) + "\n");
}
if (results.checks.some(check => !check.pass) || results.errors.length) process.exitCode = 1;
