// Low cumulus marched through the noise volume, with a thin high veil behind.
// Output is light already multiplied by opacity, and what still shines through.
uniform sampler3D uNoise;
uniform sampler2D uHistory;
uniform vec3 uLightDir, uLight;
uniform vec2 uSize;
uniform float uWind;     // 0..1, how far the air has blown through one tile
uniform float uCover;
uniform float uFrame;
uniform float uBlend;    // share of this frame in the running average
uniform float uSteps;
in vec2 vUv;
out vec4 outColor;

// Kilometres.
const float BASE = 1.05, TOP = 3.5, FAR = 62.0, EARTH = 6371.0;
const float TILE = 10.5;
const float DENSITY = 13.0;

float remap(float v, float a, float b) { return clamp((v - a) / (b - a), 0.0, 1.0); }

float altitude(vec3 p) { return p.y + dot(p.xz, p.xz) / (2.0 * EARTH); }

// Every offset moves a whole number of tiles (or a full circle) per turn of the
// wind, so it wraps without a seam. The climb through y is what makes them boil.
vec3 shapeSpace(vec3 p) {
  const mat2 turn = mat2(0.891, 0.454, -0.454, 0.891);
  p.xz = turn * p.xz;
  return p / TILE + vec3(-uWind, -uWind, 0.0);
}

float cloud(vec3 p, bool detailed) {
  float h = (altitude(p) - BASE) / (TOP - BASE);
  if (h <= 0.0 || h >= 1.0) return 0.0;
  vec2 orbit = 0.07 * vec2(cos(uWind * 2.0 * PI), sin(uWind * 2.0 * PI));
  vec2 region = p.xz / 38.0 + orbit;
  float weather = textureLod(uNoise, vec3(region, 0.31), 1.0).a;
  float cover = clamp(uCover + (weather - 0.5) * 1.7, 0.0, 1.0);
  float height = mix(0.22, 1.0, smoothstep(0.25, 0.85, cover));
  float profile = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(height * 0.25, height, h));
  vec3 q = shapeSpace(p);
  float shape = textureLod(uNoise, q, 0.0).r;
  float d = shape * 1.25 - (1.0 - cover * 0.72) + (profile - 1.0) * 0.42;
  if (d <= 0.0 || profile <= 0.0) return 0.0;
  d = min(d * 5.0, 1.0);
  if (detailed) {
    vec4 n = textureLod(uNoise, q * 5.0 + vec3(0.0, -uWind * 2.0, 0.0), 0.0);
    float edge = mix(1.0 - n.g, n.g, clamp(h * 5.0, 0.0, 1.0)) * 0.65 + n.b * 0.35;
    float fine = textureLod(uNoise, q * 14.0 + vec3(0.0, -uWind * 4.0, 0.0), 0.0).g;
    d = remap(d, (1.0 - edge) * 0.7 + (1.0 - fine) * 0.2, 1.0);
  }
  return d * smoothstep(0.0, 0.1, h);
}

float shade(vec3 p) {
  float tau = 0.0, step = 0.07;
  for (int i = 0; i < 5; i++) {
    p += uLightDir * step;
    tau += cloud(p, i < 1) * step;
    step *= 1.75;
  }
  return tau * DENSITY;
}

float lobe(float c, float g) {
  return (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5);
}

// Distance along the ray to a shell at height h above a curved earth.
float reach(vec3 d, float h) {
  float a = dot(d.xz, d.xz) / (2.0 * EARTH);
  return (-d.y + sqrt(d.y * d.y + 4.0 * a * h)) / max(2.0 * a, 1e-9);
}

vec4 render(vec2 uv) {
  vec3 d = viewDir(uv.x, uv.y * SKY);
  vec3 air = clearSky(d);
  float toLight = dot(d, uLightDir);
  vec3 sum = vec3(0.0);
  float through = 1.0;

  float t0 = reach(d, BASE), t1 = min(reach(d, TOP), FAR);
  if (t0 < FAR) {
    float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * mod(uFrame, 64.0), vec2(0.06711056, 0.00583715))));
    float steps = mix(uSteps * 1.7, uSteps, smoothstep(0.04, 0.35, d.y));
    float dt = (t1 - t0) / steps;
    float phase = 0.62 + 0.16 * lobe(toLight, 0.72) + 0.12 * lobe(toLight, -0.25);
    for (float i = 0.0; i < steps; i++) {
      float t = t0 + (i + dither) * dt;
      vec3 p = d * t;
      float rho = cloud(p, true);
      if (rho > 0.003) {
        float h = (altitude(p) - BASE) / (TOP - BASE);
        float tau = shade(p);
        // Second term stands in for light that has bounced around inside.
        float lit = exp(-tau) * 0.72 + exp(-tau * 0.22) * 0.34;
        lit *= 1.0 - 0.45 * exp(-rho * 5.0);
        vec3 sky = uAmbient * mix(0.5, 1.12, smoothstep(0.0, 0.55, h)) + uHorizon * 0.13 * (1.0 - h);
        vec3 c = uLight * lit * phase + sky;
        c = mix(air, c, exp(-t * t / 760.0 - t * 0.012));
        float a = 1.0 - exp(-rho * DENSITY * dt);
        sum += through * a * c;
        through *= 1.0 - a;
        if (through < 0.015) { through = 0.0; break; }
      }
    }
    float vanish = smoothstep(FAR, FAR * 0.45, t0);
    sum *= vanish;
    through = mix(1.0, through, vanish);
  }

  if (through > 0.02 && d.y > 0.02) {
    vec2 q = d.xz * (8.0 / (d.y + 0.05));
    q = mat2(0.94, 0.34, -0.34, 0.94) * q;
    vec2 drift = vec2(uWind, 0.0);
    float broad = textureLod(uNoise, vec3(q / 95.0 - drift, 0.7), 0.0).a;
    float fibre = textureLod(uNoise, vec3(q * vec2(0.016, 0.034) - drift + broad * 0.22, 0.2), 0.0).a;
    float wisp = textureLod(uNoise, vec3(q * vec2(0.07, 0.115) - drift * 2.0 + fibre * 0.35, 0.5), 0.0).a;
    float veil = smoothstep(0.47, 0.8, broad * 0.4 + fibre * 0.36 + wisp * 0.32);
    veil *= 0.5 * smoothstep(0.03, 0.22, d.y);
    vec3 c = uLight * (0.5 + 0.1 * lobe(toLight, 0.65)) + uAmbient * 0.7;
    sum += through * veil * c;
    through *= 1.0 - veil;
  }
  return vec4(sum, through);
}

void main() {
  vec4 now = render(vUv);
  outColor = uBlend >= 1.0 ? now : mix(texture(uHistory, vUv), now, uBlend);
}
