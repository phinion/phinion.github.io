// What the light is doing at any hour of the loop. Colours are authored as they
// should appear on screen and blended in linear light.

export type Vec3 = [number, number, number];

type Track = [hour: number, hex: string, gain?: number][];

const zenith: Track = [
  [0, '060b20'], [4.2, '081029'], [5.2, '1c2858'], [6, '40599a'], [7.3, '4a82c6'], [9, '2f74c8'],
  [12.5, '2069c2'], [15.5, '2d6dbd'], [17, '3f68a8'], [18, '34437f'], [18.7, '222d66'], [19.6, '11265e'],
  [20.8, '091539'], [22, '060b20'],
];
const mid: Track = [
  [0, '0c1836'], [4.2, '14224a'], [5.2, '54508c'], [6, 'a294c2'], [7.3, '9fbfe4'], [9, '72ade5'],
  [12.5, '5da2e4'], [15.5, '79acdd'], [17, 'b3adb8'], [18, 'a8658c'], [18.7, '67498a'], [19.6, '264d93'],
  [20.8, '122a60'], [22, '0c1836'],
];
const horizon: Track = [
  [0, '1b2b4e'], [4.2, '313f6a'], [5.2, 'cf8e9c'], [6, 'ffc4ac'], [7.3, 'fde4cb'], [9, 'dbe6f6'],
  [12.5, 'cfe0f6'], [15.5, 'e8e4e0'], [17, 'fdd194'], [18, 'ff8f50'], [18.7, 'e26c72'], [19.3, 'a98fb8'], [19.8, '6f8cc6'],
  [20.8, '2e4a80'], [22, '1b2b4e'],
];
const glow: Track = [
  [0, '000000'], [4.2, '1c1c40'], [5.2, 'd87272'], [6, 'ff9c78'], [7.3, 'ffd3a0'], [9, 'fff1d8'],
  [12.5, 'ffffff'], [15.5, 'fff0d0'], [17, 'ffb964'], [18, 'ff7030'], [18.7, 'dc4c40'], [19.3, 'a8607c'], [19.8, '5a5c96'],
  [20.8, '101c40'], [22, '000000'],
];
// Direct light on the clouds. Black at 4.7 and 19.7, where sun and moon swap.
const light: Track = [
  [0, '8ea9dc', 0.3], [3.9, '8ea9dc', 0.24], [4.7, '000000'], [5.3, 'f07a86', 0.42], [6, 'ffa088', 1.05],
  [7.3, 'ffd7b0', 1.25], [9, 'fff3e2', 1.3], [12.5, 'fffaf2', 1.35], [15.5, 'fff0d4', 1.3],
  [17, 'ffc680', 1.35], [18, 'ff7c40', 1.25], [18.7, 'f0505a', 0.6], [19.2, '9a82d0', 0.42], [19.7, '000000'], [20.5, '8ea9dc', 0.24],
];
const ambient: Track = [
  [0, '1a2747'], [4.2, '222d52'], [5.2, '58548a'], [6, '8f8bb6'], [7.3, 'a3b4d6'], [9, 'a4bfe2'],
  [12.5, 'a2c0e6'], [15.5, 'a6b9d6'], [17, '9698b6'], [18, '75638f'], [18.7, '4c467a'], [19.6, '2c4984'],
  [20.8, '1d305c'], [22, '1a2747'],
];
const cover: [number, number][] = [
  [0, 0.47], [5.5, 0.64], [9, 0.7], [13, 0.76], [17.5, 0.7], [19.6, 0.54], [21.5, 0.47],
];

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function parse(track: Track): [number, Vec3][] {
  return track.map(([hour, hex, gain = 1]) => [
    hour,
    [0, 2, 4].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255) * gain) as Vec3,
  ]);
}

