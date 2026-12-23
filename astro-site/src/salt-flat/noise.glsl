#version 300 es
// Fills one slice of a tiling 3D noise volume, which every cloud is cut from.
// r: billowy base shape, g/b/a: progressively finer cellular noise.
precision highp float;
uniform float uSlice;
in vec2 vUv;
out vec4 outColor;

vec3 hash3(vec3 p) {
  uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
  q = (q.x ^ q.y ^ q.z) * uvec3(1597334673u, 3812015801u, 2798796415u);
  return vec3(q) / float(0xffffffffu);
}

float gradientNoise(vec3 p, float freq) {
  p *= freq;
  vec3 i = floor(p), f = fract(p);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n[8];
  for (int k = 0; k < 8; k++) {
    vec3 o = vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1);
    n[k] = dot(hash3(mod(i + o, freq)) * 2.0 - 1.0, f - o);
  }
  return mix(
    mix(mix(n[0], n[1], u.x), mix(n[2], n[3], u.x), u.y),
    mix(mix(n[4], n[5], u.x), mix(n[6], n[7], u.x), u.y), u.z);
}

float cells(vec3 p, float freq) {
  p *= freq;
  vec3 i = floor(p), f = fract(p);
  float d = 1.0;
  for (int x = -1; x <= 1; x++)
  for (int y = -1; y <= 1; y++)
  for (int z = -1; z <= 1; z++) {
    vec3 o = vec3(x, y, z);
    vec3 r = o + hash3(mod(i + o, freq) + 37.0) - f;
    d = min(d, dot(r, r));
  }
  return 1.0 - sqrt(d);
}

void main() {
  vec3 p = vec3(vUv, uSlice);
  float g = 0.0, amp = 0.55, freq = 4.0;
  for (int i = 0; i < 5; i++) {
    g += amp * gradientNoise(p, freq);
    freq *= 2.0;
    amp *= 0.5;
  }
  g = clamp(g * 0.95 + 0.5, 0.0, 1.0);
  float c4 = cells(p, 4.0), c8 = cells(p, 8.0), c16 = cells(p, 16.0), c32 = cells(p, 32.0);
  float billow = c4 * 0.6 + c8 * 0.28 + c16 * 0.12;
  outColor = vec4(clamp(mix(g, billow, 0.5), 0.0, 1.0), c8 * 0.65 + c16 * 0.35, c16 * 0.65 + c32 * 0.35, g);
}
