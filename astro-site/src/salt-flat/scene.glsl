// The finished picture: sky, sun, moon and stars behind the clouds, then the
// same sky again for everything below the horizon.
uniform sampler3D uNoise;
uniform sampler2D uClouds;
uniform vec3 uMoonDir, uLight, uSunDisc;
uniform vec2 uSize;
uniform float uStars, uMoon, uTurn, uSeconds;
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
  vec4 cloud = texture(uClouds, vec2(at.x, at.y / (1.0 - GROUND)));
  c = c * cloud.a + cloud.rgb;

  // Light smeared toward the viewer by ripples too fine to see.
  if (mirror > 0.0) {
    vec3 l = uMoon > 0.001 ? uMoonDir : uSunDir;
    vec2 gap = vec2(d.x / d.z - l.x / l.z, (d.y - l.y) * 0.2);
    float path = exp(-dot(gap, gap) * 500.0) * smoothstep(-0.03, 0.05, l.y) * smoothstep(0.75, 0.3, l.y);
    c += uLight * path * 0.10 * mirror * (0.3 + 0.7 * cloud.a);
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

float wave(vec2 p, float layer) {
  return textureLod(uNoise, vec3(p, layer), 0.0).a - 0.5;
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
  float y = vUv.y - GROUND;
  float pixel = LENS / uSize.y;
  vec3 c;
  if (y >= 0.0) {
    c = sky(vec2(vUv.x, y), pixel, 0.0);
  } else {
    float down = -y * LENS;
    float reachM = 1.6 / max(down, 1e-4);
    vec2 ground = vec2((vUv.x - 0.5) * uAspect * LENS, 1.0) * reachM;
    // A breath of wind: long, slow undulations, calmest toward the horizon.
    float close = smoothstep(0.0, 0.22, down);
    vec2 w = ground * 0.035;
    float t = uSeconds * 0.0035;
    float breeze = smoothstep(0.4, 0.65, textureLod(uNoise, vec3(ground * 0.006 + t * 0.4, 0.15), 0.0).a);
    vec2 bend = vec2(wave(w + vec2(t, t * 0.6), t), wave(w * 1.7 - vec2(t * 0.8, t), 0.4 + t));
    bend *= vec2(0.006, 0.016) * close * (0.35 + 0.65 * breeze);
    vec2 at = vec2(vUv.x + bend.x / uAspect, abs(-y + bend.y));
    c = sky(at, pixel, 1.0);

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