/** Reads a looping track, easing through its keys without a visible corner. */
function read(keys: [number, number[]][], hour: number): number[] {
  const n = keys.length;
  let i = n - 1;
  while (i > 0 && keys[i][0] > hour) i--;
  const at = (k: number) => {
    const wrap = Math.floor(k / n);
    const [h, v] = keys[k - wrap * n];
    return { h: h + wrap * 24, v };
  };
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const span = c.h - b.h;
  const t = (hour - b.h) / span;
  return b.v.map((from, j) => {
    const to = c.v[j];
    // A key that is a peak or trough gets a flat tangent, so nothing overshoots.
    const slope = (p: typeof a, q: typeof a, r: typeof a) => {
      const s0 = (q.v[j] - p.v[j]) / (q.h - p.h);
      const s1 = (r.v[j] - q.v[j]) / (r.h - q.h);
      return s0 * s1 <= 0 ? 0 : (2 * s0 * s1) / (s0 + s1);
    };
    const m0 = slope(a, b, c) * span;
    const m1 = slope(b, c, d) * span;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * from + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * to + (t3 - t2) * m1;
  });
}

const tracks = {
  zenith: parse(zenith), mid: parse(mid), horizon: parse(horizon),
  glow: parse(glow), light: parse(light), ambient: parse(ambient),
};
const coverKeys = cover.map(([h, v]) => [h, [v]] as [number, number[]]);

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** `aspect` is the screen's; narrow ones draw the sun and moon in to stay in view. */
export function lightAt(hour: number, aspect: number) {
  const spread = Math.min(1, aspect * 0.68);
  // The sun rises ahead to the left, passes overhead and slightly behind, and
  // sets ahead to the right. It lingers near the horizon.
  const arc = ((hour - 6) / 12) * Math.PI;
  const s = Math.sin(arc);
  const sun = normalize([-0.55 * spread * Math.cos(arc), s * (0.3 + 0.7 * Math.abs(s)), 0.83 - 1.1 * Math.max(s, 0)]);

  const night = ((((hour - 19.7) % 24) + 24) % 24) / 9;
  const moonArc = Math.PI * Math.min(night, 1);
  const moon = normalize([(-0.62 * Math.cos(moonArc) + 0.12) * spread, 0.36 * Math.sin(moonArc) - 0.05, 0.92]);

  const isNight = night < 1;
  const colour = (k: keyof typeof tracks) => read(tracks[k], hour) as Vec3;
  const sunlight = colour('light');
  const sinceNoon = hour < 12 ? hour + 12 : hour - 12; // 0 at noon, 12 at midnight

  return {
    zenith: colour('zenith'), mid: colour('mid'), horizon: colour('horizon'),
    glow: colour('glow'), ambient: colour('ambient'), light: sunlight,
    cover: read(coverKeys, hour)[0],
    sun, moon,
    lightDir: isNight ? moon : normalize([sun[0], Math.max(sun[1], -0.06), sun[2]]),
    disc: (isNight ? [0, 0, 0] : sunlight.map((v) => v * ramp(-0.06, 0.0, sun[1]))) as Vec3,
    moonlight: isNight ? ramp(0, 0.12, night) * ramp(1, 0.88, night) : 0,
    stars: ramp(7.4, 9.4, sinceNoon) * ramp(17.6, 16.0, sinceNoon),
    // The stars wheel slowly, and return to the start while daylight hides them.
    turn: (sinceNoon / 24 - 0.5) * 0.7,
  };
}

const names: [number, string][] = [
  [4.6, 'Dawn'], [7.6, 'Daylight'], [16.6, 'Sunset'], [19.2, 'Blue hour'], [20.6, 'Night'],
];
export const nameAt = (hour: number) => names.findLast(([from]) => hour >= from)?.[1] ?? 'Night';

/** The sky's colour through the day, for the slider's track. */
export function dayGradient() {
  const stops = Array.from({ length: 33 }, (_, i) => {
    const hour = (i / 32) * 24;
    const a = read(tracks.mid, hour % 24);
    const b = read(tracks.horizon, hour % 24);
    const rgb = a.map((v, j) => Math.round(255 * Math.min(1, (v * 0.5 + b[j] * 0.5) ** (1 / 2.2))));
    return `rgb(${rgb})`;
  });
  return `linear-gradient(90deg, ${stops})`;
}
