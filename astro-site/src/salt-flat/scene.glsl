// The finished picture: sky, sun, moon and stars behind the clouds, then the
// same sky again for everything below the horizon.
uniform sampler3D uNoise;
uniform sampler2D uClouds;
uniform vec3 uMoonDir, uLight, uSunDisc;
uniform vec2 uSize;
uniform float uStars, uMoon, uTurn, uSeconds, uTravel;
uniform vec4 uRipples[12]; // where on the ground, age in seconds, size
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 71.7)); }

vec3 starLayer(vec3 d, float grid, float chance, float pixel, float gain) {
  vec3 a = abs(d);
  vec2 uv; float face;
  if (a.z >= a.x && a.z >= a.y) { uv = d.xy / a.z; face = d.z > 0.0 ? 1.0 : 2.0; }
  else if (a.x >= a.y) { uv = d.yz / a.x; face = d.x > 0.0 ? 3.0 : 4.0; }
  else { uv = d.xz / a.y; face = d.y > 0.0 ? 5.0 : 6.0; }
  uv *= grid;
  vec2 cell = floor(uv), id = cell + face * 311.0;
  float pick = hash(id);
  if (pick > chance) return vec3(0.0);
  vec2 at = 0.2 + 0.6 * hash2(id + 9.1);
  float size = hash(id + 4.4);
  float r = length(fract(uv) - at) / (grid * pixel);
  float bright = gain * mix(0.1, 1.0, pow(size, 9.0));
  bright *= 1.0 + 0.16 * sin(uSeconds * (0.5 + size) + pick * 900.0);
  vec3 tint = mix(vec3(1.0, 0.83, 0.66), vec3(0.7, 0.83, 1.0), hash(id + 2.2));
  return tint * bright * exp(-r * r * mix(1.5, 0.65, pow(size, 7.0)));
}

vec3 nightSky(vec3 d, float pixel) {
  float c = cos(uTurn), s = sin(uTurn);
  d.xy = mat2(c, s, -s, c) * d.xy;
  vec3 col = starLayer(d, 34.0, 0.4, pixel, 1.7) + starLayer(d, 100.0, 0.3, pixel, 0.42);
  // The Milky Way, leaning across the frame.
  float off = dot(d, normalize(vec3(0.74, -0.56, 0.12)));
  float n = textureLod(uNoise, d * 0.42, 0.0).a;
  float m = textureLod(uNoise, d * 1.1 + 0.3, 0.0).a;
  float band = exp(-pow((off + (n - 0.5) * 0.12) * 5.2, 2.0));
  float dust = smoothstep(0.35, 0.68, m * 0.55 + n * 0.45 + abs(off) * 0.9);
  col += band * (0.25 + 0.75 * dust) * vec3(0.075, 0.09, 0.15);
  col += band * dust * starLayer(d, 210.0, 0.45, pixel, 0.3);
  return col;
}

vec3 moonDisc(vec3 d, float pixel) {
  const float R = 0.0165;
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir)), y = cross(uMoonDir, x);
  vec2 p = vec2(dot(d, x), dot(d, y)) / R;
  float r = length(p);
  float disc = smoothstep(1.0 + pixel / R, 1.0 - pixel / R, r) * step(0.0, dot(d, uMoonDir));
  float seas = textureLod(uNoise, vec3(p * 0.13 + 0.4, 0.6), 0.0).a;
  vec3 col = disc * vec3(1.0, 0.97, 0.9) * mix(0.55, 1.05, smoothstep(0.36, 0.6, seas));
  float near = max(dot(d, uMoonDir), 0.0);
  return col + vec3(0.42, 0.55, 0.85) * (pow(near, 900.0) * 0.16 + pow(near, 60.0) * 0.06);
}

vec3 sky(vec2 at, float pixel, float mirror) {
  vec3 d = viewDir(at.x, at.y);
  vec3 c = clearSky(d);
  float thin = smoothstep(0.0, 0.16, d.y);
  if (uStars > 0.001) c += nightSky(d, pixel) * uStars * thin;
  if (uMoon > 0.001) c += moonDisc(d, pixel) * uMoon;
  float away = length(d - uSunDir);
  c += uSunDisc * (smoothstep(0.0215 + pixel, 0.0215 - pixel, away) * vec3(6.0, 9.0, 12.0) + exp(-away * 30.0) * 0.5);
  vec4 cloud = texture(uClouds, vec2(at.x, min(at.y / SKY, 0.999)));
  c = c * cloud.a + cloud.rgb;

  // Light smeared toward the viewer by ripples too fine to see.
  if (mirror > 0.0) {
    vec3 l = uMoon > 0.001 ? uMoonDir : uSunDir;
    vec2 gap = vec2(d.x / d.z - l.x / l.z, (d.y - l.y) * 0.2);
    float path = exp(-dot(gap, gap) * 500.0) * smoothstep(-0.03, 0.05, l.y) * smoothstep(0.75, 0.3, l.y);
    c += uLight * path * 0.26 * mirror * (0.3 + 0.7 * cloud.a);
  }
  return c;
}

