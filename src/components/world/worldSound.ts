import { Vector3, type Camera } from "three";
import type { Body } from "./discoveries";

type Sound = "horn" | "find" | "warp" | "rumble" | "ufo" | "launch";
const specs: Record<Sound, [OscillatorType, number, number, number]> = {
  horn: ["triangle", 222, 195, .27], find: ["sine", 523, 784, .35],
  warp: ["triangle", 135, 765, .85], rumble: ["sawtooth", 54, 28, 1.6],
  ufo: ["sine", 610, 190, .74], launch: ["sawtooth", 62, 160, .95],
};

type Atmosphere = { pitch: number; air: number; filter: number };
const atmospheres: Record<Body, Atmosphere> = {
  home: { pitch: 98, air: .039, filter: 420 },
  starcars: { pitch: 61, air: .028, filter: 260 },
  reenergy: { pitch: 123, air: .054, filter: 610 },
  "b-crm": { pitch: 110, air: .012, filter: 760 },
  ai: { pitch: 155, air: .026, filter: 920 },
  beatmarket: { pitch: 49, air: .011, filter: 275 },
  motomizer: { pitch: 48, air: .035, filter: 250 },
  "isto-kebab": { pitch: 141, air: .023, filter: 470 },
  jalapeno: { pitch: 132, air: .034, filter: 480 },
  cardevo: { pitch: 165, air: .013, filter: 540 },
  moon: { pitch: 70, air: .004, filter: 200 },
  signal: { pitch: 57, air: .047, filter: 185 },
  garage: { pitch: 65, air: .019, filter: 320 },
};

function makePanner(context: AudioContext) {
  const panner = context.createPanner();
  panner.panningModel = "HRTF";
  panner.distanceModel = "inverse";
  panner.refDistance = 12;
  panner.rolloffFactor = .8;
  panner.maxDistance = 160;
  return panner;
}

function place(panner: PannerNode, point: Vector3, time: number) {
  panner.positionX.setTargetAtTime(point.x, time, .033);
  panner.positionY.setTargetAtTime(point.y, time, .033);
  panner.positionZ.setTargetAtTime(point.z, time, .033);
}