// Distance to the nearest edge between salt polygons.
float crust(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++)
  for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y);
    float r = length(o + 0.12 + 0.76 * hash2(i + o + 50.0) - f);
    if (r < a) { b = a; a = r; } else b = min(b, r);
  }
  return b - a;
}

// Reads coarser noise as the ground recedes, so far waves melt into a mirror.
// `foot` is metres per pixel; waves here average about a tenth of a tile per metre.
float wave(vec2 p, float layer, float foot) {
  return textureLod(uNoise, vec3(p, layer), log2(max(foot * 13.0, 1.0))).a - 0.5;
}

vec3 display(vec3 c) {
  // Colours below the knee stay as authored; anything brighter rolls off.
  // Mostly by brightness, so warm horizons keep their hue on the way to white.
  float peak = max(c.r, max(c.g, c.b));
  float soft = peak > 0.62 ? 0.62 + 0.38 * (1.0 - exp((0.62 - peak) / 0.38)) : peak;
  vec3 each = min(c, 0.62) + 0.38 * (1.0 - exp(-max(c - 0.62, 0.0) / 0.38));
  c = mix(c * soft / max(peak, 1e-4), each, mix(0.35, 1.0, smoothstep(1.2, 3.5, peak)));
  return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  float y = vUv.y - uGround;
  float pixel = LENS / uSize.y;
  vec3 c;
  if (y >= 0.0) {
    c = sky(vec2(vUv.x, y), pixel, 0.0);
  } else {
    float down = -y * LENS;
    float reachM = 1.6 / max(down, 1e-4);
    vec2 ground = vec2((vUv.x - 0.5) * uAspect * LENS, 1.0) * reachM;
    // Moving water: a slow current that folds the finer waves as it carries
    // them, stirred up in patches where gusts cross the flat.
    float close = smoothstep(0.0, 0.2, down);
    float foot = pixel * reachM * reachM / 1.6; // metres of ground per pixel
    vec2 flow = ground + vec2(uSeconds * 0.5, uSeconds * 0.9 + uTravel);
    float t = uSeconds * 0.034;
    vec2 fold = vec2(wave(flow * 0.012, t * 0.5, foot), wave(flow * 0.012 + 0.37, 0.5 + t * 0.5, foot));
    vec2 w = flow * 0.034 + fold * 0.55;
    float gust = smoothstep(0.38, 0.62, wave(flow * 0.007 + vec2(t * 0.5, 0.0), 0.15, foot) + 0.5);
    vec2 bend = vec2(wave(w, t, foot), wave(w * 1.3 + 0.4, 0.4 + t, foot));
    bend += 0.55 * vec2(wave(w * 2.9 - t * 1.6, t * 1.4, foot), wave(w * 3.3 + t, 0.7 - t * 1.4, foot));
    bend += 0.3 * gust * vec2(wave(w * 8.1 + t * 3.0, t * 2.0, foot), wave(w * 8.7 - t * 3.0, 0.2 + t * 2.0, foot));
    bend *= vec2(0.045, 0.13) * close * (0.5 + 0.8 * gust);
    float crest = bend.y * 2.2; // slopes tipped toward the horizon catch its light
    for (int i = 0; i < 12; i++) {
      vec4 drop = uRipples[i];
      if (drop.w <= 0.0) continue;
      vec2 out_ = (ground - drop.xy) / drop.w;
      float r = length(out_), front = r - drop.z * 0.5;
      float ring = sin(front * 26.0) * exp(-front * front * 26.0) * exp(-drop.z * 1.25);
      ring *= smoothstep(0.0, 0.1, down);
      bend += out_ / max(r, 0.05) * ring * vec2(0.03, 0.07);
      crest += ring * 0.42;
    }
    vec2 at = vec2(vUv.x + bend.x / uAspect, abs(-y + bend.y));
    c = sky(at, pixel, 1.0);
    c = max(c + crest * (uHorizon * 0.55 + uLight * 0.12 + c * 0.35), c * 0.45);

    // Looking more steeply into the film, a little of the salt shows through.
    float steep = smoothstep(0.02, 0.46, down);
    vec3 salt = (uAmbient * 0.55 + uLight * 0.22 + uHorizon * 0.12);
    float near = 1.0 - smoothstep(5.0, 17.0, reachM);
    float ridge = near > 0.0 ? 1.0 - smoothstep(0.0, 0.05 + reachM * 0.006, crust(ground * 0.62)) : 0.0;
    c = mix(c * mix(vec3(1.0), vec3(0.86, 0.89, 0.93), steep), salt, steep * 0.10 + ridge * near * 0.055);
  }
  // The faintest seam where the two skies meet.
  c *= 1.0 - 0.035 * exp(-abs(y) * uSize.y * 0.45);

  c = display(c);
  c += (hash(gl_FragCoord.xy + fract(uSeconds) * 61.0) + hash(gl_FragCoord.xy + 17.0) - 1.0) / 255.0;
  outColor = vec4(c, 1.0);
}