export function createWorldSound() {
  let context: AudioContext | undefined;
  let mix: ReturnType<typeof createMix> | undefined;
  let enabled = false;
  let paused = false;
  let body: Body | null = "home";
  let style = 0;
  let nextBeat = 0;
  let counter = 0;
  let nextImpact = 0;
  const forward = new Vector3();
  const up = new Vector3();

  function createMix(ctx: AudioContext) {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const drone = ctx.createOscillator();
    drone.type = "sine";
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0;
    drone.connect(droneGain).connect(master);
    drone.start();

    const sampleCount = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let previous = 0;
    for (let index = 0; index < samples.length; index++) {
      previous = previous * .97 + (Math.random() * 2 - 1) * .03;
      samples[index] = previous * 3.2;
    }
    const air = ctx.createBufferSource();
    air.buffer = buffer;
    air.loop = true;
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = "lowpass";
    const airGain = ctx.createGain();
    airGain.gain.value = 0;
    air.connect(airFilter).connect(airGain).connect(master);
    air.start();

    const engine = ctx.createOscillator();
    engine.type = "triangle";
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 180;
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    const enginePosition = makePanner(ctx);
    engine.connect(engineFilter).connect(engineGain).connect(enginePosition).connect(master);
    engine.start();
    return { master, drone, droneGain, airFilter, airGain, engine, engineGain, enginePosition };
  }

  function updateVolume() {
    if (!context || !mix) return;
    mix.master.gain.setTargetAtTime(enabled && !paused ? .34 : 0, context.currentTime, .075);
  }

  function setEnabled(next: boolean) {
    enabled = next;
    if (next && window.AudioContext) {
      try {
        context ??= new AudioContext();
        mix ??= createMix(context);
        void context.resume().catch(() => {});
      } catch {
        enabled = false;
      }
    }
    updateVolume();
  }

  function note(shape: OscillatorType, first: number, last: number, duration: number, volume: number, point?: Vector3) {
    if (!enabled || paused || !context || !mix || context.state !== "running") return;
    const time = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const panner = point ? makePanner(context) : undefined;
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(first, time);
    oscillator.frequency.exponentialRampToValueAtTime(last, time + duration * .9);
    gain.gain.setValueAtTime(.001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + .02);
    gain.gain.exponentialRampToValueAtTime(.001, time + duration);
    oscillator.connect(gain);
    if (panner && point) {
      panner.positionX.value = point.x;
      panner.positionY.value = point.y;
      panner.positionZ.value = point.z;
      gain.connect(panner).connect(mix.master);
    } else {
      gain.connect(mix.master);
    }
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      panner?.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration);
  }

  function tick(worldTime: number) {
    if (!enabled || paused || !context || !mix) return;
    const time = context.currentTime;
    const { pitch, air, filter } = body ? atmospheres[body] : { pitch: 43, air: .008, filter: 180 };
    const swell = Math.sin(worldTime * .7);
    mix.drone.frequency.setTargetAtTime(pitch + swell * 2.4, time, .22);
    mix.droneGain.gain.setTargetAtTime(.017 + swell * .005, time, .24);
    mix.airFilter.frequency.setTargetAtTime(filter + swell * 70, time, .33);
    mix.airGain.gain.setTargetAtTime(air * (1 + swell * .28), time, .24);
    if (body !== "beatmarket" || time < nextBeat) return;
    counter++;
    nextBeat = time + [.365, .31, .43][style];
    const melody = [98, 117, 147, 130][(counter + style) % 4];
    note(counter % 2 ? "sine" : "triangle", counter % 2 ? 102 : melody, counter % 2 ? 36 : melody * .995, .22, .16);
  }

  function spatial(camera: Camera, source?: Vector3, thrust = 0) {
    if (!enabled || paused || !context || !mix || context.state !== "running") return;
    const listener = context.listener;
    const time = context.currentTime;
    const eye = camera.position;
    forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    listener.positionX.setTargetAtTime(eye.x, time, .025);
    listener.positionY.setTargetAtTime(eye.y, time, .025);
    listener.positionZ.setTargetAtTime(eye.z, time, .025);
    listener.forwardX.setTargetAtTime(forward.x, time, .025);
    listener.forwardY.setTargetAtTime(forward.y, time, .025);
    listener.forwardZ.setTargetAtTime(forward.z, time, .025);
    listener.upX.setTargetAtTime(up.x, time, .025);
    listener.upY.setTargetAtTime(up.y, time, .025);
    listener.upZ.setTargetAtTime(up.z, time, .025);
    if (source) place(mix.enginePosition, source, time);
    const power = Math.max(0, Math.min(1, thrust));
    mix.engine.frequency.setTargetAtTime(45 + power * 93, time, .10);
    mix.engineGain.gain.setTargetAtTime(source ? .065 + power * .19 : 0, time, .13);
  }

  return {
    setEnabled, tick, spatial,
    setPaused(value: boolean) { paused = value; updateVolume(); },
    setScene(destination: Body | null) { body = destination; nextBeat = 0; counter = 0; },
    beat(value: number) { style = Math.max(0, Math.min(2, Math.floor(value))); },
    play(sound: Sound, point?: Vector3) { note(...specs[sound], sound === "rumble" ? .09 : .25, point); },
    impact(strength: number, point: Vector3) {
      if (!context || strength < .08 || context.currentTime < nextImpact) return;
      nextImpact = context.currentTime + .055;
      note("triangle", 145 + strength * 65, 46, .16, Math.min(.4, .11 + strength * .17), point);
    },
    dispose() { if (context) void context.close().catch(() => {}); },
  };
}
